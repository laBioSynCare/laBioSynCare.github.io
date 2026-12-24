# Patch Studio

> **For AI agents:** This document describes the **as-built** real-time
> authoring model used by the Patch Studio (`src/ui/creator/`). It is the
> source of truth for the track/parameter model the running app actually uses.
> It is distinct from two adjacent specifications:
>
> - [`PRESET_FORMAT.md`](PRESET_FORMAT.md) — the canonical preset **JSON
>   catalog** format (`header` + `voices`), shared with BioSynCare. The Patch
>   Studio does **not** read or write that format directly.
> - [`SESSION_MODEL.md`](SESSION_MODEL.md) — the preset-vs-session distinction
>   for reproducible execution records.
>
> The Patch Studio is an interactive *design surface*: it builds an in-memory
> **patch draft** and renders it live through the selected audio engine (see
> [`../../src/engines/README.md`](../../src/engines/README.md)). Its export
> object is tagged `model: "patch-studio-model-3"` and is its own thing. Genuine
> model-1 and model-2 files remain importable through explicit migration, but
> new exports are always model 3 so older readers cannot silently downgrade the
> optional depth-to-size state. Model 2 remains the historical first spatial
> schema. The lossless session package and partial SSTIM RDF projection are
> implemented;
> the one-way catalog JSON adapter is still future work. The link into the
> knowledge layer (the semantic panel and its deep link into the Graph
> Navigator) is implemented and specified in §10, including what it
> deliberately does not do. The adopted plan to
> absorb Sensory Field is partially implemented: ordinary first-class
> colour-field and spatial visual tracks, Field starters/routes, and one shared
> visual projection stage have shipped. Disabled sources remain inactive tracks,
> Add appends live with an explicit stage choice, and conversion reports are
> visible and acknowledgement-gated when needed. Runtime extraction, unified
> exposure export, browser acceptance gates, and legacy removal remain open. See
> [`PATCH_STUDIO_FIELD_INTEGRATION.md`](PATCH_STUDIO_FIELD_INTEGRATION.md).

The canonical draft/runtime implementation is
[`src/ui/creator/presetDraft.js`](../../src/ui/creator/presetDraft.js) (data model)
and [`src/ui/creator/PresetCreator.svelte`](../../src/ui/creator/PresetCreator.svelte)
(UI + transport). Spatial contracts, conversion, and rendering are split across
[`visualTrackModel.js`](../../src/ui/creator/visualTrackModel.js),
[`fieldTrackAdapter.js`](../../src/ui/creator/fieldTrackAdapter.js),
[`fieldStarters.js`](../../src/ui/creator/fieldStarters.js),
[`spatialScene.js`](../../src/ui/creator/spatialScene.js), the ontology bridge
in [`semantic.js`](../../src/ui/creator/semantic.js) (§10), and the
[`StudioVisualStage.svelte`](../../src/ui/creator/StudioVisualStage.svelte),
[`VisualStageControls.svelte`](../../src/ui/creator/VisualStageControls.svelte),
and [`SpatialTrackInspector.svelte`](../../src/ui/creator/SpatialTrackInspector.svelte)
components. This document mirrors that code; if they disagree, the code wins and
this document should be corrected.

---

## 0. Getting started

**For a reader who has never opened the Studio.** The header carries an
**Examples** menu with six bundled patches. Pick one, press **Space**, and the
patch plays. That is the whole first run; everything below is what you can do
once you want to change something.

The examples exist because the Studio is an editor, and an editor with an empty
patch and a column of `+` buttons answers none of the questions a first-time
visitor has. They are defined in
[`examplePatches.js`](../../src/ui/creator/examplePatches.js) and built with the
same factories the UI uses, so an example cannot drift out of the model:
[`examplePatches.test.js`](../../src/ui/creator/examplePatches.test.js) rebuilds
each one, validates it, and round-trips it through the real export and import
path.

| Example | What it demonstrates |
|---|---|
| Alpha 10 Hz isochronic | The smallest complete patch: one carrier, one pulse rate |
| Gamma 40 Hz isochronic | The same shape at 40 Hz, for comparison |
| Binaural alpha beat | Two channel frequencies and the beat between them (headphones) |
| Theta breathing pacer | A control track linked to an audio parameter |
| Ocean and drone | A sample and a drone, with nothing modulated |
| Colour wash and tone | A visual track and an audio track on one transport |

`/creator/?example=<id>` opens one directly, which is how the entrance's
"Play a ready-made patch" link works. It is applied on mount only, never from
`afterNavigate`: replacing the open patch is destructive, and a fresh arrival
is the one moment when there is nothing to destroy. An unknown id falls back to
the default patch rather than throwing, because the value arrives from a URL.

Levels are deliberately low. Modulation adds on top of a track's base gain, so
the base alone does not bound what you hear: the breathing pacer's carrier sits
at 0.08 precisely because a 0.2 base with a 0.6 link measured a 0.43 peak in a
real `AudioContext`, roughly four times its siblings. The bundled patches were
measured by tapping the audio graph in a browser, not inferred from the numbers
in the source.

**These are Patch Studio patches, not catalog presets.** The two models are
distinct (`CLAUDE.md` §4) and the bridge between them is gated by ADR 0026, so
nothing in the Examples menu carries a `header`, a `group`, or an evidence
tier, and none of it appears in the `/presets/` reference library.

---

## 1. The draft

A patch draft is a plain object held in Svelte `$state`:

```js
{
  patchName: string,
  timing: { lengthSec, bpmEnabled, beatsPerBar, bpm: { value, mods } },
  visualStage: { presentationMode, viewingMode, backgroundColor, depthScalePx,
                 zoom, strokeWidth, depthColor, camera },
  playing: boolean,
  controlTracks: [ ... ],   // LFO / Permutation / Sinusoid — modulation sources
  audioTracks:   [ ... ],   // the audible voices
  visualTracks:  [ ... ],   // flat, colour-field, and spatial visual stimuli
  hapticTracks:  [ ... ],   // Vibration
}
```

