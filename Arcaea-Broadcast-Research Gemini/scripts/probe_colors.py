import os
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(r"E:\我的文件\arcaea_7.3.1c\assets")

TARGETS = [
    "img/1080/song_cell_corner_0.png",
    "img/1080/song_cell_corner_1.png",
    "img/1080/song_cell_corner_2.png",
    "img/1080/song_cell_corner_3.png",
    "img/1080/song_cell_corner_4.png",
    "img/1080/song_cell_corner_light.png",
    "img/1080/song_cell_corner_dark.png",
    "img/1080/song_cell_corner_colorless.png",
    "layouts/1080/songselect/difficulty_selector_0.png",
    "layouts/1080/songselect/difficulty_selector_1.png",
    "layouts/1080/songselect/difficulty_selector_2.png",
    "layouts/1080/songselect/difficulty_selector_3.png",
    "layouts/1080/results/pure-count.png",
    "layouts/1080/results/far-count.png",
    "layouts/1080/results/lost-count.png",
    "layouts/1080/results/res_scoresection.png",
    "layouts/1080/results/res_scoresection_high.png",
    "img/clear_pure.png",
    "img/clear_full.png",
    "img/clear_normal.png",
    "img/clear_fail.png",
    "layouts/multiplayer/ingame/position-1.png",
    "layouts/multiplayer/ingame/position-2.png",
    "layouts/multiplayer/ingame/position-3.png",
    "layouts/multiplayer/ingame/position-4.png",
    "layouts/1080/topbar/top_button.png",
    "layouts/1080/topbar/top_button_max.png",
    "layouts/1080/topbar/top_button_settings.png",
    "img/1080/bg_select_light.jpg",
    "img/1080/bg_select_dark.jpg",
    "img/bg_colorless.jpg",
    "img/bg_byd_light.jpg",
    "img/bg_byd_dark.jpg",
]

for rel in TARGETS:
    p = ROOT / rel
    if not p.exists():
        print("MISSING:", rel)
        continue
    im = Image.open(p).convert("RGBA")
    arr = np.asarray(im)
    h, w = arr.shape[:2]
    mask = arr[:, :, 3] > 180
    if not np.any(mask):
        mask = arr[:, :, 3] > 30
    rgb = arr[mask][:, :3]
    med = np.median(rgb, axis=0).astype(int)
    # center pixel or bright saturated pixel
    sat = rgb.max(axis=1).astype(int) - rgb.min(axis=1).astype(int)
    top_sat = rgb[sat >= np.percentile(sat, 85)]
    sat_med = np.median(top_sat, axis=0).astype(int) if len(top_sat) else med
    cx, cy = w // 2, h // 2
    cpix = arr[cy, cx]
    print(f"{rel:48s} | {w}x{h} | med=#{med[0]:02X}{med[1]:02X}{med[2]:02X} | sat=#{sat_med[0]:02X}{sat_med[1]:02X}{sat_med[2]:02X} | center={tuple(int(x) for x in cpix)}")
