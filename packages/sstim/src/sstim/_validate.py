"""Check a file three ways against the profile it claims to fit.

SHACL conformance alone is not enough to tell an adopter their file is right,
for a reason that surprises people: **SHACL is silent about a term it has never
heard of.** Misspell a property, or use one that belongs to a module your
profile does not contain, and the shapes have nothing to say. The file
validates. A consumer loading that profile then sees a predicate it cannot
interpret, and the mistake surfaces in somebody else's pipeline instead of
yours.

So conformance is one of three checks here, and the other two are the ones that
catch what conformance cannot.
"""

from __future__ import annotations

from dataclasses import dataclass, field
import hashlib
from pathlib import Path
import re
from urllib.parse import urlsplit

from pyshacl import validate as shacl_validate
from rdflib import Graph, URIRef
from rdflib.namespace import RDF, SH

from ._resolve import Closure, SstimError, TERM_NAMESPACE, resolve_profile


@dataclass
class Report:
    """What the three checks found. Falsy unless all three passed."""

    source: str
    profile: str
    version: str
    version_iri: str
    conforms: bool = True
    violations: list[str] = field(default_factory=list)
    undefined: list[str] = field(default_factory=list)
    minted: list[str] = field(default_factory=list)
    development_line: bool = False
    artifact_sha256: str | None = None
    module_hashes: dict[str, str] = field(default_factory=dict)
    contexts: list[dict] = field(default_factory=list)
    additional_shapes: list[dict] = field(default_factory=list)
    additional_conforms: bool | None = None
    additional_violations: list[str] = field(default_factory=list)
    unresolved_instance_references: list[str] = field(default_factory=list)
    implementation_iri: str | None = None

    @property
    def ok(self) -> bool:
        return (self.conforms and not self.undefined and not self.minted
                and self.additional_conforms is not False)

    def __bool__(self) -> bool:
        return self.ok

    def __str__(self) -> str:
        lines = [
            f"{self.source}",
            f"  profile {self.profile} at {self.version_iri}",
        ]
        if self.development_line:
            lines.append(
                "  WARNING  this is a development line, not a release. Anything "
                "you publish against it cannot be re-validated later."
            )
        lines.append(
            f"  {'ok    ' if self.conforms else 'FAILED'} SHACL conformance"
        )
        for violation in self.violations:
            lines.append(f"           {violation}")
        lines.append(
            f"  {'ok    ' if not self.undefined else 'FAILED'} every SSTIM term "
            f"is defined in the {self.profile} closure"
        )
        for term in self.undefined:
            lines.append(f"           not in this profile: {term}")
        lines.append(
            f"  {'ok    ' if not self.minted else 'FAILED'} "
            + ("namespace discipline for nominated implementation review"
               if self.implementation_iri else f"nothing minted under {TERM_NAMESPACE}")
        )
        for term in self.minted:
            lines.append(f"           minted: {term}")
        if self.contexts:
            lines.append("  explicit context (hashes identify bytes, not authority):")
            lines.extend(f"           {entry['source']} sha256:{entry['sha256']}" for entry in self.contexts)
        if self.additional_conforms is not None:
            lines.append(f"  {'ok    ' if self.additional_conforms else 'FAILED'} supplemental SHACL (not an SSTIM profile)")
            lines.extend(f"           {entry['source']} sha256:{entry['sha256']}" for entry in self.additional_shapes)
            lines.extend(f"           {line}" for line in self.additional_violations)
        if self.implementation_iri:
            lines.append("  implementation identity candidate: " + self.implementation_iri)
            lines.append("  this check does not authorize an SSTIM identifier or publication")
        if self.unresolved_instance_references:
            lines.append("  other SSTIM instance references not resolved by supplied data:")
            lines.extend(f"           {iri}" for iri in self.unresolved_instance_references)
        return "\n".join(lines)


def _parse_bytes(body: bytes, source: str, *, public_id: str | None = None) -> Graph:
    try:
        return Graph().parse(data=body.decode("utf-8"), format="turtle", publicID=public_id)
    except Exception as error:
        raise SstimError(f"could not parse {source}: {error}") from error


