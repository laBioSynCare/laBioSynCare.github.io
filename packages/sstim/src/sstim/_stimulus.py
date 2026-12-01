"""Describe a stimulus so someone else can reproduce it.

    stimulus = sstim.Stimulus(
        "https://example.org/stimuli/alpha-av/",
        label="Ten minutes of 10 Hz stimulation through sound and light",
    )
    alpha = stimulus.signal(hz=10)
    stimulus.channel("Audio channel, headphones", signal=alpha, seconds=600, carrier_hz=200)
    stimulus.channel("Visual channel, screen", signal=alpha, seconds=600)
    stimulus.profile                  # "core": the smallest profile that holds it
    stimulus.write("alpha-av.ttl")    # validates against that profile first

`sstim.Session` records what happened in one run, against a clock. This says
what the stimulus is, with no clock and no run: what a methods section, an
app's catalogue or a dataset's sidecar needs.

The output grows with what you state, and so does the profile it needs:

- Core: the signal's rate (`hz`, or `hz_min` and `hz_max`), and each channel's
  duration and carrier.
- Core Plus: a channel's sound pressure level (`spl_db`) or luminance
  (`luminance`, in cd/m2).
- Full: a signal's shape, and a channel's modality, medium, placement,
  parameter and mechanism. Full states those five together, on every channel,
  and a shape on every signal, as `Session` does.

Like `Session`, it refuses at the call that breaks the model, and it describes
the stimulus only: no intended effect, no participant. The vocabulary is the
`skos:notation` strings SSTIM publishes, the same tables `Session` uses.
"""

from __future__ import annotations

from pathlib import Path

from rdflib import Graph, Literal, URIRef
from rdflib.namespace import DCTERMS, RDF, RDFS

from ._resolve import SstimError, TERM_NAMESPACE
from ._session import (
    OPTICAL_RADIATION,
    PERCEPTUAL_MECHANISMS,
    REGIMES,
    SSTIM,
    SSTIM_EX,
    SSTIM_V,
    Signal,
    _controlled,
    _decimal,
    _label,
    _number,
    _several,
)

# The five facts the Full profile states about a channel, in the order a
# refusal names them.
FULL_FACTS = ("modality", "medium", "placement", "parameter", "mechanism")


def _check_base(base) -> str:
    if not isinstance(base, str) or not base.startswith(("http://", "https://")):
        raise SstimError(f"base must be an http(s) IRI in your own namespace, got {base!r}")
    if base.startswith(TERM_NAMESPACE):
        raise SstimError(
            f"base {base!r} is under {TERM_NAMESPACE}, which only SSTIM mints in. "
            "Use your own namespace for your records."
        )
    if not base.endswith(("/", "#")):
        raise SstimError(f"base must end with '/' or '#' so records can be minted under it, got {base!r}")
    return base


