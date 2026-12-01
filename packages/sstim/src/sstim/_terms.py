"""Find and explain SSTIM terms, from the Concept Reference API each release publishes.

    for match in sstim.search("40 Hz"):
        print(match)
    print(sstim.explain("gamma-40"))

The API is static JSON: per release, one catalogue of every term and one record
per term. A search runs here, against the catalogue, with the scoring the MCP
server uses, so the same query against the same release gives the same answer
in Python, in JavaScript and to an AI assistant. A release's catalogue and
records never change once published, so they are cached like profile files and
a second run needs no network.

`Match.as_dict()` and `Term.as_dict()` give the same fields, under the same
names, as the JavaScript client's results, which is what `sstim search --json`
and `sstim explain --json` print in both.
"""

from __future__ import annotations

import hashlib
import json
import re
from dataclasses import dataclass, field
from urllib.parse import urljoin

from ._resolve import SstimError, _fetch, cache_dir

API = "https://w3c-cg.github.io/sstim/api/v1/"
KINDS = ("class", "property", "concept")
_VERSION = re.compile(r"^\d+\.\d+\.\d+$")
_TERM_PATH = re.compile(r"^terms/[a-f0-9]{64}\.json$")
_LANGUAGES = ("en", "it", "pt", "es")
# Display only: relationships print as CURIEs where SSTIM's prefixes apply,
# the prefixes the API itself writes CURIEs with.
_PREFIXES = (
    ("sstim-eco:", "https://w3id.org/sstim/ecosystem#"),
    ("sstim-ex:", "https://w3id.org/sstim/exposure#"),
    ("sstim-v:", "https://w3id.org/sstim/vocab#"),
    ("sstim:", "https://w3id.org/sstim#"),
    ("skos:", "http://www.w3.org/2004/02/skos/core#"),
)
# How many records the fallback notation lookup reads at most.
_NOTATION_READS = 12


def _compact(iri: str) -> str:
    for prefix, namespace in _PREFIXES:
        if iri.startswith(namespace):
            return prefix + iri[len(namespace):]
    return iri


@dataclass(frozen=True)
class Match:
    """One search result: enough to choose a term, and its IRI to use it."""

    iri: str
    curie: str
    label: str
    kind: str
    module: str
    deprecated: bool
    release: str
    definition: str | None = None

    def __str__(self) -> str:
        flag = ", deprecated" if self.deprecated else ""
        return f"{self.curie}  {self.label}  ({self.kind}{flag})"

    def as_dict(self) -> dict:
        """The result as plain data, keyed as the JavaScript client's."""
        return {
            "iri": self.iri, "curie": self.curie, "label": self.label, "kind": self.kind,
            "module": self.module, "deprecated": self.deprecated, "release": self.release,
            "definition": self.definition,
        }


@dataclass(frozen=True)
class Term:
    """One term as a release defines it: labels and definitions per language,
    notations, scope notes, and its relationships to other terms."""

    iri: str
    curie: str
    kind: str
    module: str
    release: str
    deprecated: bool
    labels: dict = field(default_factory=dict)
    definitions: dict = field(default_factory=dict)
    scope_notes: dict = field(default_factory=dict)
    notations: tuple = ()
    relationships: tuple = ()

    @property
    def label(self) -> str:
        return self.labels.get("en") or next(iter(self.labels.values()), self.curie)

    @property
    def definition(self) -> str | None:
        return self.definitions.get("en") or next(iter(self.definitions.values()), None)

    def as_dict(self) -> dict:
        """The term as plain data, keyed as the JavaScript client's."""
        return {
            "iri": self.iri, "curie": self.curie, "kind": self.kind, "module": self.module,
            "release": self.release, "deprecated": self.deprecated,
            "label": self.label, "definition": self.definition,
            "labels": dict(self.labels), "definitions": dict(self.definitions),
            "scopeNotes": dict(self.scope_notes), "notations": list(self.notations),
            "relationships": [{"relation": relation, "iri": iri} for relation, iri in self.relationships],
        }

    def __str__(self) -> str:
        lines = [f"{self.curie}  {self.label}", f"  {self.iri}"]
        lines.append(f"  {self.kind} in the {self.module} module of SSTIM {self.release}"
                     + (", deprecated" if self.deprecated else ""))
        if self.notations:
            lines.append(f"  notation: {', '.join(self.notations)}")
        others = [f"{lang}: {self.labels[lang]}" for lang in _LANGUAGES
                  if lang != "en" and lang in self.labels]
        if others:
            lines.append(f"  labels: {'; '.join(others)}")
        if self.definition:
            lines.append(f"  definition: {self.definition}")
        note = self.scope_notes.get("en")
        if note:
            lines.append(f"  scope: {note}")
        for relation, target in self.relationships:
            lines.append(f"  {relation}: {_compact(target)}")
        return "\n".join(lines)


