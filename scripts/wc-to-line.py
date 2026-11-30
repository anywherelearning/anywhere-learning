# Watercolour clipart -> colouring-page line art for black-and-white prints.
# usage: python3 scripts/wc-to-line.py guides/clipart/wc/home-*.jpg  (writes guides/clipart/wc-line/<same name>)
import sys, os
from PIL import Image, ImageFilter, ImageOps, ImageChops

def line_art(src):
    g = ImageOps.grayscale(Image.open(src).convert('RGB'))
    inv = ImageOps.invert(g).filter(ImageFilter.GaussianBlur(5))
    # colour dodge: g / (255 - blur(inv)) -> pencil sketch, flat areas go white
    a, b = g.load(), inv.load(); W, H = g.size
    out = Image.new('L', g.size); o = out.load()
    for y in range(H):
        for x in range(W):
            d = 255 - b[x, y]
            o[x, y] = 255 if d == 0 else min(255, a[x, y] * 255 // d)
    # darken the strokes and clean the paper
    out = out.point(lambda v: 255 if v > 236 else max(0, int((v - 120) * 255 / 116)))
    return out.filter(ImageFilter.SMOOTH)

for src in sys.argv[1:]:
    dst = src.replace('/wc/', '/wc-line/')
    line_art(src).convert('RGB').save(dst, quality=90)
    print('wrote', dst)