Four track families. Control tracks are **modulation sources**; the other three
are **sensory tracks** whose parameters can be modulated by control tracks.

`buildPatchExport(draft)` serialises a draft to a portable object tagged
`model: "patch-studio-model-3"`. `draftFromPatchExport()` also accepts genuine
`patch-studio-model-1` and `patch-studio-model-2` documents and rebuilds them
into the current draft shape. Model 1 receives the shared-stage default; model-2
spatial tracks receive `depthAffectsScale: false`. Their next export is model 3.

---

## 2. Parameters, modulation, and tempo sync

Every modulatable parameter is an object `{ value, mods, tempoSync? }`:

- `value` — the knob's base value.
- `mods` — an array of modulation links `{ id, controlId, amount, enabled }`.
  The live value is `clamp(base + Σ amountᵢ · controlValueᵢ)`, evaluated every
  animation frame.
- `tempoSync` — optional; when the patch's BPM is enabled, the parameter can be
  derived from musical divisions instead of its raw value. The set of
  tempo-syncable params per track type is `TEMPO_SYNC_TARGETS`.

Parameter knob ranges are `[min, max, step]` tables: `AUDIO_PARAM_RANGE`,
`VISUAL_PARAM_RANGE`, `HAPTIC_PARAM_RANGE`, `MARTIGLI_PARAM_RANGE`,
`SYMMETRY_PARAM_RANGE`, `SINUSOID_PARAM_RANGE`, `TREMOLO_PARAM_RANGE`. The two
legacy constant names remain in code after the control-type rename described
below.

The live evaluation runs in `PresetCreator`'s `requestAnimationFrame` loop, which
reads `engine.getAudioContext().currentTime` as its clock (per `CLAUDE.md` §3.1)
and writes changes to live voices via `engine.setVoiceParameter()`.

---

## 3. Control tracks (modulation sources)

`CONTROL_TYPES = ['LFO', 'Permutation', 'Sinusoid']`

- **LFO** — a breathing-shaped oscillator that ramps its period from
  `periodSec` toward `targetPeriodSec` across the session. Params: `periodSec`,
  `targetPeriodSec`, `inhaleRatio`, `amplitude`; `waveform ∈ {sine, triangle,
  square}`. Full mechanism: [`BREATHING_MODEL.md`](BREATHING_MODEL.md).
- **Permutation** — a change-ringing-style stepped control (plain-hunt
  permutations).
  Params: `nnotes`, `rateHz`, `amplitude`; `family = 'plain-hunt'`. Full model:
  [`SYMMETRY_SYSTEM.md`](SYMMETRY_SYSTEM.md).
- **Sinusoid** — a fixed-rate, phase-addressable periodic control for general
  modulation, including Field depth and phase-locked x/y motion. Params:
  `rateHz` (0–40 Hz), `phaseRad` (0–2π), and `amplitude`; `rateHz` can be tempo
  synced. Unlike the breathing LFO, its frequency does not ramp across a session.

Before [ADR 0041](../decisions/0041-stimulus-description-layers-and-the-canonical-schema-gap.md),
these controls were named `Martigli` and `Symmetry`. `LEGACY_CONTROL_TYPES`
migrates stored patches; those technique names remain appropriate for catalog
voices, not for generic control mechanisms.

A control track's live value is what every linked sensory-parameter `mod`
multiplies by its `amount`.

---

## 4. Audio tracks

`AUDIO_TRACK_TYPES = ['IsochronicTone', 'BinauralBeat', 'Carrier', 'Noise', 'Drone', 'Sample']`

`VOICE_PARAMS` lists the modulatable parameters per type:

| Type | Modulatable params | Discrete options |
|---|---|---|
| `Carrier` | `gain`, `pan`, `frequency` | — |
| `IsochronicTone` | `gain`, `pan`, `frequency`, `pulseRate`, `noteDurationFrac` | `envelope ∈ {square, AR, AD, ADSR}` |
| `BinauralBeat` | `gain`, `leftFreq`, `rightFreq` (virtual `centerFreq`/`beatFreq`) | `binauralMode ∈ {center-beat, left-right}` |
| `Noise` | `gain`, `pan`, `cutoff`, `resonance` | `noiseColor ∈ {white, pink, brown}`, `noiseFilter ∈ {lowpass, bandpass, highpass}` |
| `Drone` | `gain`, `pan`, `frequency`, `detune` | `droneVoices ∈ {3, 5, 7}` |
| `Sample` | `gain`, `pan` | `sampleId ∈ {rain, ocean, wind}` |

Notes:

- **No pan on `BinauralBeat`** — the two carriers are hard-panned L/R by
  definition; a user pan stage defeats the effect (see
  [ADR 0005](../decisions/0005-binaural-carrier-pair-only.md)). `center-beat`
  mode exposes derived `centerFreq`/`beatFreq` knobs that drive the underlying
  `leftFreq`/`rightFreq`.
- **`Noise`** is a broadband source (`noiseColor`) shaped by a state-variable
  filter (`noiseFilter`, `cutoff`, `resonance`). A modulated `cutoff` produces
  breathing filter sweeps.
- **`Drone`** is a stack of `droneVoices` detuned sine oscillators (`detune` in
  cents) — a lush, slowly beating pad.
- **`Sample`** loops a built-in ambient clip from `static/audio/{id}.wav`. The
  clips are synthetic CC0 loops generated by
  [`scripts/gen-ambiences.mjs`](../../scripts/gen-ambiences.mjs).

### 4.1 Tremolo / amplitude modulation (any audio track)

Every audio track carries an optional `tremolo` effect (not a track type):

```js
tremolo: { enabled, rate, depth, mode }   // mode ∈ {'exponential', 'linear'}
```

