"""Command line entry point: `sstim`.

Deliberately small. The interesting work is in the library; this exists so that
the shortest path from "I have a Turtle file" to "I know whether it is right"
is two commands, one of which is `pip install`.
"""

from __future__ import annotations

import argparse
from dataclasses import asdict
import json
import sys

from . import __version__
from ._about import about
from ._resolve import SstimError, cache_dir, resolve_profile
from ._stimulus import Stimulus
from ._terms import KINDS, explain, search
from ._validate import validate

PROFILES = ("kernel", "core", "core-plus", "full")
OFFLINE_HELP = "fail rather than fetch anything not already cached"


def _shared(parser: argparse.ArgumentParser, profiles: tuple[str, ...] = PROFILES) -> None:
    parser.add_argument(
        "--profile", default="core", choices=profiles,
        help="which profile to resolve (default: core)",
    )
    parser.add_argument(
        "--version", dest="release", metavar="X.Y.Z",
        help="pin a release; default is the newest frozen release, never the "
             "development line",
    )
    parser.add_argument(
        "--manifest", metavar="PATH",
        help="resolve from a local manifest.json instead of the network",
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="sstim",
        description="Find SSTIM terms, and validate sensory-stimulation "
                    "descriptions against a published SSTIM profile.",
        epilog="SSTIM is at https://w3id.org/sstim. This is a client for it.",
    )
    parser.add_argument("-V", "--package-version", action="version",
                        version=f"sstim {__version__}")
    sub = parser.add_subparsers(dest="command", required=True)

    check = sub.add_parser(
        "validate",
        help="check a Turtle file against a profile",
        description="Three checks: SHACL conformance against that profile's own "
                    "shapes, every SSTIM term defined inside that profile's "
                    "closure, and nothing minted under the SSTIM namespace.",
    )
    check.add_argument("file", nargs="+", help="Turtle file(s) to check")
    check.add_argument("--offline", action="store_true", help=OFFLINE_HELP)
    check.add_argument("--context", action="append", default=[], metavar="SHA256:PATH",
                       help="explicit local Turtle context (repeatable; hash optional, never implies authority)")
    check.add_argument("--shapes", action="append", default=[], metavar="SHA256:PATH",
                       help="additional local SHACL rules, separately evaluated (repeatable)")
    check.add_argument("--implementation-iri", metavar="IRI",
                       help="check one nominated implementation identity using the bundled supplemental shape")
    check.add_argument("--json", action="store_true", help="print validation results as JSON")
    _shared(check)

    example = sub.add_parser(
        "example",
        help="print a validated example stimulus as Turtle",
        description="Write a validated example stimulus to standard output. "
                    "Use Core Plus to include an illustrative sound pressure level.",
    )
    _shared(example, ("core", "core-plus"))
    example.add_argument("--base", default="https://example.org/stimuli/demo/", metavar="IRI",
                         help="base for the example records, ending in '/' or '#'")
    example.add_argument("--offline", action="store_true", help=OFFLINE_HELP)

    listing = sub.add_parser("profiles", help="list the profiles a release offers")
    listing.add_argument("--version", dest="release", metavar="X.Y.Z")
    listing.add_argument("--manifest", metavar="PATH")

    modules = sub.add_parser("modules", help="list what a profile pulls in")
    _shared(modules)

    sub.add_parser("cache", help="print the local cache directory")

    find = sub.add_parser(
        "search", help="find SSTIM terms by name, label or definition",
        description="Search a release's terms, best match first. The same query "
                    "against the same release gives the same answer as the "
                    "JavaScript client and the MCP server.",
    )
    find.add_argument("query", nargs="+", help="what to look for, for example 40 Hz")
    find.add_argument("--kind", choices=KINDS, help="only classes, properties or concepts")
    find.add_argument("--limit", type=int, default=10, help="how many results (default 10)")
    find.add_argument("--deprecated", action="store_true", help="include deprecated terms")
    find.add_argument("--version", dest="release", metavar="X.Y.Z",
                      help="search this release; default is the newest")
    find.add_argument("--json", action="store_true",
                      help="print the results as JSON, as the JavaScript client does")

    show = sub.add_parser(
        "explain", help="show one term in full",
        description="Labels in every language, notation, definition, scope note "
                    "and relationships of one term, named by IRI, CURIE, exact "
                    "label or notation.",
    )
    show.add_argument("term", nargs="+", help="for example gamma-40 or sstim-v:gamma40")
    show.add_argument("--version", dest="release", metavar="X.Y.Z",
                      help="read this release; default is the newest")
    show.add_argument("--json", action="store_true",
                      help="print the term as JSON, as the JavaScript client does")

    sub.add_parser("about", help="who is behind SSTIM, and how to cite it")
    return parser


