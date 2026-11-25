#!/usr/bin/env python3
"""Make the integration's brand icons from the app's own logo.

    python3 scripts/build_brand.py [path/to/llm-deckbuilder checkout]

Home Assistant (2026.3+) and the Marketplace read custom_components/
llm_deckbuilder/brand/. They need PNG (no SVG): a square icon, trimmed to
the artwork, 256 px (icon.png) and 512 px (icon@2x.png), transparent.
This renders the app's static/logo.svg (the card-stack mark in the app's
header) with Inkscape, trims it and pads it to a square. Its outline keeps
it readable on light and dark themes, so there's no dark_ variant.
Needs Inkscape and Pillow. Commit the results.
"""

from __future__ import annotations

import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
APP = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "llm-reviewer"
OUT = ROOT / "custom_components" / "llm_deckbuilder" / "brand"


def main() -> None:
    svg = APP / "static" / "logo.svg"
    if not svg.exists():
        sys.exit(f"no static/logo.svg under {APP}; pass the app's checkout as the argument")
    # Under the home folder: the Inkscape snap can't read /tmp
    with tempfile.TemporaryDirectory(dir=Path.home()) as tmp:
        src, png = Path(tmp) / "logo.svg", Path(tmp) / "logo.png"
        shutil.copy(svg, src)
        subprocess.run(
            ["inkscape", str(src), "--export-type=png", "--export-width=2048",
             "--export-background-opacity=0", f"--export-filename={png}"],
            check=True, capture_output=True,
        )
        im = Image.open(png).convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 2 else 0).getbbox())
    w, h = im.size
    side = max(w, h)
    square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    square.paste(im, ((side - w) // 2, (side - h) // 2))
    OUT.mkdir(parents=True, exist_ok=True)
    for size, name in ((256, "icon.png"), (512, "icon@2x.png")):
        square.resize((size, size), Image.LANCZOS).save(OUT / name, optimize=True)
        print(f"wrote {(OUT / name).relative_to(ROOT)} ({size}x{size})")


if __name__ == "__main__":
    main()