def _as_graph(data: str | Path | Graph) -> tuple[Graph, str, str | None]:
    if isinstance(data, Graph):
        return data, "<graph>", None
    text = str(data)
    if "\n" in text or text.lstrip().startswith("@prefix"):
        body = text.encode("utf-8")
        return _parse_bytes(body, "<string>"), "<string>", hashlib.sha256(body).hexdigest()
    path = Path(text)
    if not path.is_file():
        raise SstimError(f"no such file: {path}")
    body = path.read_bytes()
    return _parse_bytes(body, str(path), public_id=path.resolve().as_uri()), str(path), hashlib.sha256(body).hexdigest()


def _local_input(spec: str | Path) -> tuple[Graph, dict]:
    """Read explicit local context or shapes; never follow RDF imports."""
    text = str(spec)
    pin, sep, path = text.partition(":")
    expected = pin.lower() if sep and re.fullmatch(r"[a-fA-F0-9]{64}", pin) else None
    source = Path(path if expected else text)
    try:
        body = source.read_bytes()
    except OSError as error:
        raise SstimError(f"could not read {source}: {error}") from error
    actual = hashlib.sha256(body).hexdigest()
    if expected and actual != expected:
        raise SstimError(f"context/shape checksum mismatch: {source}")
    return (_parse_bytes(body, str(source), public_id=source.resolve().as_uri()),
            {"source": str(source), "sha256": actual, "expected_sha256": expected})


def _sstim_term(node, namespaces: tuple[str, ...]) -> bool:
    return isinstance(node, URIRef) and str(node).startswith(namespaces)


def _unresolved_fragment(node) -> bool:
    # A missing framework vocabulary term is not an ignorable instance link.
    return isinstance(node, URIRef) and "#" in str(node)


def _messages(text: str) -> list[str]:
    return [line.strip() for line in text.splitlines()
            if "Message:" in line or "Focus Node:" in line]


