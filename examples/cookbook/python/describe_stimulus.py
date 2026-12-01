"""Describe a stimulus so someone else can reproduce it, and let the
description tell you which SSTIM profile it needs.

    pip install sstim
    python describe_stimulus.py          # writes alpha-av.ttl

One 10 Hz signal, rendered as sound and as light. Both channels name the same
signal, which is the assertion that they deliver the same thing: a consumer no
longer has to compare two numbers and guess.
"""

import sstim

# Mint your records under a namespace you control, never under w3id.org/sstim.
BASE = "https://example.org/stimuli/alpha-av/"


def alpha_audiovisual(*, levels: bool = False) -> sstim.Stimulus:
    stimulus = sstim.Stimulus(BASE, label="Ten minutes of 10 Hz stimulation through sound and light")
    alpha = stimulus.signal(hz=10)
    # The 200 Hz is the tone being modulated, not the rate: the rate is the
    # signal's, which is why the signal is its own node.
    stimulus.channel("Audio channel, headphones", signal=alpha, seconds=600, carrier_hz=200,
                     spl_db=60 if levels else None)
    stimulus.channel("Visual channel, screen", signal=alpha, seconds=600,
                     luminance=100 if levels else None)
    return stimulus


def main(path: str = "alpha-av.ttl", **resolve):
    """`resolve` goes to validation: the tests pass `manifest=` to stay offline."""
    plain = alpha_audiovisual()
    print("rates, durations and a carrier need", plain.profile)
    print("adding sound pressure and luminance needs", alpha_audiovisual(levels=True).profile)

    # write() validates first, against that profile, and writes nothing if it fails.
    report = plain.write(path, **resolve)
    print(report)
    return report


if __name__ == "__main__":
    main()
