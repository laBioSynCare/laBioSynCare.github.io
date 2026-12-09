import hashlib
import json
from pathlib import Path
import tempfile
import unittest

from rdflib import Graph, Literal, Namespace

from convert import EXAMPLE_BASE, FIELDS, convert, read_trial

HERE = Path(__file__).resolve().parent
MANIFEST = HERE.parents[2] / "static/ontology/0.21.0/manifest.json"


class ToneLogTest(unittest.TestCase):
    def test_bad_rows_are_rejected(self):
        for row in [
            "1,230,NaN,5,0.250,5.262",
            "1,230,7,5,5.262,0.250",
            "1,230,7,0,0.250,5.262",
            "1,230,7,5,0.250",
            "1,230,7,5,0.250,5.262,extra",
            "1,230,7,5,0.250,5.262\n2,230,7,5,0.250,5.262",
        ]:
            with self.subTest(row=row), self.assertRaises(ValueError):
                read_trial((",".join(FIELDS) + "\n" + row + "\n").encode())

    def test_modified_input_still_separates_request_log_and_measurement(self):
        source_text = (HERE / "synthetic-tone.csv").read_text()
        with tempfile.TemporaryDirectory() as work:
            root = Path(work)
            source = root / "changed.csv"
            source.write_text(source_text.replace("230,7", "250,7").replace("5.262", "5.275"))
            ttl, sidecar = convert(source, root / "output", manifest=MANIFEST, offline=True)
            record = json.loads(sidecar.read_text())
            self.assertTrue(record["synthetic"])
            self.assertEqual(record["requested"]["carrier_hz"], "250")
            self.assertEqual(record["requested"]["modulation_hz"], "7")
            self.assertEqual(record["requested"]["duration_s"], "5")
            self.assertEqual(record["software_logged"]["interval_s"], "5.025")
            self.assertEqual(record["physically_measured"], {"status": "not_measured"})
            self.assertEqual(record["sstim"]["release"], "0.21.0")
            self.assertTrue(record["sstim"]["validated"])
            self.assertEqual(record["input"]["sha256"], hashlib.sha256(source.read_bytes()).hexdigest())
            self.assertEqual(record["sstim"]["graph_sha256"], hashlib.sha256(ttl.read_bytes()).hexdigest())

            graph = Graph().parse(ttl)
            namespaces = dict(graph.namespaces())
            sstim, vocab = namespaces["sstim"], namespaces["sstim-v"]
            term, value, demo = Namespace(sstim), Namespace(vocab), Namespace(EXAMPLE_BASE)
            self.assertEqual(float(graph.value(demo["rendering-1"], term.renderingCarrierHz)), 250)
            self.assertEqual(float(graph.value(demo["signal-1"], term.hzMin)), 7)
            self.assertEqual(float(graph.value(demo["channel-1"], term.channelDurationSeconds)), 5)
            self.assertIn((demo["rendering-1"], term.hasRenderingMechanism,
                           value.mechanismAmplitudeModulation), graph)
            self.assertIsNone(graph.value(demo["channel-1"], term.soundPressureLevelDb))
            self.assertFalse(any(isinstance(obj, Literal) and str(obj) == "5.025"
                                 for obj in graph.objects()))
