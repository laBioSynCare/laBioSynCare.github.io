"""Tests for sstim.Stimulus, offline.

The three descriptions in packages/fixtures/stimulus-parity.json, one per
profile, are built call for call by this client and the JavaScript one. Each
suite compares its sorted N-Triples with stimulus-parity-<profile>.nt, which is
what proves the two emit the same graph; this suite also validates each with
SHACL-SPARQL active, which the JavaScript runtime cannot. Regenerate the
golden files only from this client, and only when the output is meant to
change:

    python packages/sstim/tests/test_stimulus.py --regenerate
"""

from __future__ import annotations

from contextlib import redirect_stderr, redirect_stdout
from io import StringIO
import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "packages" / "sstim" / "src"))

from rdflib import Graph, Namespace  # noqa: E402

import sstim  # noqa: E402
from sstim.cli import main  # noqa: E402

RELEASE = "0.21.0"  # the most recent frozen release, as in test_sstim.py
MANIFEST = ROOT / "static" / "ontology" / RELEASE / "manifest.json"
FIXTURES = ROOT / "packages" / "fixtures"
BASE = "https://example.org/stimuli/test/"
SSTIM = Namespace("https://w3id.org/sstim#")
PROFILES = ("core", "core-plus", "full")
BELOW = {"core-plus": "core", "full": "core-plus"}


def snake(record: dict) -> dict:
    return {"".join("_" + c.lower() if c.isupper() else c for c in k): v for k, v in record.items()}


def fixture_stimulus(profile: str) -> sstim.Stimulus:
    spec = json.loads((FIXTURES / "stimulus-parity.json").read_text(encoding="utf-8"))
    part = spec["descriptions"][profile]
    stimulus = sstim.Stimulus(spec["base"], **part["stimulus"])
    signals = [stimulus.signal(**snake(s)) for s in part["signals"]]
    for channel in part["channels"]:
        fields = snake(channel)
        label = fields.pop("label")
        fields["signal"] = signals[fields["signal"]]
        stimulus.channel(label, **fields)
    return stimulus


def ntriples(graph: Graph) -> str:
    lines = sorted(line for line in graph.serialize(format="nt").splitlines() if line.strip())
    return "\n".join(lines) + "\n"


def golden(profile: str) -> Path:
    return FIXTURES / f"stimulus-parity-{profile}.nt"


def minimal() -> tuple[sstim.Stimulus, sstim.Signal]:
    stimulus = sstim.Stimulus(BASE, label="t")
    return stimulus, stimulus.signal(hz=10)


class ExampleCommandTest(unittest.TestCase):
    def test_examples_are_turtle_and_validate_against_their_profiles(self):
        for profile in ("core", "core-plus"):
            with self.subTest(profile=profile):
                output = StringIO()
                with redirect_stdout(output):
                    status = main(["example", "--profile", profile, "--base", BASE,
                                   "--manifest", str(MANIFEST), "--offline"])
                self.assertEqual(status, 0)
                graph = Graph().parse(data=output.getvalue(), format="turtle")
                self.assertTrue(any(str(node).startswith(BASE) for node in graph.subjects()))
                self.assertTrue(sstim.validate(graph, profile=profile, manifest=MANIFEST).ok)
                if profile == "core-plus":
                    self.assertFalse(sstim.validate(graph, profile="core", manifest=MANIFEST).ok)

    def test_reserved_namespace_failure_leaves_stdout_empty(self):
        output, errors = StringIO(), StringIO()
        with redirect_stdout(output), redirect_stderr(errors):
            status = main(["example", "--base", "https://w3id.org/sstim/demo/", "--offline"])
        self.assertEqual(status, 2)
        self.assertEqual(output.getvalue(), "")
        self.assertIn("Use your own namespace", errors.getvalue())


class ParityTest(unittest.TestCase):
    def test_each_profile_matches_the_golden_file_shared_with_the_javascript_client(self):
        for profile in PROFILES:
            with self.subTest(profile=profile):
                expected = golden(profile).read_text(encoding="utf-8")
                self.assertEqual(ntriples(fixture_stimulus(profile).graph()), expected)

    def test_each_description_reports_its_profile_and_conforms_to_it_with_sparql_active(self):
        for profile in PROFILES:
            with self.subTest(profile=profile):
                stimulus = fixture_stimulus(profile)
                self.assertEqual(stimulus.profile, profile)
                report = stimulus.validate(manifest=MANIFEST)
                self.assertTrue(report.ok, str(report))
                self.assertEqual(report.profile, profile)
                self.assertEqual(report.version, RELEASE)

    def test_the_profile_below_rejects_it(self):
        # The reported profile is the smallest that holds the description:
        # one step down, its terms fall outside the closure.
        for profile, below in BELOW.items():
            with self.subTest(profile=profile):
                report = fixture_stimulus(profile).validate(profile=below, manifest=MANIFEST)
                self.assertFalse(report.ok)

    def test_turtle_round_trips_to_the_same_triples(self):
        for profile in PROFILES:
            with self.subTest(profile=profile):
                stimulus = fixture_stimulus(profile)
                parsed = Graph().parse(data=stimulus.to_turtle(), format="turtle")
                self.assertEqual(ntriples(parsed), ntriples(stimulus.graph()))