def validate(
    data: str | Path | Graph,
    *,
    profile: str = "core",
    version: str | None = None,
    manifest: str | Path | None = None,
    closure: Closure | None = None,
    offline: bool = False,
    context: tuple[str | Path, ...] = (),
    shapes: tuple[str | Path, ...] = (),
    implementation_iri: str | None = None,
) -> Report:
    """Validate Turtle against a profile, with optional explicit local context.

    Context and supplemental shapes accept paths or SHA256:PATH. Context may
    not supply triples for candidate or released subjects. Supplemental shapes
    run separately from the released shapes. An explicit implementation_iri
    opts into the bundled identity checks for one nominated record; this is
    not a new profile, evidence review, or namespace/publication permission.
    """
    if closure is None:
        closure = resolve_profile(profile, version=version, manifest=manifest, offline=offline)
    if version is not None and closure.version != version:
        raise SstimError(f"requested version {version} differs from resolved {closure.version}")
    if (context or shapes or implementation_iri) and (
            closure.is_development or not re.fullmatch(r"\d+\.\d+\.\d+", closure.version)):
        raise SstimError("explicit context or supplemental validation requires a frozen release")

    graph, source, artifact_hash = _as_graph(data)
    bodies = closure.read(offline=offline)
    if context or shapes or implementation_iri:
        if not closure.term_namespaces:
            raise SstimError("explicit validation requires namespace metadata from a release manifest")
        for module in closure.modules:
            if hashlib.sha256(bodies[module.id]).hexdigest() != module.sha256:
                raise SstimError("release module checksum mismatch: " + module.id)
    semantic = Graph()
    for module in closure.semantic_modules:
        semantic.parse(data=bodies[module.id].decode("utf-8"), format="turtle")
    defined = set(semantic.subjects())
    subjects = set(graph.subjects())
    report = Report(
        source=source, profile=closure.profile, version=closure.version,
        version_iri=closure.version_iri, development_line=closure.is_development,
        artifact_sha256=artifact_hash,
        module_hashes={module.id: module.sha256 for module in closure.modules},
        implementation_iri=implementation_iri,
    )

    nominated = None
    if implementation_iri is not None:
        url = urlsplit(implementation_iri)
        if url.scheme != "https" or not url.hostname or url.username or url.password:
            raise SstimError("implementation identity must be an absolute HTTPS IRI")
        if closure.profile != "full" or not closure.shape_modules:
            raise SstimError("implementation identity requires the frozen Full profile")
        nominated = URIRef(implementation_iri)
        if subjects != {nominated} or nominated in defined:
            raise SstimError("implementation candidate must describe exactly the nominated record, not another or a released subject")
        if implementation_iri.startswith(TERM_NAMESPACE) and not re.fullmatch(
                re.escape(TERM_NAMESPACE) + r"/implementation/[a-z0-9-]+(?:/[a-z0-9-]+)*",
                implementation_iri):
            raise SstimError("SSTIM-owned candidate must use the implementation record path, not vocabulary term space")

    report.minted = sorted(
        str(s) for s in subjects if isinstance(s, URIRef)
        and str(s).startswith(TERM_NAMESPACE) and s != nominated
    )
    supplied = Graph()
    supplied_subjects = set()
    for spec in context:
        dependency, metadata = _local_input(spec)
        dep_subjects = {s for s in dependency.subjects() if isinstance(s, URIRef)}
        if dep_subjects & (subjects | defined | supplied_subjects):
            raise SstimError("context overlaps a candidate, released, or other context subject: " + metadata["source"])
        if any(_sstim_term(s, closure.term_namespaces) for s in dep_subjects):
            raise SstimError("context cannot define SSTIM vocabulary terms: " + metadata["source"])
        supplied_subjects |= dep_subjects
        supplied += dependency
        report.contexts.append(metadata)

    used = {term for triple in graph + supplied for term in triple
            if isinstance(term, URIRef) and str(term).startswith(TERM_NAMESPACE)}
    unresolved = used - defined - subjects - supplied_subjects
    if implementation_iri:
        # Vocabulary terms and predicates must resolve. Report other instance
        # references separately; required classes are checked by SHACL.
        predicates = set(graph.predicates()) | set(supplied.predicates())
        missing_terms = {t for t in unresolved if _sstim_term(t, closure.term_namespaces)
                         or _unresolved_fragment(t) or t in predicates}
        report.undefined = sorted(str(t) for t in missing_terms)
        report.unresolved_instance_references = sorted(str(t) for t in unresolved - missing_terms)
    else:
        report.undefined = sorted(str(t) for t in unresolved)

    data_graph = semantic + supplied + graph
    if closure.shape_modules:
        released_shapes = Graph()
        for module in closure.shape_modules:
            released_shapes.parse(data=bodies[module.id].decode("utf-8"), format="turtle")
        report.conforms, _, text = shacl_validate(
            data_graph, shacl_graph=released_shapes, advanced=True, debug=False
        )
        if not report.conforms:
            report.violations = _messages(text)

    # Evaluate each extra shape set independently, never merge it into or
    # let it override the released SHACL graph.
    extra = []
    if nominated is not None:
        path = Path(__file__).parent / "shapes" / "implementation-identity.ttl"
        identity, metadata = _local_input(path)
        root = next(identity.subjects(RDF.type, SH.NodeShape))
        identity.remove((root, SH.targetClass, None))
        identity.add((root, SH.targetNode, nominated))
        extra.append((identity, metadata))
    extra.extend(_local_input(spec) for spec in shapes)
    if extra:
        report.additional_conforms = True
        for shape_graph, metadata in extra:
            conforms, _, text = shacl_validate(
                data_graph, shacl_graph=shape_graph, advanced=True, debug=False
            )
            report.additional_shapes.append({**metadata, "conforms": bool(conforms)})
            if not conforms:
                report.additional_conforms = False
                report.additional_violations.extend(_messages(text))
    return report
