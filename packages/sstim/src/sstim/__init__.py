"""SSTIM: validate sensory-stimulation descriptions against a published profile.

    import sstim
    report = sstim.validate("my-stimulus.ttl", profile="core")
    print(report)

With no version, the newest frozen release is resolved from the stable IRI, so
what you validated against is a thing you can name and re-fetch later. Pass
`version=` to pin explicitly.

To find a term, `sstim.search("40 Hz")` and `sstim.explain("gamma-40")`. To
describe a stimulus so someone else can reproduce it, `sstim.Stimulus`; to
write a session record from a tool you already run, `sstim.Session`.

SSTIM itself is at https://w3id.org/sstim. This package is a client for it, not
the standard: the ontology, its shapes and its profiles are published
independently and this code only reads them.
"""

from ._resolve import (
    Closure,
    Module,
    SstimError,
    STABLE_IRI,
    TERM_NAMESPACE,
    cache_dir,
    latest_release,
    resolve_profile,
)
from ._about import about as _about
from ._session import Session, Signal
from ._stimulus import Stimulus
from ._terms import Match, Term, explain, search
from ._validate import Report, validate

__all__ = [
    "Closure",
    "Match",
    "Module",
    "Report",
    "Session",
    "Signal",
    "SstimError",
    "STABLE_IRI",
    "Stimulus",
    "TERM_NAMESPACE",
    "Term",
    "about",
    "cache_dir",
    "explain",
    "latest_release",
    "resolve_profile",
    "search",
    "validate",
]

__version__ = "0.3.0"


def about() -> str:
    """Who is behind SSTIM and this client, and how to cite it."""
    return _about(__version__)