class ModelTest(unittest.TestCase):
    def test_the_signal_is_shared_by_every_channel_that_renders_it(self):
        graph = fixture_stimulus("core").graph()
        rendered = set(graph.objects(None, SSTIM.rendersSignal))
        self.assertEqual(len(rendered), 1)

    def test_a_carrier_is_the_renderings_and_the_rate_is_the_signals(self):
        graph = fixture_stimulus("core").graph()
        self.assertEqual({str(v) for v in graph.objects(None, SSTIM.renderingCarrierHz)}, {"200.0"})
        self.assertEqual({str(v) for v in graph.objects(None, SSTIM.hzMin)}, {"10.0"})

    def test_levels_move_the_description_to_core_plus_and_shape_to_full(self):
        stimulus, signal = minimal()
        stimulus.channel("a", signal=signal)
        self.assertEqual(stimulus.profile, "core")
        stimulus.channel("b", signal=signal, spl_db=60)
        self.assertEqual(stimulus.profile, "core-plus")
        shaped = sstim.Stimulus(BASE, label="t")
        shaped.signal(hz=10, shape="sine")
        self.assertEqual(shaped.profile, "full")

    def test_writes_nothing_when_validation_fails(self):
        stimulus = fixture_stimulus("core-plus")
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "out.ttl"
            with self.assertRaises(sstim.SstimError):
                stimulus.write(target, profile="core", manifest=MANIFEST)
            self.assertFalse(target.exists())
            stimulus.write(target, manifest=MANIFEST)
            self.assertTrue(target.read_text(encoding="utf-8").startswith("@prefix"))


class RefusalTest(unittest.TestCase):
    """Each rule refuses at the call that breaks it, with the reason."""

    def refuses(self, pattern, call, *args, **kwargs):
        with self.assertRaisesRegex(sstim.SstimError, pattern):
            call(*args, **kwargs)

    def test_base(self):
        self.refuses("under https://w3id.org/sstim", sstim.Stimulus, "https://w3id.org/sstim/mine/", label="t")
        self.refuses("end with", sstim.Stimulus, "https://example.org/x", label="t")
        self.refuses("http", sstim.Stimulus, "urn:x:", label="t")

    def test_stimulus_fields(self):
        self.refuses("label", sstim.Stimulus, BASE, label=" ")
        self.refuses("regime", sstim.Stimulus, BASE, label="t", regime="random")
        self.refuses("description", sstim.Stimulus, BASE, label="t", description="")

    def test_signals(self):
        stimulus = sstim.Stimulus(BASE, label="t")
        self.refuses("not both", stimulus.signal, hz=10, hz_min=8, hz_max=12)
        self.refuses("needs its frequency", stimulus.signal, hz_min=8)
        self.refuses("0 <= hz_min <= hz_max", stimulus.signal, hz_min=12, hz_max=8)
        self.refuses("must be a number", stimulus.signal, hz="10")
        self.refuses("sampled", stimulus.signal, hz=10, shape="sampled")
        self.refuses("shape", stimulus.signal, hz=10, shape="wobbly")

    def test_channels(self):
        stimulus, signal = minimal()
        other, foreign = minimal()
        self.refuses("non-empty label", stimulus.channel, "", signal=signal)
        self.refuses("returned by this stimulus", stimulus.channel, "a", signal=foreign)
        self.refuses("positive", stimulus.channel, "a", signal=signal, seconds=0)
        self.refuses("lacks medium, placement, parameter, mechanism", stimulus.channel,
                     "a", signal=signal, modality="visual")
        self.refuses("no carrier", stimulus.channel, "a", signal=signal, carrier_hz=200,
                     modality="visual", medium="visual-light", placement="eyes",
                     parameter="luminance", mechanism="direct-presentation")
        self.refuses("cannot be negative", stimulus.channel, "a", signal=signal, luminance=-1)
        self.refuses("carrier_hz must be positive", stimulus.channel, "a", signal=signal, carrier_hz=0)
        self.refuses("modality", stimulus.channel, "a", signal=signal, modality="telepathic",
                     medium="visual-light", placement="eyes", parameter="luminance",
                     mechanism="direct-presentation")

    def test_a_description_with_no_channel_describes_nothing(self):
        stimulus, _ = minimal()
        self.refuses("at least one channel", stimulus.graph)

    def test_full_is_stated_throughout(self):
        stimulus, signal = minimal()
        stimulus.channel("plain", signal=signal)
        stimulus.channel("full", signal=signal, modality="visual", medium="visual-light",
                         placement="eyes", parameter="luminance", mechanism="direct-presentation")
        self.refuses("signals without a shape: 10 Hz signal; channels without the five Full facts: plain",
                     stimulus.graph)


def regenerate() -> None:
    for profile in PROFILES:
        golden(profile).write_text(ntriples(fixture_stimulus(profile).graph()), encoding="utf-8")
        print(f"wrote {golden(profile)}")


if __name__ == "__main__":
    if "--regenerate" in sys.argv:
        regenerate()
    else:
        unittest.main(verbosity=1)