class Stimulus:
    """A stimulus specification: what reaches the subject, engine-independent.

    `base` is your namespace for this one description; its nodes are minted
    under it. `regime` is "determinate" unless the stimulus is stochastic or
    adaptive. `description` is optional free text about the stimulus itself;
    keep claims about effects out of it, since those are separate claims with
    their own evidence.
    """

    def __init__(
        self,
        base: str,
        *,
        label: str,
        regime: str = "determinate",
        description: str | None = None,
    ) -> None:
        self._base = _check_base(base)
        if not isinstance(label, str) or not label.strip():
            raise SstimError("label must be a non-empty string")
        if regime not in REGIMES:
            raise SstimError(f"regime {regime!r} is not one of: {', '.join(REGIMES)}")
        if description is not None and (not isinstance(description, str) or not description.strip()):
            raise SstimError("description, when given, must be a non-empty string")
        self._label = label
        self._regime = regime
        self._description = description
        self._signals: list[Signal] = []
        self._channels: list[dict] = []

    def signal(
        self,
        *,
        hz: float | None = None,
        hz_min: float | None = None,
        hz_max: float | None = None,
        shape: str | None = None,
        label: str | None = None,
    ) -> Signal:
        """Declare a signal: a point rate with `hz`, or a range with both bounds.

        The signal is modality-free: it is what every channel that renders it
        carries, so one signal rendered as sound and as light says the two
        deliver the same thing. `shape` ("sine", "square", ...) is Full.
        """
        if shape is not None:
            _controlled("shape", shape, "shape")
            if shape == "sampled":
                raise SstimError(
                    "a sampled signal must name the material it was sampled from, "
                    "which this builder cannot yet record"
                )
        if hz is not None:
            if hz_min is not None or hz_max is not None:
                raise SstimError("pass hz for a point signal, or hz_min and hz_max for a range, not both")
            low = high = _number(hz, "hz")
        elif hz_min is not None and hz_max is not None:
            low, high = _number(hz_min, "hz_min"), _number(hz_max, "hz_max")
        else:
            raise SstimError("a signal needs its frequency: hz, or hz_min and hz_max")
        if low < 0 or low > high:
            raise SstimError(f"frequency extent must satisfy 0 <= hz_min <= hz_max, got {low} and {high}")
        if label is not None and (not isinstance(label, str) or not label.strip()):
            raise SstimError("a signal label, when given, must be a non-empty string")
        rate = f"{_label(low)} Hz" if low == high else f"{_label(low)} to {_label(high)} Hz"
        signal = Signal(len(self._signals) + 1, low, high, shape,
                        label or (f"{rate} {shape}" if shape else f"{rate} signal"))
        self._signals.append(signal)
        return signal

    def channel(
        self,
        label: str,
        *,
        signal: Signal,
        seconds: float | None = None,
        carrier_hz: float | None = None,
        spl_db: float | None = None,
        luminance: float | None = None,
        modality: str | None = None,
        medium: str | list[str] | None = None,
        placement: str | list[str] | None = None,
        parameter: str | None = None,
        mechanism: str | None = None,
    ) -> None:
        """Declare a channel that renders `signal` to the subject.

        `seconds` is how long the channel presents it, and `carrier_hz` the tone
        or wave it is rendered onto, if any: 10 Hz amplitude modulation of a
        200 Hz tone is `hz=10` on the signal and `carrier_hz=200` here.
        """
        if not isinstance(label, str) or not label.strip():
            raise SstimError("a channel needs a non-empty label")
        # Identity, not equality: a signal from another stimulus with the same
        # fields would compare equal and point at a node this one lacks.
        if not any(signal is own for own in self._signals):
            raise SstimError("signal must be one returned by this stimulus's signal()")
        duration = None
        if seconds is not None:
            duration = _number(seconds, "seconds")
            if duration <= 0:
                raise SstimError("seconds is how long the channel presents the signal, so it must be positive")

        facts = {"modality": modality, "medium": medium, "placement": placement,
                 "parameter": parameter, "mechanism": mechanism}
        stated = [name for name in FULL_FACTS if facts[name] is not None]
        full = None
        if stated:
            missing = [name for name in FULL_FACTS if facts[name] is None]
            if missing:
                raise SstimError(
                    "the Full profile describes a channel by all five facts: modality, medium, "
                    f"placement, parameter and mechanism; this channel lacks {', '.join(missing)}"
                )
            _controlled("perceived", modality, "modality")
            _controlled("parameter", parameter, "parameter")
            _controlled("mechanism", mechanism, "mechanism")
            full = {
                "modality": modality,
                "media": _several("medium", medium, "medium"),
                "placements": _several("placement", placement, "placement"),
                "parameter": parameter,
                "mechanism": mechanism,
            }

        carrier = None
        if carrier_hz is not None:
            if mechanism == "direct-presentation":
                raise SstimError(
                    "a directly presented rendering has no carrier: the signal "
                    "reaches the subject as itself"
                )
            carrier = _number(carrier_hz, "carrier_hz")
            if carrier <= 0:
                raise SstimError("carrier_hz must be positive")
        spl = None if spl_db is None else _number(spl_db, "spl_db")
        level = None
        if luminance is not None:
            level = _number(luminance, "luminance")
            if level < 0:
                raise SstimError("luminance is in cd/m2 and cannot be negative")

        self._channels.append({
            "label": label, "signal": signal, "seconds": duration, "carrier": carrier,
            "spl": spl, "luminance": level, "full": full,
        })

    # ── what it needs ───────────────────────────────────────────────────────

    @property
    def profile(self) -> str:
        """The smallest SSTIM profile that holds every term this description uses."""
        if any(s.shape for s in self._signals) or any(c["full"] for c in self._channels):
            return "full"
        if any(c["spl"] is not None or c["luminance"] is not None for c in self._channels):
            return "core-plus"
        return "core"

    # ── output ──────────────────────────────────────────────────────────────

    def graph(self) -> Graph:
        """The description as an rdflib Graph. Structurally checked, not SHACL-validated."""
        if not self._channels:
            raise SstimError(
                "describe at least one channel: a stimulus that reaches nobody describes nothing"
            )
        if self.profile == "full":
            # Full is all or nothing, as Session writes it: a shape here and a
            # modality there would be a description no profile accepts.
            unshaped = [s.label for s in self._signals if not s.shape]
            partial = [c["label"] for c in self._channels if not c["full"]]
            if unshaped or partial:
                reasons = []
                if unshaped:
                    reasons.append(f"signals without a shape: {', '.join(unshaped)}")
                if partial:
                    reasons.append(f"channels without the five Full facts: {', '.join(partial)}")
                raise SstimError(
                    "this description uses Full terms, and Full states them throughout; "
                    + "; ".join(reasons)
                )

        g = Graph()
        for prefix, namespace in (
            ("", self._base), ("sstim", SSTIM), ("sstim-v", SSTIM_V),
            ("sstim-ex", SSTIM_EX), ("dct", DCTERMS),
        ):
            g.bind(prefix, namespace)

        def node(name: str) -> URIRef:
            return URIRef(self._base + name)

        stimulus = node("stimulus")
        g.add((stimulus, RDF.type, SSTIM.StimulusSpecification))
        g.add((stimulus, RDFS.label, Literal(self._label)))
        if self._description:
            g.add((stimulus, DCTERMS.description, Literal(self._description)))
        g.add((stimulus, SSTIM.stimulusRegime, Literal(self._regime)))

        for signal in self._signals:
            sig = node(f"signal-{signal.index}")
            g.add((stimulus, SSTIM.hasSignal, sig))
            g.add((sig, RDF.type, SSTIM.StimulationSignal))
            g.add((sig, RDFS.label, Literal(signal.label)))
            if signal.shape:
                g.add((sig, SSTIM.hasSignalShape, _controlled("shape", signal.shape, "shape")))
            g.add((sig, SSTIM.hzMin, _decimal(signal.hz_min)))
            g.add((sig, SSTIM.hzMax, _decimal(signal.hz_max)))

        for index, channel in enumerate(self._channels, start=1):
            chan, rendering = node(f"channel-{index}"), node(f"rendering-{index}")
            signal, full = channel["signal"], channel["full"]
            g.add((stimulus, SSTIM.hasStimulusChannel, chan))
            g.add((chan, RDF.type, SSTIM_EX.StimulusChannel))
            g.add((chan, RDFS.label, Literal(channel["label"])))
            if channel["seconds"] is not None:
                g.add((chan, SSTIM.channelDurationSeconds, _decimal(channel["seconds"])))
            if channel["spl"] is not None:
                g.add((chan, SSTIM.soundPressureLevelDb, _decimal(channel["spl"])))
            if channel["luminance"] is not None:
                g.add((chan, SSTIM.luminanceCdM2, _decimal(channel["luminance"])))
            if full:
                g.add((chan, SSTIM_EX.perceivedModality, _controlled("perceived", full["modality"], "modality")))
                for medium in full["media"]:
                    g.add((chan, SSTIM_EX.deliveryMedium, _controlled("medium", medium, "medium")))
                for placement in full["placements"]:
                    g.add((chan, SSTIM_EX.hasBodyPlacement, _controlled("placement", placement, "placement")))
                if OPTICAL_RADIATION.intersection(full["media"]):
                    g.add((chan, SSTIM_EX.hasComfortBoundary, SSTIM_EX.boundaryOpticalRadiation))
            g.add((chan, SSTIM.hasSignalRendering, rendering))

            g.add((rendering, RDF.type, SSTIM.SignalRendering))
            if full:
                text = f"{channel['label']}: {full['mechanism']} onto {full['parameter']}"
            else:
                text = f"{channel['label']}: {signal.label}"
                if channel["carrier"] is not None:
                    text += f" on a {_label(channel['carrier'])} Hz carrier"
            g.add((rendering, RDFS.label, Literal(text)))
            g.add((rendering, SSTIM.rendersSignal, node(f"signal-{signal.index}")))
            if full:
                g.add((rendering, SSTIM.rendersOntoParameter, _controlled("parameter", full["parameter"], "parameter")))
                g.add((rendering, SSTIM.hasRenderingMechanism, _controlled("mechanism", full["mechanism"], "mechanism")))
                g.add((rendering, SSTIM.hasRenderingPresence, SSTIM_V[
                    "presencePerceptual" if full["mechanism"] in PERCEPTUAL_MECHANISMS else "presencePhysical"
                ]))
            if channel["carrier"] is not None:
                g.add((rendering, SSTIM.renderingCarrierHz, _decimal(channel["carrier"])))
        return g

    def to_turtle(self) -> str:
        """The description as Turtle. Structurally checked, not SHACL-validated:
        use `write`, or `validate` yourself, before publishing it."""
        return self.graph().serialize(format="turtle")

    def validate(self, *, profile: str | None = None, **resolve):
        """Validate against `profile`, by default the smallest one that holds
        this description; `resolve` is passed on to `sstim.validate`."""
        from ._validate import validate

        return validate(self.graph(), profile=profile or self.profile, **resolve)

    def write(self, path: str | Path, *, profile: str | None = None, **resolve):
        """Validate, then write Turtle to `path`. Writes nothing if it fails."""
        report = self.validate(profile=profile, **resolve)
        if not report.ok:
            raise SstimError(f"not written: the description does not validate\n{report}")
        Path(path).write_text(self.to_turtle(), encoding="utf-8")
        return report
