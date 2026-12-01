"""A 40 Hz audiovisual stimulus in the Full profile: for every channel, what is
perceived, what carries it, where it meets the body, and how the signal is
rendered onto which parameter.

    pip install sstim
    python gamma_40_full.py

It describes the stimulus and nothing else. Whether 40 Hz stimulation does
anything is a separate claim with its own evidence, which SSTIM records apart.
A 40 Hz flicker is also far above the 3 Hz general-safe ceiling of WCAG 2.3.1:
describing it is what a description standard is for, and delivering it is a
different decision (docs/technical/PHOTOSENSITIVITY_SAFETY.md).
"""

import sstim

BASE = "https://example.org/stimuli/gamma-40/"


def gamma_40() -> sstim.Stimulus:
    stimulus = sstim.Stimulus(BASE, label="One hour of 40 Hz stimulation through sound and light")
    gamma = stimulus.signal(hz=40, shape="square")
    stimulus.channel(
        "Tone, speakers", signal=gamma, seconds=3600, carrier_hz=1000, spl_db=60,
        modality="auditory", medium="air-conducted-sound", placement="ears",
        parameter="amplitude", mechanism="amplitude-modulation",
    )
    stimulus.channel(
        "Light, LED panel", signal=gamma, seconds=3600, luminance=50,
        modality="visual", medium="visual-light", placement="eyes",
        parameter="luminance", mechanism="direct-presentation",
    )
    return stimulus


def main(**resolve):
    stimulus = gamma_40()
    print(stimulus.to_turtle())
    report = stimulus.validate(**resolve)
    print(report)
    return report


if __name__ == "__main__":
    main()