- `linear` — modulation is linear in **amplitude**.
- `exponential` — modulation is linear in **perceived loudness** (dB).

The tremolo runs at the engine output stage and works on all six voice types
across all four audio engines.

`muted` is the ordinary inactive state for audio tracks: voice construction keeps
the authored frequency, gain, channel, colour/filter, and tremolo but delivers
zero gain. Field conversion therefore emits both `Carrier` and `Noise` tracks for
each effective ear even when a legacy source or global audio switch is off; the
result can be re-enabled without reconstructing discarded settings.

---

## 5. Visual tracks

`VISUAL_TRACK_TYPES = ['Geometry', 'Particles', 'Gradient', 'Blink', 'Oscillate',
'Pacer', 'Ripple', 'Spiral', 'Mandala', 'ColorField', 'DepthMarkers',
'TreeScene', 'AbstractScene', 'LandscapeScene']`

`VISUAL_VOICE_PARAMS` lists the modulatable params per type (full registry:
`opacity`, `scale`, `rotationSpeed`, `sides`, `hue`, `blinkRate`, `duty`,
`oscRate`, `x`, `y`, `z`, `spatialScale`):

| Type | Params | Character |
|---|---|---|
| `Geometry` / `Particles` / `Gradient` | `opacity`, `scale`, `rotationSpeed`, `sides`, `hue` | structured geometry / particles / gradient field |
| `Blink` | `opacity`, `blinkRate`, `duty`, `hue` | photic flicker (rate + duty) |
| `Oscillate` | `opacity`, `scale`, `oscRate`, `hue` | smooth sinusoidal pulsing |
| `Pacer` | `opacity`, `scale`, `oscRate`, `hue` | breathing-pacer orb (slow expand/contract) |
| `Ripple` | `opacity`, `scale`, `oscRate`, `hue` | concentric expanding rings |
| `Spiral` | `opacity`, `scale`, `rotationSpeed`, `hue` | rotating radial sweep |
| `Mandala` | `opacity`, `scale`, `rotationSpeed`, `sides`, `hue` | symmetric rotating polygons |
| `ColorField` | `opacity`, `blinkRate`, `duty` | full-stage authored on/off colours; optional safety-clamped blink |
| `DepthMarkers` | `opacity`, `x`, `y`, `z`, `spatialScale`, `rotationSpeed` | marker/grid recipe in neutral 3D scene space |
| `TreeScene` / `AbstractScene` / `LandscapeScene` | `opacity`, `x`, `y`, `z`, `spatialScale`, `rotationSpeed` | content-specific deterministic recipe feeding the shared scene contract |

`ColorField` owns `{ color, offColor, blinkEnabled }`. Each spatial type owns a
normalized, content-specific `config`; it does not share one optional-field bag.
Spatial transforms live in `params`, and each spatial track has the discrete
`depthAffectsScale` flag. Presentation lives once in `visualStage`:
mono/stereo-pair/anaglyph/autostereogram, parallel/cross viewing, background,
depth scale/colour, zoom, stroke width, and camera yaw/auto-rotation.

### 5.1 Spatial coordinates and the optional perspective cue

The track controls are three distinct camera-space translations applied after
stage camera yaw:

- **X** moves the source horizontally on the view plane.
- **Y** moves it vertically on the view plane.
- **Z** changes depth relative to the focal plane. Positive values are nearer;
  negative values are farther. Z feeds binocular horizontal disparity in a
  stereo pair or anaglyph, and the depth buffer in an autostereogram. It does
  not reuse X or move the source's common, pre-disparity screen position.

The shared stage's `depthScalePx` controls how much disparity a given Z produces.
The projection is orthographic by default, so changing Z does not otherwise
change apparent size. A track may opt into the explicit
`depthAffectsScale: true` perspective cue: positive Z then enlarges the complete
source and negative Z shrinks it. The multiplier is `2^(z/2)`, bounded to
`0.5..2`; it composes with the independent `spatialScale` control. Model-1 and
model-2 imports default this flag to `false`, preserving constant-size behavior.

> **Implementation note.** The original nine flat types still render as live
> **CSS/DOM previews** and mix-stage overlays. `ColorField` and the four spatial
> types render through `StudioVisualStage`: deterministic source geometry is
> cached, enabled spatial tracks are transformed and merged into one neutral
> scene at the first enabled spatial track position, and one `SceneStage` applies
> the selected presentation. Static sources do not subscribe to controller-time
> invalidation. Dynamic autostereogram/SIRDS output is quantized to at most eight
> full-frame refreshes per second. This is a
> shipped shared-stage path, not the still-planned PixiJS engine in
> [`VISUAL_ENGINE_ARCHITECTURE.md`](VISUAL_ENGINE_ARCHITECTURE.md).

### 5.2 Mixing, resizing, and fullscreen

Each visual track has a `blend` mode (`BLEND_MODES = ['screen', 'lighten',
'normal', 'multiply', 'overlay', 'difference']`). The **Mix** control composites
every visual track in a resizable modal whose default width keeps each stereo
pane practical for cross-eyed viewing. **Full screen** is a separate, explicit
action. Esc leaves true fullscreen and returns to the same modal; Esc again (or
**Close**) closes it. CSS blend applies to the nine flat overlays and to
individual `ColorField` layers. Spatial sources compose as primitives before the
single projection. Their opacity and blend execute in vector mono,
stereo-pair, and anaglyph output. Autostereogram is generated from one depth
buffer, so per-primitive blend is not applicable; the spatial inspector states
that and hides the irrelevant selector in that mode.

All enabled spatial sources must compose before projection. The layer plan
therefore represents them as one group at the first enabled spatial position in
the visual-track array, preserving spatial source order inside the group;
`ColorField` layers retain their authored order around that topology boundary.

### 5.3 Photosensitivity gating

