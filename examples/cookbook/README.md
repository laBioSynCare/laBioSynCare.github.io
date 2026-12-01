# SSTIM cookbook

[![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/w3c-cg/sstim/blob/main/examples/cookbook/sstim-cookbook.ipynb)

Short recipes for the things people come to SSTIM to do, each in Python
([`sstim`](https://pypi.org/project/sstim/)) and JavaScript
([`@sstim/core`](https://www.npmjs.com/package/@sstim/core)). The two clients
emit the same triples and rank searches alike, so a recipe reads the same in
either language. The [notebook](sstim-cookbook.ipynb) runs the Python ones in
the browser, with nothing to install.

| Recipe | Python | JavaScript |
|---|---|---|
| Find terms by what they mean, and read one in full, in every language | [`find_terms.py`](python/find_terms.py) | [`find-terms.mjs`](js/find-terms.mjs) |
| Describe a stimulus so someone else can reproduce it, and learn which profile it needs | [`describe_stimulus.py`](python/describe_stimulus.py) | [`describe-stimulus.mjs`](js/describe-stimulus.mjs) |
| Describe a 40 Hz audiovisual stimulus in the Full profile | [`gamma_40_full.py`](python/gamma_40_full.py) | [`gamma-40-full.mjs`](js/gamma-40-full.mjs) |

Each runs as it stands: `pip install sstim` and `python describe_stimulus.py`,
or `npm install @sstim/core` and `node describe-stimulus.mjs`. The test suites
run every recipe against this repository, offline, so a recipe that stops
working fails there first.

## Record what happened in a run

`sstim.Session` and `Session` write a session record against the clock of the
tool that ran it. Three working adapters are in [`../tools/`](../tools/README.md):

- [PsychoPy](../tools/psychopy_flicker.py): a visual flicker block
- [Lab Streaming Layer](../tools/lsl_markers.py): markers from a recording
- [jsPsych](../tools/jspsych-assr.js): a 40 Hz auditory steady-state block

## From the command line

```sh
sstim search "40 Hz"                                  # best match first
sstim explain gamma-40                                # one term in full
sstim validate ../01-stimulus-core.ttl --profile core
sstim about                                           # who is behind SSTIM, and how to cite it
```

Both clients install the same `sstim` command.

## From an AI assistant

[`@sstim/mcp`](https://www.npmjs.com/package/@sstim/mcp) gives an assistant
the same search and term records, and from 0.4.0 `sstim_validate`, which checks
Turtle it has written against a profile, and `sstim_compare_releases`, which
reports how a term changed between releases.

---

SSTIM is developed through the
[W3C Sensory Stimulation Vocabulary Community Group](https://www.w3.org/community/sstim/);
Community Group work is not a W3C Recommendation. Development of SSTIM and
SSTIM Workbench is supported by [BioSynCare](https://biosyncare.com); this
implies no W3C endorsement of BioSynCare.