def _api(base: str) -> str:
    if not base.endswith("/api/v1/"):
        raise SstimError(f"the API base must end in /api/v1/, got {base!r}")
    return base


def _read(base: str, relative: str, *, offline: bool) -> dict:
    """One API document. Release-scoped ones are cached; the discovery
    document, which moves with every release, is always read fresh."""
    url = urljoin(base, relative)
    path = None
    if relative.startswith("releases/"):
        key = hashlib.sha256(base.encode("utf-8")).hexdigest()[:16]
        path = cache_dir() / "api" / key / relative
        if path.is_file():
            try:
                return json.loads(path.read_text(encoding="utf-8"))
            except ValueError:
                pass  # a damaged entry is refetched, not trusted
    if offline:
        raise SstimError(f"offline, and {url} is not cached")
    try:
        data = json.loads(_fetch(url).decode("utf-8"))
    except ValueError as error:
        raise SstimError(f"{url} did not serve JSON: {error}") from error
    if path is not None:
        try:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(json.dumps(data), encoding="utf-8")
        except OSError:
            pass  # an unwritable cache is a slow run, not a failure
    return data


def _catalog(release: str | None, *, api: str, offline: bool) -> dict:
    base = _api(api)
    if release is None:
        if offline:
            raise SstimError("offline needs a pinned release: pass release='X.Y.Z'")
        discovery = _read(base, "index.json", offline=False)
        if discovery.get("model") != "sstim-concept-reference-discovery-v1":
            raise SstimError(f"{base}index.json is not an SSTIM Concept Reference discovery document")
        release = discovery.get("latestRelease")
    if not isinstance(release, str) or not _VERSION.match(release):
        raise SstimError(f"a release is X.Y.Z, got {release!r}")
    data = _read(base, f"releases/{release}/index.json", offline=offline)
    if data.get("model") != "sstim-concept-reference-v1" or data.get("release") != release \
            or not isinstance(data.get("terms"), list):
        raise SstimError(f"no SSTIM concept catalogue for release {release} at {base}")
    return data


def _rank(query: str, entries: list, *, kind: str | None, include_deprecated: bool) -> list:
    """The MCP server's scoring, rule for rule: exact over prefix over a name
    containing the query over a definition containing it."""
    hits = []
    for entry in entries:
        if kind and entry.get("kind") != kind:
            continue
        if not include_deprecated and entry.get("deprecated"):
            continue
        names = [entry.get("curie", ""), entry.get("label", ""), entry.get("iri", ""),
                 *(alt.get("value", "") for alt in entry.get("alternativeLabels") or [])]
        names = [str(name).lower() for name in names]
        fields = [*names, str(entry.get("definition") or "").lower()]
        if any(text == query for text in fields):
            score = 4
        elif any(text.startswith(query) for text in fields):
            score = 3
        elif any(query in name for name in names):
            score = 2
        elif query in fields[-1]:
            score = 1
        else:
            continue
        hits.append((score, entry))
    # Ties break on the lowercased label, then the label, then the IRI, by code
    # point: an order JavaScript computes identically, which a locale-aware
    # comparison would not guarantee.
    hits.sort(key=lambda hit: (-hit[0], str(hit[1].get("label", "")).lower(),
                               str(hit[1].get("label", "")), str(hit[1].get("iri", ""))))
    return [entry for _, entry in hits]


def search(
    query: str,
    *,
    release: str | None = None,
    kind: str | None = None,
    limit: int = 10,
    include_deprecated: bool = False,
    api: str = API,
    offline: bool = False,
) -> list[Match]:
    """Terms whose name, label or definition contains `query`, best first.

    `kind` narrows to "class", "property" or "concept"; deprecated terms are
    left out unless asked for. With no `release`, the newest one is read.
    """
    if not isinstance(query, str) or len(query.strip()) < 2 or len(query) > 160:
        raise SstimError("query must be 2 to 160 characters")
    if kind is not None and kind not in KINDS:
        raise SstimError(f"kind {kind!r} is not one of: {', '.join(KINDS)}")
    if isinstance(limit, bool) or not isinstance(limit, int) or not 1 <= limit <= 100:
        raise SstimError("limit must be an integer from 1 to 100")
    data = _catalog(release, api=api, offline=offline)
    ranked = _rank(query.strip().lower(), data["terms"], kind=kind,
                   include_deprecated=include_deprecated)
    return [
        Match(iri=e["iri"], curie=e["curie"], label=e["label"], kind=e["kind"],
              module=e.get("module", ""), deprecated=bool(e.get("deprecated")),
              release=data["release"], definition=e.get("definition"))
        for e in ranked[:limit]
    ]


