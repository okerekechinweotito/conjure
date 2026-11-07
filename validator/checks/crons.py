"""CRON-*: scheduled jobs declared in app.json."""

from ..pact import check


def _crons(ctx):
    crons = ctx.get("crons") or []
    return [(i, c) for i, c in enumerate(crons) if isinstance(c, dict)] if isinstance(crons, list) else []


@check("CRON-001")
def one_schedule(ctx):
    for i, c in _crons(ctx):
        n = sum(1 for k in ("every", "cron_expr") if c.get(k) not in (None, ""))
        if n != 1:
            yield "CRON-001", "app.json", f"crons[{i}] '{c.get('name', '')}' must set exactly one of every or cron_expr"


@check("CRON-002")
def enabled_bool(ctx):
    for i, c in _crons(ctx):
        if "enabled" in c and not isinstance(c["enabled"], bool):
            yield "CRON-002", "app.json", f"crons[{i}].enabled must be true or false, not {c['enabled']!r}"


@check("CRON-003")
def name_and_message(ctx):
    for i, c in _crons(ctx):
        for k in ("name", "message"):
            if not isinstance(c.get(k), str) or not c[k].strip():
                yield "CRON-003", "app.json", f"crons[{i}] is missing {k}"