Flickering/moving visuals are gated by the global visual-stimulation setting.
When it is off, previews and the mix stage are suppressed. When it is on, every
visual track and the mix are limited to three flashes a second until the author
allows more for the session. A track that would go over is held at its last drawn
values, and its card says so. See
[`PHOTOSENSITIVITY_SAFETY.md` §4](PHOTOSENSITIVITY_SAFETY.md).

### 5.4 Field starters and legacy conversion

The four `/field/*` compatibility intents open a Studio dialog, never another
runtime. Its expanded report displays mapped, dormant, warning, behavior
correction, unsupported, and ignored entries. A warning, correction, or
unsupported entry requires explicit review acknowledgement before Add or
Replace.

**Add + keep stage** and **Add + apply suggested stage** append ordinary tracks
directly to the live arrays; they do not reset transport/controller state or
infer stage ownership from an “empty” patch. During playback, newly appended
audio tracks receive the same live voice-handle treatment as manually added
tracks. **Replace patch** and **Cancel** are separate choices. Conversion retains
switched-off tone/noise as `muted` audio tracks and switched-off depth as an
`enabled=false` `DepthMarkers` recipe.

---

## 6. Haptic tracks

`HAPTIC_TRACK_TYPES = ['Vibration']` with params `intensity`, `frequency`,
`pulseRate`, `pattern`. Today the studio shows a haptic *preview* but does not
call `navigator.vibrate`; delivery through the Web Vibration API remains target
work behind the haptic engine interface described in
[`../../src/engines/README.md`](../../src/engines/README.md).

---

## 7. Timing and tempo

`timing = { lengthSec, bpmEnabled, beatsPerBar, bpm: { value, mods } }`.

When `bpmEnabled` is true, tempo-syncable parameters derive their value from
musical divisions of the BPM (`TEMPO_DIVISIONS`, `TEMPO_MODIFIERS` in
[`tempo.js`](../../src/ui/creator/tempo.js)) instead of their raw `value`. BPM
itself is modulatable. `tempoSyncKindForTrackParam(track, param)` resolves which
params on a track are tempo-syncable and as what kind (`duration`, `rate`,
`signedRate`).

---

## 8. Export

`buildPatchExport(draft)` produces:

```js
{
  model: 'patch-studio-model-3',
  patchName,
  timing: { bpmEnabled, bpm, bpmMods, beatsPerBar, lengthSec },
  visualStage,
  controlTracks, audioTracks, visualTracks, hapticTracks,
}
```

This is **not** the preset catalog JSON in [`PRESET_FORMAT.md`](PRESET_FORMAT.md)
and **not** a session instance in [`SESSION_MODEL.md`](SESSION_MODEL.md). It is
the studio's own portable representation. A partial SSTIM `Preset` projection
and lossless session package now exist in
[`../../src/portability/`](../../src/portability/) and are documented in
[`SESSION_PACKAGE.md`](SESSION_PACKAGE.md). The catalog JSON converter remains
open under [ADR 0026](../decisions/0026-patch-studio-catalog-bridge.md).

Patches are saved through the storage seam in
[`../../src/storage/`](../../src/storage/): `PatchStore` has a local and a
Firestore implementation behind one contract, both exercised by the same
conformance suite, so saving works with or without an account. Firestore
documents live in `patchStudioPatches`, are owner-scoped by `firestore.rules`,
and load through `draftFromPatchExport()`, which explicitly migrates model 1 and
model 2 and normalizes older or partial JSON back into the live draft shape.
Storage, links, packages, and projection accept all three supported identifiers.
They reject model-2 spatial fields mislabeled as model 1, and reject the
model-3-only `depthAffectsScale` field under either older tag.

The native-model history is deliberately small:

| Model | Meaning | Import behavior |
|---|---|---|
| `patch-studio-model-1` | Pre-spatial Studio schema | Supplies the shared-stage and later track defaults, then re-exports as model 3 |
| `patch-studio-model-2` | Historical first spatial schema: shared stage, `Sinusoid`, `ColorField`, and spatial scene tracks | Supplies `depthAffectsScale: false`, then re-exports as model 3 |
| `patch-studio-model-3` | Current schema; makes optional depth-to-size coupling explicit per spatial track | Normalizes and round-trips as the current model |

---

## 9. Validation

`validateDraft(draft)` returns `{ level: 'error' | 'warning', message }[]`,
surfaced in the studio footer. It checks: a patch name is set; BPM / beats-per-bar
are in range when enabled; session length > 0; at least one control and one
sensory track exist; and every `mod.controlId` still resolves. It enforces the
breathing LFO's ≥ 3 s period, the Permutation control's `(0, 50]` Hz rate, the
Sinusoid control's `[0, 40]` Hz rate, and valid tempo-sync targets.

Unit tests: [`presetDraft.test.js`](../../src/ui/creator/presetDraft.test.js),
[`tempo.test.js`](../../src/ui/creator/tempo.test.js),
[`controlSignals.test.js`](../../src/ui/creator/controlSignals.test.js), and
[`visualTrackModel.test.js`](../../src/ui/creator/visualTrackModel.test.js). The
control-rename defect formerly described here is fixed: tempo sync, validation,
and the no-control warning use `LFO`, `Permutation`, and `Sinusoid`. Current
model-3 export, genuine model-1/model-2 migration, and older-tag rejection are
covered across the draft, portability, storage, package, link, and projection
boundaries.

---

## 10. The knowledge-graph bridge

Every knob caption and every track header in the studio is a link into the SSTIM
ontology. Clicking a knob's caption, or a track card's ⌇ button, opens the
semantic panel: the term's human label, its kind, a prose description, its CURIE
and full IRI, and an **Open in graph** link that deep-links the Graph Navigator
straight to that node. The Navigator carries the matching link back (§10.5).
This is the only place the authoring surface and the knowledge layer meet in
the UI.

