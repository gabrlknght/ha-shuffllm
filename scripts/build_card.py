#!/usr/bin/env python3
"""Build the dashboard card from the LLM Deckbuilder app's own files.

    python3 scripts/build_card.py [path/to/llm-deckbuilder checkout]

The card draws with the app's static/share-draw.js and makers.js, so it
shows exactly what the app's Share dialog does. This copies those, the
fonts, logos and the translations they use into
custom_components/llm_deckbuilder/frontend/, and bundles the card. Run it
after changing card/card.js or updating the app, and commit the result:
the Marketplace installs the repo as it is, with no build step.
"""

from __future__ import annotations

import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "llm-reviewer"
STATIC = APP / "static"
OUT = ROOT / "custom_components" / "llm_deckbuilder" / "frontend"
LANGS = ["en", "es", "fr", "de", "pt-BR", "ja", "zh-CN"]
KEY_PREFIXES = ("cat.", "lb.")  # keys the drawing builds at run time


def main() -> None:
    if not (STATIC / "share-draw.js").exists():
        sys.exit(f"no static/share-draw.js under {APP}; pass the app's checkout as the argument")
    draw = (STATIC / "share-draw.js").read_text()
    makers = (STATIC / "makers.js").read_text()
    card = (ROOT / "card" / "card.js").read_text()

    # Only the translations the drawing uses
    en = json.loads((STATIC / "i18n" / "en.json").read_text())
    literals = set(re.findall(r"'([a-zA-Z]+\.[a-zA-Z.]+)'", draw + card))  # the card's tab labels too
    keys = sorted(k for k in en if k in literals or k.startswith(KEY_PREFIXES))
    strings = {}
    for lang in LANGS:
        d = json.loads((STATIC / "i18n" / f"{lang}.json").read_text())
        strings[lang] = {k: d[k] for k in keys if k in d}

    app_version = "unknown"
    try:
        import subprocess

        app_version = subprocess.run(
            ["git", "-C", str(APP), "describe", "--tags", "--always", "--dirty"],
            capture_output=True, text=True, check=True,
        ).stdout.strip()
    except Exception:  # noqa: BLE001
        pass

    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "assets").mkdir(parents=True)
    for sub in ("makers", "badges", "fonts"):
        shutil.copytree(STATIC / sub, OUT / "assets" / sub)
    (OUT / "assets" / "fonts" / "fonts.css").unlink(missing_ok=True)  # the card loads fonts itself
    shutil.copy(STATIC / "logo.svg", OUT / "assets" / "logo.svg")

    bundle = "\n".join([
        "// LLM Deckbuilder card for Home Assistant. Built by scripts/build_card.py",
        f"// from card/card.js and LLM Deckbuilder {app_version} (static/makers.js,",
        "// static/share-draw.js, static/i18n). GPL-3.0. Don't edit: rebuild.",
        "(function () {",
        "const NS = {};",
        "(function (window) {",
        makers,
        "})(NS);",
        "(function (window) {",
        draw,
        "})(NS);",
        f"const STRINGS = {json.dumps(strings, ensure_ascii=False, separators=(',', ':'))};",
        card,
        "})();",
        "",
    ])
    (OUT / "llm-deckbuilder-card.js").write_text(bundle)
    size = (OUT / "llm-deckbuilder-card.js").stat().st_size
    print(f"built {OUT.relative_to(ROOT)}/llm-deckbuilder-card.js ({size // 1024} KB, {len(keys)} strings × {len(LANGS)} languages) from {app_version}")


if __name__ == "__main__":
    main()
