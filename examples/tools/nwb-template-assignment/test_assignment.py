"""Verify trial-to-template assignments after reopening a synthetic NWB file."""
import json
import unittest
from datetime import datetime, timezone
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from pynwb import NWBFile, NWBHDF5IO, TimeSeries, validate

PLAN = json.loads(Path(__file__).with_name("plan.json").read_text())
SAMPLE_RATE = 8000


def template_samples(modulation_hz):
    time = np.arange(2000) / SAMPLE_RATE
    envelope = (1 + 0.4 * np.sin(2 * np.pi * modulation_hz * time)) / 1.4
    return (envelope * np.sin(2 * np.pi * 440 * time)).astype("float32")


def write_fixture(path, assignments):
    dataset = NWBFile("Synthetic template assignment", path.stem,
                      datetime(2026, 1, 1, tzinfo=timezone.utc))
    for key, hz in [("a", 6), ("b", 14)]:
        dataset.add_stimulus_template(TimeSeries(
            name=key, data=template_samples(hz), rate=float(SAMPLE_RATE),
            starting_time=0.0, unit="arbitrary units", description="Design samples",
        ))
    markers = dataset.create_time_intervals(
        name="software_markers", description="Start and stop on the synthetic application clock",
    )
    for name, description in {
        "trial_key": "Identifier in the independent trial plan",
        "template_key": "Name in stimulus_template",
        "sstim_term": "Rendering mechanism IRI",
        "sstim_release": "Frozen SSTIM release IRI",
        "physical_audio": "Status of acoustic measurement",
    }.items():
        markers.add_column(name, description)
    for start, (trial, key) in enumerate(assignments, start=2):
        markers.add_interval(start_time=float(start), stop_time=start + 0.259,
                             trial_key=trial, template_key=key, sstim_term=PLAN["sstim_term"],
                             sstim_release=PLAN["sstim_release"], physical_audio="not_measured")
    with NWBHDF5IO(path, "w") as stream:
        stream.write(dataset)


class TemplateAssignmentTest(unittest.TestCase):
    def test_valid_references_can_be_swapped(self):
        plan = PLAN["planned_modulation_hz"]
        cases = [
            ("correct", [("t1", "a"), ("t2", "b")], []),
            ("swapped", [("t1", "b"), ("t2", "a")], ["t1", "t2"]),
        ]
        with TemporaryDirectory() as work:
            for label, assignments, expected_mismatches in cases:
                with self.subTest(case=label):
                    path = Path(work, label + ".nwb")
                    write_fixture(path, assignments)
                    self.assertEqual(validate(path=path), [])
                    with NWBHDF5IO(path, "r") as stream:
                        dataset = stream.read()
                        self.assertFalse(dataset.acquisition)
                        self.assertFalse(dataset.stimulus)
                        rows = dataset.intervals["software_markers"].to_dataframe()
                        self.assertCountEqual(rows.trial_key, plan.keys())
                        mismatches = []
                        for row in rows.itertuples():
                            self.assertEqual(row.sstim_term, PLAN["sstim_term"])
                            self.assertEqual(row.sstim_release, PLAN["sstim_release"])
                            self.assertAlmostEqual(row.stop_time - row.start_time, 0.259)
                            self.assertEqual(row.physical_audio, "not_measured")
                            template = dataset.stimulus_template[row.template_key]
                            self.assertEqual(template.rate, SAMPLE_RATE)
                            samples = template_samples(plan[row.trial_key])
                            self.assertEqual(template.data.shape, samples.shape)
                            if not np.allclose(template.data[:], samples, atol=1e-6, rtol=0):
                                mismatches.append(row.trial_key)
                    self.assertEqual(mismatches, expected_mismatches)
                    print(f"{label}: NWB schema passed, assignment mismatches {mismatches}")


if __name__ == "__main__":
    unittest.main()
