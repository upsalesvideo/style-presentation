# -*- coding: utf-8 -*-
"""
compress_slides.py — делает лёгкие JPEG-копии слайдов (slide_NN.jpg) из PNG.
Нужно, чтобы PPTX/файл для загрузки в Google Drive был компактным (PNG-слайды тяжёлые).

Запуск:  python compress_slides.py project.json [quality]    # quality по умолчанию 82
Требует: Pillow.
"""
import os
import sys
import json

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

try:
    from PIL import Image
except ImportError:
    sys.exit("Нужен Pillow: pip install Pillow")


def main():
    if len(sys.argv) < 2:
        sys.exit("Использование: python compress_slides.py project.json [quality]")
    quality = int(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[2].isdigit() else 82
    with open(sys.argv[1], "r", encoding="utf-8") as f:
        cfg = json.load(f)
    out_dir = cfg["out_dir"]
    slides = sorted(cfg.get("slides", []), key=lambda s: s["num"])

    n = 0
    for s in slides:
        src = os.path.join(out_dir, "slide_%02d.png" % s["num"])
        if not os.path.exists(src):
            continue
        img = Image.open(src)
        if img.mode != "RGB":
            bg = Image.new("RGB", img.size, (255, 255, 255))
            rgba = img.convert("RGBA")
            bg.paste(rgba, mask=rgba.split()[-1])
            img = bg
        dst = os.path.join(out_dir, "slide_%02d.jpg" % s["num"])
        img.save(dst, "JPEG", quality=quality, optimize=True)
        n += 1
    print("OK: сжато слайдов в JPEG: %d (quality=%d)" % (n, quality))


if __name__ == "__main__":
    main()
