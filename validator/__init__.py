"""The Inquisitor: checks a Crew app directory against the Pact.

Standard library only; runs on Python 3.9. No network, no gateway, no subprocesses.
"""

from .core import validate  # noqa: F401
