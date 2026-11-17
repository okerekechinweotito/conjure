"""Run every registered check and produce sorted findings."""

from . import checks  # noqa: F401  (imports register the checks)
from .context import AppContext
from .pact import REGISTRY, load_rules


def validate(app_dir, only=None, rules_file=None):
    """Return a list of finding dicts sorted by rule id, then path, then message."""
    rules = load_rules(rules_file)
    ctx = AppContext(app_dir)
    findings = []
    if ctx.manifest is None:
        findings.append({"rule": "MAN-001", "severity": "error", "path": "app.json", "message": ctx.manifest_error})
    else:
        seen = set()
        for rid in sorted(REGISTRY):
            fn = REGISTRY[rid]
            if fn in seen:
                continue
            seen.add(fn)
            try:
                for rule_id, path, message in fn(ctx):
                    rule = rules.get(rule_id)
                    if rule is None:
                        raise KeyError(f"check {fn.__name__} emitted unknown rule {rule_id}")
                    findings.append({"rule": rule_id, "severity": rule["severity"], "path": str(path),
                                     "message": str(message)})
            except KeyError:
                raise  # a bug in the validator itself, not in the app
            except Exception as exc:  # a field of the wrong type, odd file, ...: a finding, never a crash
                findings.append({"rule": rid, "severity": rules.get(rid, {}).get("severity", "error"),
                                 "path": "app.json",
                                 "message": f"could not check this rule; a field likely has the wrong type "
                                            f"({type(exc).__name__}: {exc})"[:300]})
    if only:
        findings = [f for f in findings if f["rule"] in only]
    unique = {(f["rule"], f["path"], f["message"]): f for f in findings}
    return [unique[k] for k in sorted(unique)]


def has_errors(findings):
    return any(f["severity"] == "error" for f in findings)
