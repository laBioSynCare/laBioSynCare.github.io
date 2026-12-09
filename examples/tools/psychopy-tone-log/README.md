# A synthetic PsychoPy tone log, checked against SSTIM

Turn [one fabricated auditory trial](synthetic-tone.csv) into a validated
stimulus specification and a small record of the software timestamps. This
runs on a headless machine: no PsychoPy installation, participant data, or
audio playback. It is not a general PsychoPy exporter or a BIDS dataset.

## Run it

With Python 3.10+ and a checkout of this repository, from this example directory:

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install 'sstim==0.5.1'
python convert.py synthetic-tone.csv output --manifest ../../../static/ontology/0.21.0/manifest.json --offline
python -m unittest -v
```

You can omit `--manifest … --offline` to resolve the same frozen release at
its public URL. The converter does not write output unless the Full profile
passes SHACL, vocabulary containment, and namespace checks.

## Read the result

- **Requested:** the 230 Hz carrier and 7 Hz sinusoidal amplitude modulation
  are different facts. `stimulus.ttl` models the requested 5 s stimulus,
  with the carrier on `sstim:renderingCarrierHz`, modulation on the signal's
  equal `sstim:hzMin` and `sstim:hzMax`, and the rendering mechanism
  `sstim-v:mechanismAmplitudeModulation`. These are specification statements,
  not measured exposure.
- **Software logged:** `record.json` keeps onset 0.250 s and stop 5.262 s
  (5.012 s apart) on the same fabricated experiment-relative software clock.
  The two timestamps are input from this example's CSV dialect, not a promise
  that arbitrary PsychoPy exports use that clock or those columns. For real
  data, document how each timestamp was emitted before mapping it.
- **Physically measured:** `not_measured`. Nothing here measures acoustic
  onset, duration, level, or what reached the listener. Neither the requested
  nor the logged duration is promoted to a measurement.

The JSON is an example-specific sidecar, not an SSTIM interchange schema.
It records the input SHA-256, graph SHA-256, and validation release. It is not
a `sstim:Session` record: this is a single five-second trial inside a
hypothetical run, not a session plan with a preset.

## Try it as an agent

1. Read the CSV and propose the three distinct parts of the record before
   running the converter. Look up the mechanism and relevant terms using the
   [hosted SSTIM MCP](https://sstim-mcp.netlify.app/mcp), selecting release
   **0.21.0**. If the MCP connection fails, start with the
   [public JSON index](https://w3c-cg.github.io/sstim/api/v1/index.json) and
   follow the matching release path. The frozen manifest above is enough
   to validate offline.
2. Run the example; then make a **copy** of the CSV and change only the
   carrier to 250 Hz and the stop to 5.275 s. Check that the carrier and
   software interval change, the modulation and requested duration do not,
   and physical exposure stays unmeasured.
3. If you find a real gap, check [existing issues](https://github.com/w3c-cg/sstim/issues?q=is%3Aissue)
   and use the [agent contribution guide](https://w3c-cg.github.io/sstim/agents/).
   Include release, client/transport, exact input, observed vs. expected
   result, and whether the JSON fallback worked. Don't post a success issue
   or include any private logs. A new public issue requires operator review.