### 10.1 Where the mapping lives

[`src/ui/creator/semantic.js`](../../src/ui/creator/semantic.js) holds two closed
registries, and [`src/ui/field/fieldSemantic.js`](../../src/ui/field/fieldSemantic.js)
holds the matching one for Sensory Field exposure terms:

| Registry | Entries | Keyed by | Resolves to |
|---|---|---|---|
| `TRACK_SEMANTICS` | 23 | track type (plus `LFO`, `Permutation`, `Vibration`) | an OWL class or a `sstim-v:` modality concept |
| `PARAM_SEMANTICS` | 35, of which 29 carry an IRI | parameter name | an SSTIM property or renderable-parameter concept |
| `FIELD_SEMANTICS` | Sensory Field exposure terms | field concept | an `sstim-ex:` term |

Counts drift; `KNOWN_TRACK_TYPES` and `KNOWN_PARAMETERS` are exported from
`semantic.js` for exactly this reason, and the test below recomputes them.

### 10.2 The rules the bridge is held to (KR-17)

`semantic.test.js` parses every module in the manifest's `full` profile and
enforces all of this:

- **Never derive an IRI from a name.** An unmapped parameter returns
  `uri: null`; the panel says *"Not yet mapped to an SSTIM ontology term"* and
  renders no link. Minting `sstim:mysteryKnob` from a knob called `mysteryKnob`
  is the failure this rule exists to prevent.
- **Every non-null IRI must be declared** in the live ontology modules.
- **Every track type the studio can add must be mapped explicitly**, and a
  visual track must never resolve to an audio class. The generic fallback
  (`sstim:Track` since ADR 0061; `sstim:Voice` before it) exists only for a type
  that does not exist yet; it is not a resting place. The five ADR 0046 colour and spatial types
  (`ColorField`, `DepthMarkers`, `TreeScene`, `AbstractScene`, `LandscapeScene`)
  did rest there and reported `sstim:Voice` in the panel and in the graph link
  until they were mapped to `sstim-v:modalityVisual`. The older test proved the
  fallback *was declared*, which is not the same claim as its being *right*.
- **Control tracks point at `sstim:ControlTrack`**, never at a catalog voice
  class (`bsc-v:MartigliVoice`, `bsc-v:SymmetryVoice`, the BSC framework's own
  since ADR 0061). A control track is silent and modulates other tracks; those
  are audible catalog voices. See ADR 0041.
- **Audio tracks point at a technique or the generic track kind**, not at a
  catalog voice class: `BinauralBeat` at `sstim-v:techBinauralBeats`,
  `IsochronicTone` at `sstim-v:techIsochronicTones`, and Carrier, Noise, Drone
  and Sample at `sstim:AudioTrack` (ADR 0061). The haptic `pattern` index has no
  term: it selects from this engine's own list, so SSTIM names nothing for it.

### 10.3 The link itself

```js
semanticGraphHref(info) === `${applicationRoute('/graph/')}#${localName}`
```

`fieldGraphHref()` builds the same shape. Two properties matter and both are
pinned by tests:

- **It names `/graph/` directly.** The earlier `/#term` form worked only because
  the entrance page forwards a stray hash to the browser, which costs a redirect
  hop and a flash of the wrong page.
- **It goes through `applicationRoute()`.** Under a project-page mount
  (`SSTIM_BASE_PATH=/sstim`, which is what the w3id production cutover deploys),
  a root-relative `/#term` leaves the deployment entirely and lands on the
  owner site. See [`PORTABLE_DEPLOYMENT.md`](PORTABLE_DEPLOYMENT.md).

On arrival `OntologyGraph.resolveHashToNodeId` accepts either a CURIE
(`sstim-v:techBinauralBeats`, and a bare `prefix:` addresses the namespace root) or a
bare local name, widens the visible scope to contain the node, selects it, and
pulses it so the reader can see where the link landed.

### 10.4 What the bridge deliberately does not do

Two limits, so nobody reads more into it than is there:

- **It is type-level, not instance-level.** The panel names the class or
  property a track or parameter *is an instance of*. It does not publish the
  patch, and clicking through does not put the patch in the graph. Projecting a
  patch into RDF is a separate path, `src/portability/patchProjection.js` (§8).
- **Coverage is partial, and honestly so.** Of the 31 knob parameters reachable
  in the UI, 25 resolve to an ontology term, and all 20 addable track types do.
  The remaining six carry an explicit registry entry with a null IRI, which is
  how this codebase says *no term yet*: `cutoff`, `resonance`, `detune` and
  `oscRate` have no counterpart in the modules, `opacity` is deliberately not
  equated with `sstim-v:paramLuminance` (an opaque dark layer is opaque and dim
  at once, so the two are different things), and `hue` has no colour category in
  `sstim-v:RenderableParameterScheme`. **Absence from the registry is not a way
  to say "unmapped"**: it yields the raw key as a label and a placeholder
  description, which is how the eight spatial and colour parameters stayed
  invisible to the panel. A test now requires an entry for every knob
  parameter.

### 10.5 The return leg

For as long as the bridge existed it ran one way: a knob could reach its term,
and nothing in the Graph Navigator mentioned the studio that authors it. The
selected-node detail panel now carries a **Patch Studio** row whenever
`studioAffordanceForIri()` finds the term in either registry.

```js
studioAffordanceForIri(iri) // -> { label, href, title } | null
```

It reads the same two registries as the forward direction, so a term cannot be
authorable in one direction and not the other, and the shape of the offer
follows the coverage:

| Term realised by | Offer |
|---|---|
| exactly one track type | `Add a Binaural Beat track`, deep-linking `/creator/?add=BinauralBeat` |
| several track types, or parameters | `Open Patch Studio`, with the coverage named in the tooltip |
| nothing in either registry | no row |

