#!/usr/bin/env python3
"""Copy authentic Arcaea 7.3.1c fonts, song jackets, and partner icons into demos/assets/."""

from __future__ import annotations

import shutil
import sys
from pathlib import Path

SRC_ASSETS = Path(r"E:\我的文件\arcaea_7.3.1c\assets")
SROOT = Path(__file__).resolve().parent.parent
FONTS_DST = SROOT / "demos" / "assets" / "fonts"
MEDIA_DST = SROOT / "demos" / "assets" / "game-media"

FONTS = [
    "Exo-Light.ttf",
    "Exo-Regular.ttf",
    "Exo-Medium.ttf",
    "Exo-SemiBold.ttf",
    "GeosansLight.ttf",
    "GeosansLight-Oblique.ttf",
    "L2-Light.ttf",
    "L2-Regular.ttf",
    "L2-Semibold.ttf",
    "NotoSansCJKsc-Regular.otf",
    "NotoSansCJKsc-Bold.otf",
]

GAME_MEDIA = {
    "jacket_tempestissimo.jpg": SRC_ASSETS / "songs" / "dl_tempestissimo" / "1080_base.jpg",
    "jacket_fractureray.jpg": SRC_ASSETS / "songs" / "dl_fractureray" / "1080_base.jpg",
    "jacket_grievouslady.jpg": SRC_ASSETS / "songs" / "dl_grievouslady" / "1080_base.jpg",
    "jacket_testify.jpg": SRC_ASSETS / "songs" / "dl_testify" / "1080_base.jpg",
    "jacket_pragmatism.jpg": SRC_ASSETS / "songs" / "dl_pragmatism" / "1080_base.jpg",
    "jacket_sayonarahatsukoi.jpg": SRC_ASSETS / "songs" / "sayonarahatsukoi" / "1080_base.jpg",
    "char_hikari.png": SRC_ASSETS / "char" / "0u_icon.png",
    "char_tairitsu.png": SRC_ASSETS / "char" / "1u_icon.png",
}


def main() -> int:
    FONTS_DST.mkdir(parents=True, exist_ok=True)
    MEDIA_DST.mkdir(parents=True, exist_ok=True)

    copied = 0
    for fn in FONTS:
        src = SRC_ASSETS / "Fonts" / fn
        if not src.is_file():
            raise FileNotFoundError(f"Missing APK font: {src}")
        shutil.copy2(src, FONTS_DST / fn)
        copied += 1

    for dst_name, src in GAME_MEDIA.items():
        if not src.is_file():
            raise FileNotFoundError(f"Missing APK media: {src}")
        shutil.copy2(src, MEDIA_DST / dst_name)
        copied += 1

    print(f"Synced {len(FONTS)} fonts and {len(GAME_MEDIA)} game media files ({copied} total).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
