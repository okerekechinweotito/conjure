"""Copy the templates a plan needs into a generated app (standard library only).

Rendering uses ``string.Template.safe_substitute``: ``$name`` style variables are
filled, and JavaScript ``${expr}`` text the variables do not name is left alone.
"""

import json
import string
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TEMPLATES = ROOT / "templates"
UI_INGREDIENTS = {"ui-page", "panel-tab", "session-control"}


def load_manifest(templates_dir=None):
    return json.loads((Path(templates_dir or TEMPLATES) / "manifest.json").read_text())["files"]


def initials(display_name):
    words = [w for w in display_name.replace("-", " ").split() if w[:1].isalnum()]
    return "".join(w[0].upper() for w in words[:2]) or "A"


def default_vars(name, display_name, description, source_path, **extra):
    v = {
        "name": name,
        "display_name": display_name,
        "description": description,
        "initials": initials(display_name),
        "tagline": description[:60],
        "what_it_does": description,
        "how_to_use": f"Open {display_name} from the Crew dashboard sidebar.",
        "permissions": "This app declares no gateway permissions.",
        "source_path": source_path,
    }
    v.update(extra)
    return v


def selected(entry, ingredients, runtime):
    wanted = set(entry["ingredients"])
    if "*" not in wanted and not (wanted & set(ingredients)):
        return False
    return entry.get("runtime") in (None, runtime)


def assemble(dest, ingredients, variables, runtime="python", templates_dir=None, overwrite=False):
    """Copy every template selected by ``ingredients`` into ``dest``. Returns written paths."""
    templates_dir = Path(templates_dir or TEMPLATES)
    dest = Path(dest)
    written = []
    for entry in load_manifest(templates_dir):
        if not selected(entry, ingredients, runtime):
            continue
        target = dest / entry["dest"]
        if target.exists() and not overwrite:
            continue
        text = (templates_dir / entry["src"]).read_text()
        if entry.get("render"):
            text = string.Template(text).safe_substitute(variables)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text)
        written.append(entry["dest"])
    return written