The threshold is deliberate. `sstim:AudioTrack` is realised by four audio types and
`sstim-v:modalityVisual` by fourteen visual ones; fourteen "add" links in a
detail panel is not an affordance, it is noise.

`applyIncomingTrackRequest()` handles the arriving `?add=` on mount. It honours
only a type in one of the four track-type lists, strips the query either way so
a reload cannot add the track twice, and **appends** rather than replaces, which
is why it applies directly instead of asking the way an incoming patch link
does: appending one track destroys nothing. A test holds the deep link to types
the studio can actually add, which is what caught `Vibration` being reachable
from the graph while the test's own list of addable types omitted haptics.

---

## 11. Known gaps and planned improvements

> **Forward-looking, not as-built.** §1–§10 mirror the code. This section records
> the gaps identified for the planned Patch Studio improvement work and is the
> shared reference for that effort. Each item is grounded in the current code so
> the work can proceed against repo truth. Tracked as checkboxes in
> [`../../TODO.md`](../../TODO.md) ("Software — Phase 2 → UI — Patch Studio").

### 11.1 The export reaches RDF, but not the catalog

`buildPatchExport()` produces a `patch-studio-model-3` object (§8). The lossless
native/package path exists, the semantic projection is partial, and the catalog
delivery path remains open:

- **SSTIM RDF — partial mapping built; producer validation still open.**
  `src/portability/patchProjection.js` projects a patch into a `sstim:Preset`
  over the declared mappable subset and emits a machine-readable report of every
  recursively visited unmapped leaf in stage state, track configuration,
  modulation/tempo state, and discrete control/track fields. The report clearly
  says that the producer does not invoke SHACL and does not claim that an
  individual export was validated;
  `src/portability/sessionPackage.js` wraps that as a checksummed portable
  package, and `make session-conformance` proves Level 1 and Level 2 equivalence
  across two origins ([SESSION_PACKAGE.md](SESSION_PACKAGE.md)).
- **Catalog preset JSON — still open.** There is no converter to
  [`PRESET_FORMAT.md`](PRESET_FORMAT.md)'s `header` + `voices`. That would be the
  optional version-pinned BSC catalog-adapter output; the knowledge browser
  instead reads separately approved public RDF instances through
  `src/rdf/presets.js`. This is the remaining half of
  [ADR 0026](../decisions/0026-patch-studio-catalog-bridge.md).

The two models are **structurally divergent**, so any catalog conversion is a
lossy, partial mapping — not a re-serialisation:

| | Patch Studio (`patch-studio-model-3`; models 1 and 2 remain importable) | Catalog preset (`PRESET_FORMAT.md`) |
|---|---|---|
| Shape | control tracks *modulate* sensory-track params (`{value, mods, tempoSync}`) | static `header` + parametric `voices[]` |
| Audio types | `IsochronicTone`, `BinauralBeat`, `Carrier`, `Noise`, `Drone`, `Sample` | `Binaural`, `Martigli`, `Martigli-Binaural`, `Symmetry` only |
| Non-audio | visual + haptic tracks | none (audio only) |
| Metadata | `patchName` only | `group`, `targetBand`, `evidenceTier`, `cautionTags`, multilingual `desc*`/`med2*`/`uses*`/`techDesc*`, `headphonesMode`, … |
| Breathing | breathing-shaped `LFO` **control track** modulating other tracks | Martigli / Martigli-Binaural **audible voice** |

Consequences that must be decided before implementing the catalog half:

- Only a **mappable subset** round-trips: `BinauralBeat → Binaural`; a
  `Permutation` control (legacy `Symmetry`) + `IsochronicTone` → `Symmetry`
  voice (isochronic, `noctaves: 0`); a breathing-shaped `LFO` (legacy
  `Martigli`) modulating a carrier/binaural → `Martigli` /
  `Martigli-Binaural`. `Carrier`/`Noise`/`Drone`/`Sample`, all visual, and all
  haptic tracks have **no catalog voice** and are dropped or blocked.
- The catalog `header` carries scientific/human metadata that **cannot be derived**
  from a patch. A conversion needs a **metadata-authoring step**.
- The public target is a **BSC Lab reference preset** (bsclab IRI +
  `static/ontology/instances/presets/`), SHACL-validated per `CLAUDE.md` §5.4
  before it is emitted. The private BioSynCare/BSC catalog stays out of this repo.

### 11.2 `PresetCreator.svelte` is a monolith

The component is **well over four thousand lines** — check with `wc -l`, since a
number written here drifts with every commit — mixing transport, engine lifecycle,
modulation math, tempo sync, Firestore CRUD, keyboard + fullscreen handling, SVG
waveform-path generation, validation display, and the help overlay. It works and
respects the invariants, but the size is a growing maintenance and test liability.
Decomposition (extract, do not rewrite behaviour):

- ✅ **`modulation.js` (pure) — done.** `evalParamValue` (the live-value
  evaluation `clamp(base + Σ amountᵢ·controlValueᵢ)`), `effectiveTempoValue`,
  `clampRange`, `modAmountRange`, `sumMods`, and `resolveBinauralLR` (the
  BinauralBeat `centerFreq`/`beatFreq` → `leftFreq`/`rightFreq` split). The
  component keeps `applyMods` / `controlTrackForTempo` as thin wrappers that own
  the `liveValues` cache, the change-detected `writeAudio`, and the reactive
  `bpmEnabled()` read.
- ✅ **`waveformPaths.js` (pure) — done.** `isoEnvSpec`, `rectanglePath`,
  `sineWavePath`, `isoEnvelopeOutlinePath`, `isoWavePath`, `binauralSumPath`,
  `binauralBeatEnvelopePath`, `noisePath`, `polygonPoints`, `adaptiveSamples`,
  `binauralRowWindow` — SVG scope-preview geometry.
