#!/usr/bin/env python3
"""Convert the documented synthetic CSV dialect; do not play or measure sound."""

import argparse
import csv
from decimal import Decimal, InvalidOperation
import hashlib
import io
import json
from pathlib import Path

import sstim

RELEASE = "0.21.0"
PROFILE = "full"
EXAMPLE_BASE = "https://example.org/sstim/psychopy-tone-demo/"
FIELDS = ("trial", "carrier_hz", "modulation_hz", "requested_duration_s",
          "tone.started", "tone.stopped")


def read_trial(raw):
    reader = csv.DictReader(io.StringIO(raw.decode("utf-8-sig"), newline=""))
    if tuple(reader.fieldnames or ()) != FIELDS:
        raise ValueError("CSV header does not match the example's six-column dialect")
    row = next(reader, None)
    if row is None or next(reader, None) is not None or not row["trial"]:
        raise ValueError("expected exactly one trial with a trial identifier")
    if None in row or any(row[key] is None for key in FIELDS):
        raise ValueError("trial row does not match the header")
    try:
        values = {key: Decimal(row[key]) for key in FIELDS[1:]}
    except InvalidOperation as error:
        raise ValueError("all five numeric cells must contain decimal numbers") from error
    if not all(value.is_finite() for value in values.values()):
        raise ValueError("numeric cells must be finite")
    if any(values[key] <= 0 for key in FIELDS[1:4]):
        raise ValueError("carrier, modulation and requested duration must be positive")
    if not 0 <= values["tone.started"] < values["tone.stopped"]:
        raise ValueError("expected nonnegative start and a strictly later stop")
    return row["trial"], values


def convert(source, output, *, manifest=None, offline=False):
    raw = source.read_bytes()
    trial, value = read_trial(raw)
    onset = value["tone.started"]
    offset = value["tone.stopped"]
    spec = sstim.Stimulus(
        EXAMPLE_BASE,
        label="Requested amplitude-modulated tone (synthetic example)",
        description="Intended stimulus specification only; not a claim of acoustic delivery.",
    )
    envelope = spec.signal(hz=float(value["modulation_hz"]), shape="sine")
    spec.channel(
        "Intended air-conducted audio channel", signal=envelope,
        seconds=float(value["requested_duration_s"]), carrier_hz=float(value["carrier_hz"]),
        modality="auditory", medium="air-conducted-sound", placement="ears",
        parameter="amplitude", mechanism="amplitude-modulation",
    )
    report = spec.validate(profile=PROFILE, version=RELEASE, manifest=manifest, offline=offline)
    if not report.ok:
        raise sstim.SstimError(f"Nothing written: {report}")

    # The graph describes the request. The companion record keeps software
    # timestamps and missing physical measurements out of exposure assertions.
    graph_path = output / "stimulus.ttl"
    record_path = output / "record.json"
    turtle = spec.to_turtle().encode("utf-8")
    record = {
        "synthetic": True,
        "input": {"file": source.name, "sha256": hashlib.sha256(raw).hexdigest(),
                  "trial": trial},
        "requested": {
            "carrier_hz": str(value["carrier_hz"]),
            "modulation_hz": str(value["modulation_hz"]),
            "duration_s": str(value["requested_duration_s"]),
            "stimulus_iri": EXAMPLE_BASE + "stimulus",
        },
        "software_logged": {
            "clock": "synthetic experiment-relative software clock",
            "start_s": str(onset), "stop_s": str(offset),
            "interval_s": str(offset - onset),
        },
        "physically_measured": {"status": "not_measured"},
        "sstim": {"release": report.version, "version_iri": report.version_iri,
                  "profile": report.profile, "validated": report.ok,
                  "graph_file": graph_path.name, "graph_sha256": hashlib.sha256(turtle).hexdigest()},
    }
    output.mkdir(parents=True, exist_ok=True)
    graph_path.write_bytes(turtle)
    record_path.write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
    print(report)
    return graph_path, record_path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="synthetic single-trial CSV in the example dialect")
    parser.add_argument("output", type=Path, help="directory for the report and Turtle output")
    parser.add_argument("--manifest", type=Path, help="use a local frozen SSTIM release manifest")
    parser.add_argument("--offline", action="store_true", help="use local files or the pinned cache")
    args = parser.parse_args()
    try:
        convert(args.input, args.output, manifest=args.manifest, offline=args.offline)
    except (OSError, ValueError, sstim.SstimError) as error:
        parser.exit(1, f"Conversion failed: {error}\n")


if __name__ == "__main__":
    main()
