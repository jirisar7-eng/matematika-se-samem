#!/usr/bin/env python3
"""Vygeneruje assets/icon.png z ucitele Sama.

Ucitel Sam neni v repu jako binarni soubor; je vlozeny jako base64
data URI v src/komponenty/samUcitel.ts. Tento skript ho dekoduje do
assets/sam-ucitel.webp a z nej pres Pillow vyrobi assets/icon.png
1024x1024 pro Expo/APK (app.json: icon + android.adaptiveIcon).

Spousteni (z korene repa, tak jak to dela CI):
    pip install pillow
    python3 scripts/ikona-ucitele.py
"""

import base64
import hashlib
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE_TS = ROOT / "src" / "komponenty" / "samUcitel.ts"
WEBP_PATH = ROOT / "assets" / "sam-ucitel.webp"
ICON_PATH = ROOT / "assets" / "icon.png"
PREFIX = "data:image/webp;base64,"


def main() -> int:
    text = SOURCE_TS.read_text(encoding="utf-8")
    # Data URI je v samUcitel.ts rozdelene do vice retezcu spojenych pres '+'.
    parts = re.findall(r"'([^']*)'", text)
    data_uri = "".join(parts)
    if not data_uri.startswith(PREFIX):
        print(f"CHYBA: {SOURCE_TS} neobsahuje data URI {PREFIX!r}", file=sys.stderr)
        return 1

    try:
        webp_bytes = base64.b64decode(data_uri[len(PREFIX):], validate=True)
    except Exception as exc:  # neplatne base64 = poskozeny zdroj, ne ticha ikona
        print(f"CHYBA: dekodovani base64 selhalo: {exc}", file=sys.stderr)
        return 1

    WEBP_PATH.parent.mkdir(parents=True, exist_ok=True)
    WEBP_PATH.write_bytes(webp_bytes)

    with Image.open(WEBP_PATH) as image:
        source_size = image.size
        icon = image.convert("RGB").resize((1024, 1024), Image.LANCZOS)
    icon.save(ICON_PATH, format="PNG")

    print(f"zdroj: {SOURCE_TS.relative_to(ROOT)}")
    print(
        f"dekodovano: {WEBP_PATH.relative_to(ROOT)} "
        f"{source_size[0]}x{source_size[1]} {len(webp_bytes)} B "
        f"sha256={hashlib.sha256(webp_bytes).hexdigest()}"
    )
    print(
        f"ikona: {ICON_PATH.relative_to(ROOT)} 1024x1024 "
        f"{ICON_PATH.stat().st_size} B "
        f"sha256={hashlib.sha256(ICON_PATH.read_bytes()).hexdigest()}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