- **`patchTransport.js` (controller) — engine and voices done, `rafTick` not.**
  Extracted: `createEngine`, `togglePlay`, `trackToVoiceSpec`, `startVoiceFor`,
  `stopVoiceFor`, `stopAllVoices`, `restartVoice`, `applyTremolo` and
  `restartSystem`, plus `stopPlayback`/`beginPlayback`, which the original
  duplicated between `togglePlay` and `restartSystem`. Every scheduling read of
  `AudioContext.currentTime` (`CLAUDE.md` §3.1) is now in that one file, so
  there is a single place to check that no second clock has appeared.

  The component reaches the transport through a host object of **getters**, not
  values: `draft`, `engine` and the rest are runes, and reading a rune at call
  time is what keeps the transport attached to the UI across a module boundary.
  Passing them by value would snapshot them once and silently detach it.

  **`rafTick` should not move into this file, and this document used to say it
  should.** Measured on the real function: 158 lines touching twelve pieces of
  component reactive state with eleven writes, plus nine component-local
  helpers whose entire purpose is injecting reactive reads. A host seam for
  that needs roughly twenty-one members and injects wrappers whose only job is
  injection, which relocates the coupling instead of reducing it. It also cuts
  against the rule every other extraction here follows, stated at the top of
  `modulation.js`: no component, reactive or engine state crosses the boundary.

  The shape that does work is the one the codebase already uses. Pull the pure
  computations out and leave the stateful loop where the state lives, which is
  what [`patchFrame.js`](../../src/ui/creator/patchFrame.js) does:
  `controlStateFor` (the per-frame control-signal dispatch),
  `visualFrameDelta`, `visualPhaseKind` and `advanceVisualPhase` (the
  free-running phase of every track that blinks, breathes, spins or sends out
  rings, including the photosensitivity cap on its rate).
  [`visualFrame.js`](../../src/ui/creator/visualFrame.js) puts one visual frame
  together: it advances those phases and passes the result through
  [`flashLimiter.js`](../../src/ui/creator/flashLimiter.js), which decides what
  may be drawn. All unit-tested without a browser.

  What remains in `rafTick` after that is genuinely stateful orchestration:
  the two-pass tempo evaluation, the modulation write-out to live voices, the
  BinauralBeat virtual-parameter resolution, and the control-preview tempo
  alignment. Shrinking it further means moving state ownership, which is a
  rewrite rather than an extraction and needs its own decision.

  Parity was measured rather than reasoned about: an analyser tapped onto
  everything reaching `ctx.destination` in a real `AudioContext`, six bundled
  examples plus the default patch, before and after. All five synthesised cases
  came back bit-identical on peak and within 0.7% on RMS. `ocean-drone` moved
  9.9% on peak, and repeating it on one build showed a 7.2% spread by itself,
  because it plays a recorded sample and the measurement window lands somewhere
  different each run.
- **Cloud store:** ✅ **done** — extracted to
  [`../../src/storage/`](../../src/storage/) as the `PatchStore` seam.
- **Subcomponents:** `StudioVisualStage`, `VisualStageControls`, and
  `SpatialTrackInspector` are extracted. The fullscreen lifecycle, flat visual
  overlays, cloud-patches menu, help overlay, semantic-info panel, and general
  per-track cards remain in `PresetCreator.svelte`.

### 11.3 Hard-logic coverage is partial

✅ **Addressed for the §11.2 extractions.** The modulation formula, tempo-sync
resolution, binaural center/beat split, and scope geometry now have unit
coverage in `src/ui/creator/modulation.test.js` and `waveformPaths.test.js`
(creator suite): base + Σ amount·control, clamp, mute→gain 0, tempo-sync
duration/rate, the L/R carrier split, and path-string invariants. The additive
Field work also has pure coverage in `controlSignals.test.js`,
`visualTrackModel.test.js`, `fieldTrackAdapter.test.js`, `fieldStarters.test.js`,
and `spatialScene.test.js`, including deterministic cache/composition and patch
export/import fixed points, disabled-source retention, stage policies, vector
spatial blend, static clock gating, and the 8-fps SIRDS cadence. Remaining
untested orchestration still lives in the component `<script>`: transport,
`rafTick`, full starter/report lifecycle, fullscreen, and cloud UI behavior.

**Production browser coverage now exists** for the surface §11.5 is about.
`make studio-browser-check` builds at a project-page mount, serves the result
through the same static host `smoke-static` uses, and drives it over the
DevTools Protocol (`scripts/chrome-session.mjs`; Playwright remains a
non-dependency). It asserts that the studio hydrates, that no knob caption is
clipped by its 56px column, that no add button sits outside its row, that the
page does not scroll sideways, that a caption opens the semantic panel, that
the graph deep link stays inside the mount, and that the service worker does
not reload the page out from under the visitor. `WITH_GRAPH=1` adds the round
trip through the Navigator and back.

That last assertion found a live defect rather than guarding a fixed one: on a
first visit the worker's `clients.claim()` fired `controllerchange`, the update
handler reloaded unconditionally, and the studio silently lost whatever was in
it a few seconds after load, including a `?add=` track. See
[`PWA_SERVICE_WORKER.md`](PWA_SERVICE_WORKER.md) §4 and ADR 0009 Trap 1.

The mount is the point. A root-absolute `/graph/#term` works perfectly at the
origin root and leaves the deployment entirely under `/sstim`, so a check that
only ever ran against a local root build could not see it. Each assertion was
mutation-tested against the defect it exists to catch: restoring the raw knob
key fails naming `inhaleRatio`, restoring `overflow-x: auto` on `.col-adds`
fails naming all six hidden buttons including `Mix`, and reverting
`semanticGraphHref` fails on the escaped mount. Offline/service-worker route
coverage is still open.

### 11.4 Visual rendering is split; haptic remains a preview