def _localname(iri: str) -> str:
    return re.split(r"[#/]", iri)[-1]


def _squash(text: str) -> str:
    return re.sub(r"[^0-9a-z]", "", text.lower())


def _record(base: str, release: str, entry: dict, *, offline: bool) -> dict:
    path = entry.get("path", "")
    expected = "terms/" + hashlib.sha256(entry["iri"].encode("utf-8")).hexdigest() + ".json"
    if not _TERM_PATH.match(path) or path != expected:
        raise SstimError(f"the catalogue gives {entry['iri']} an invalid record path")
    record = _read(base, f"releases/{release}/{path}", offline=offline)
    if record.get("iri") != entry["iri"] or record.get("version") != release:
        raise SstimError(f"the record for {entry['iri']} does not match its catalogue")
    return record


def _named(values, lowered: str) -> bool:
    return any(lowered == str(v.get("value", "")).lower() for v in values or [])


def _by_notation(base: str, release: str, entries: list, lowered: str, *, offline: bool) -> list:
    """The terms carrying a notation. The catalogue lists notations since
    2026-12-01; one built before lists none, and then the records are read of
    the few terms whose local name holds every word of the notation."""
    if any("notations" in e for e in entries):
        return [e for e in entries if _named(e.get("notations"), lowered)]
    words = [w for w in re.split(r"[^0-9a-z]+", lowered) if w]
    if not words:
        return []
    exact = _squash(lowered)
    candidates = [e for e in entries if all(w in _squash(_localname(e["iri"])) for w in words)]
    candidates.sort(key=lambda e: (_squash(_localname(e["iri"])) != exact, len(_localname(e["iri"]))))
    return [e for e in candidates[:_NOTATION_READS]
            if _named(_record(base, release, e, offline=offline).get("notations"), lowered)]


def explain(term: str, *, release: str | None = None, api: str = API, offline: bool = False) -> Term:
    """One term in full, found by IRI, CURIE, label, notation or alternative label.

    `explain("gamma-40")`, `explain("sstim-v:gamma40")` and
    `explain("Gamma 40 Hz")` name the same concept. A name is tried as an IRI
    or CURIE, then as the label a term is shown by, then as a notation, then as
    an alternative label, and the first that fits wins: "SMR" is the band whose
    label it is, not the rhythm that lists it as an alternative. A name that
    fits several terms raises SstimError naming them; one that fits none, the
    closest matches.
    """
    if not isinstance(term, str) or not term.strip() or len(term) > 1024:
        raise SstimError("term must be a non-empty IRI, CURIE, label or notation")
    wanted = term.strip()
    lowered = wanted.lower()
    base = _api(api)
    data = _catalog(release, api=api, offline=offline)
    release = data["release"]
    entries = data["terms"]

    found = [e for e in entries if wanted in (e.get("iri"), e.get("curie"))]
    if not found:
        found = [e for e in entries if lowered == str(e.get("label", "")).lower()]
    if not found:
        found = _by_notation(base, release, entries, lowered, offline=offline)
    if not found:
        found = [e for e in entries if _named(e.get("alternativeLabels"), lowered)]
    if len(found) > 1:
        names = ", ".join(e["curie"] for e in found)
        raise SstimError(f"several terms in SSTIM {release} answer to {wanted!r}: {names}. "
                         "Use an exact IRI or CURIE.")
    if not found:
        nearby = ""
        if 2 <= len(wanted) <= 160:
            nearby = ", ".join(m.curie for m in search(wanted, release=release, api=api,
                                                         offline=offline, limit=5))
        raise SstimError(f"no term in SSTIM {release} answers to {wanted!r}"
                         + (f"; closest: {nearby}" if nearby else "")
                         + ". Use an exact IRI or CURIE.")

    record = _record(base, release, found[0], offline=offline)

    def per_language(items) -> dict:
        out: dict = {}
        for item in items or []:
            out.setdefault(item.get("language") or "", item.get("value", ""))
        return out

    return Term(
        iri=record["iri"], curie=record.get("curie", found[0]["curie"]),
        kind=record.get("kind", found[0]["kind"]), module=record.get("module", ""),
        release=release, deprecated=bool(record.get("deprecated")),
        labels=per_language(record.get("labels")),
        definitions=per_language(record.get("definitions")),
        scope_notes=per_language(record.get("scopeNotes")),
        notations=tuple(n.get("value", "") for n in record.get("notations") or []),
        relationships=tuple((r.get("relation", ""), r.get("iri", ""))
                            for r in record.get("relationships") or []),
    )