def _json(data) -> str:
    # The JavaScript client's JSON.stringify(data, null, 2), byte for byte.
    return json.dumps(data, ensure_ascii=False, indent=2)


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)

    try:
        if args.command == "cache":
            print(cache_dir())
            return 0

        if args.command == "about":
            print(about(__version__))
            return 0

        if args.command == "search":
            # Words need no quotes: `sstim search 40 Hz` searches "40 Hz".
            query = " ".join(args.query)
            matches = search(query, release=args.release, kind=args.kind,
                             limit=args.limit, include_deprecated=args.deprecated)
            if args.json:
                print(_json([match.as_dict() for match in matches]))
            elif matches:
                print(f"SSTIM {matches[0].release}")
                for match in matches:
                    print(f"  {match}")
            if not matches:
                print(f"nothing in SSTIM matches {query!r}", file=sys.stderr)
                return 1
            return 0

        if args.command == "explain":
            term = explain(" ".join(args.term), release=args.release)
            print(_json(term.as_dict()) if args.json else term)
            return 0

        if args.command == "profiles":
            # Resolving any one profile parses the whole manifest, so this needs
            # a profile only as a way in.
            closure = resolve_profile(
                "core", version=args.release, manifest=args.manifest
            )
            print(f"SSTIM {closure.version} ({closure.status}) from {closure.source}")
            for name in PROFILES:
                try:
                    one = resolve_profile(
                        name, version=args.release, manifest=args.manifest
                    )
                except SstimError:
                    continue
                shapes = len(one.shape_modules) or "none"
                print(f"  {name:10} {len(one.semantic_modules):2} modules, "
                      f"shapes: {shapes}")
            return 0

        if args.command == "modules":
            closure = resolve_profile(
                args.profile, version=args.release, manifest=args.manifest
            )
            print(f"{closure.profile} at {closure.version_iri} "
                  f"({closure.status}), resolved from {closure.source}")
            for module in closure.modules:
                kind = "shapes" if module.is_shapes else "semantic"
                print(f"  {module.id:26} {kind:9} {module.url}")
            return 0

        if args.command == "example":
            stimulus = Stimulus(args.base, label="Example amplitude-modulated tone")
            signal = stimulus.signal(hz=10)
            stimulus.channel("Audio channel", signal=signal, seconds=5, carrier_hz=200,
                             spl_db=60 if args.profile == "core-plus" else None)
            report = stimulus.validate(version=args.release, manifest=args.manifest,
                                       offline=args.offline)
            if not report.ok:
                print(report, file=sys.stderr)
                return 1
            sys.stdout.write(stimulus.to_turtle())
            return 0

        # validate
        closure = resolve_profile(
            args.profile, version=args.release, manifest=args.manifest,
            offline=args.offline,
        )
        if args.implementation_iri and len(args.file) != 1:
            raise SstimError("--implementation-iri requires exactly one file")
        failed = 0
        results = []
        for path in args.file:
            report = validate(path, closure=closure, version=args.release, offline=args.offline,
                              context=args.context, shapes=args.shapes,
                              implementation_iri=args.implementation_iri)
            if args.json:
                results.append({**asdict(report), "ok": report.ok})
            else:
                print(report)
            failed += 0 if report.ok else 1
        if args.json:
            print(_json(results[0] if len(results) == 1 else results))
        if failed:
            print(f"\n{failed} of {len(args.file)} file(s) failed", file=sys.stderr)
        return 1 if failed else 0

    except SstimError as error:
        print(f"sstim: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