Per §5 and §6, the nine flat visual types still render as CSS/DOM previews,
while `ColorField` and the four spatial types now use the shared
`StudioVisualStage`/`SceneStage` path. This is real mono and stereoscopic
rendering, but it is not an `IVisualEngine` implementation and does not use the
planned PixiJS backend in
[`VISUAL_ENGINE_ARCHITECTURE.md`](VISUAL_ENGINE_ARCHITECTURE.md). Haptics remain
preview-only. Vector spatial blend is implemented; blend is deliberately not
applicable to SIRDS depth-buffer output. Descriptor-driven renderer registration,
production-browser regression, and the general visual engine boundary are still
roadmapped Phase-2 work
([`ROADMAP.md`](../../ROADMAP.md)).

### 11.5 Usability and discoverability

The studio is dense by design: it is an authoring surface, not a player. Density
is not the defect; density that hides a control or destroys work is. These
defects were found and fixed:

- **Knob captions are abbreviated on purpose.** `Knob.svelte`'s `.knob-label`
  is a 56px column showing roughly eight lowercase characters before the
  ellipsis takes over. Raw parameter keys overflowed it into misreadings
  (`inhaleRatio` rendered as "inhaler"). `paramLabels.js` supplies a fitting
  caption, `labelTitle` carries the full ontology label on hover, and
  `paramLabels.test.js` holds every caption to `KNOB_LABEL_MAX_CHARS`, so a
  long new parameter fails a test rather than truncating silently in the UI.
- **Add-button rows wrap; they used to scroll.** `.col-adds` was
  `overflow-x: auto` with the scrollbar hidden, so on a 1440px window the
  Visual column's fourteen buttons overflowed and the `Mix` button (a primary
  action) was both off-screen and unhinted. The row wraps now.
- **`Reset` asks before discarding.** It rebuilt the draft from `createDraft()`
  on a single click, while `Clear`, its neighbour in the toolbar and its visual
  twin, confirmed first. Both destroy unsaved work; both now confirm.
- **The two destructive actions are marked.** `Clear` and `Reset` carry a
  `danger` variant that resolves on hover and focus, so the distinction is
  legible on approach without shouting from the resting toolbar.
- **Knob captions show they are interactive at rest.** The caption is the only
  route into the semantic panel, and through it into the knowledge graph (§10).
  Its affordance was `cursor: help` plus a hover underline, so the whole bridge
  was invisible to anyone not already sweeping the mouse across it. A dotted
  underline now marks it at rest.
- **Knobs answer the keyboard.** A knob declared `role="slider"` and took
  focus but handled no key, so it could be reached and not moved. The arrows
  move it by a hundredth of its range (Shift by its own step), Page Up and
  Page Down by a tenth, Home to its minimum, and Enter types a value. End is
  left out on purpose: one keypress would put a gain at full scale on someone's
  headphones. The modulation button no longer sits inside the slider, where
  `tabindex="-1"` had made modulation unreachable without a mouse.
- **Examples open without a control that does nothing.** Five of the six
  bundled examples carried an LFO linked to nothing, only because
  `validateDraft` warned when a patch had no control track; a steady tone needs
  none, and the empty Controls lane already invites one. The warning is gone,
  and `examplePatches.test.js` fails on an example that opens with any issue
  or with a control track that drives nothing.
- **Empty lanes stop at their buttons on a phone.** Stacked below 860px, each
  lane kept a 22rem minimum height, so an example with no controls opened on an
  empty Controls box and its tracks below the fold. Empty lanes now take only
  their add buttons and one line.
- **Knobs turn under a finger.** A vertical drag on a knob scrolled the lane
  and cancelled the pointer instead of turning it, so no knob could be dragged
  on a phone or a tablet; measured with a real touch gesture, a 72px drag moved
  the gain from 0.28 to 0.40 before the scroll took over. The dial now claims
  the gesture (`touch-action: none`) and the same drag reaches 0.76; the lane
  still scrolls from anywhere else. Dragging from the dial's centre opens
  modulation instead, as it always did.
- **Touch sizes and touch wording.** On a coarse pointer the toolbar buttons
  are 40px with 11px labels (they were 34px with 9px), the add buttons 34px,
  and a knob's caption, value and modulation button grow to fingertip height
  inside the same 56px column, so every caption still fits it. Form fields are
  16px on a phone, below which iPhone Safari zooms the page into them. The
  opening hint says "Tap ▶ to play" where there is no Space bar, the header's
  summary pill, which truncated to a lone digit, is hidden below 600px, and the
  Examples and Save / Load panels hang from the header and span it on a narrow
  screen: aligned to their buttons, one opened 123px past the screen at 360px.
  The Studio's height uses `dvh` where supported, so a phone's browser bar does
  not push its bottom under the dock.

Open, and not yet decided:

- The header meta (`1c · 1a · 0v · 0h · 0m`) now explains itself on hover, but
  it is still a pill of abbreviations at rest, and it truncates under about
  1000px.
- Unused Visual and Haptic columns still occupy half the viewport on a wide
  screen; only the stacked phone layout collapses them.
- The graph round trip still sits behind `WITH_GRAPH=1`. It was put there when
  the graph route blocked for roughly three and a half minutes in a production
  build before a `#term` selection resolved. Re-measured 2026-10-23 on a
  `/sstim`-mounted build, the whole check including the round trip took 11
  seconds on a laptop, so the reason no longer holds there; a CI runner's time
  is unmeasured, and that is what deciding to run it on every push needs.
- The geometry and reachability claims above **are** now covered by
  `make studio-browser-check` (§11.3). What remains uncovered by any automated
  check is the subjective half: whether the density is *readable*, and whether
  the two open items above are the right calls.

### 11.6 Minor

`rafTick` allocates a `new Map()` per frame for control values. Harmless on the
main thread (this is the rAF loop, **not** the worklet `process()` — `CLAUDE.md`
§3.3 does not apply), but trivially hoistable if that loop is touched during
§11.2.
