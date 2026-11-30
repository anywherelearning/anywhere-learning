# Rebuilds the checklist preview (public/ideas/<slug>.jpg, 600x776) and share card
# (public/ideas/og/<slug>.png, 1200x630) from the rendered colour PDF page 1.
# usage: python3 scripts/idea-list-images.py   (after rendering notes/idea-lists/<slug>-color.pdf)
import json, glob, os, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont, ImageFilter

F = 'scripts/pinterest/fonts/'
cream, green, forest, gold, grey = (250, 249, 246), (107, 142, 107), (61, 92, 59), (212, 163, 115), (120, 117, 110)
wordmark = Image.open('public/ideas/og/nature-walk-ideas.png').convert('RGB').crop((55, 55, 305, 100))

def font(name, size):
    return ImageFont.truetype(F + name, size)

def wrap(draw, text, fnt, width):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=fnt) <= width: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]

for jf in sorted(glob.glob('guides/free/lists/*.json')):
    g = json.load(open(jf)); slug = g['slug']
    pdf = f'notes/idea-lists/{slug}-color.pdf'
    with tempfile.TemporaryDirectory() as td:
        subprocess.run(['pdftoppm', '-png', '-r', '150', '-f', '1', '-l', '1', pdf, f'{td}/p'], check=True)
        page = Image.open(glob.glob(f'{td}/p*.png')[0]).convert('RGB')
    page.resize((600, 776), Image.LANCZOS).save(f'public/ideas/{slug}.jpg', quality=85, optimize=True)

    og = Image.new('RGB', (1200, 630), cream)
    d = ImageDraw.Draw(og)
    d.rectangle((760, 0, 1200, 630), fill=green)
    og.paste(wordmark, (55, 55))
    d.text((62, 150), 'FREE PRINTABLE CHECKLIST', font=font('DMSans.ttf', 22), fill=gold)
    title = g['title'].split(':')[0] if len(g['title']) > 34 else g['title']
    size = 72
    while True:
        tf = font('DancingScript.ttf', size); lines = wrap(d, title, tf, 640)
        if len(lines) <= 3 or size <= 48: break
        size -= 4
    y = 215 + (3 - len(lines)) * size * 0.35
    for ln in lines:
        d.text((60, y), ln, font=tf, fill=forest); y += size * 1.12
    d.text((62, 556), f"{g['count']} ideas", font=font('DMSans.ttf', 24), fill=green)
    w = d.textlength(f"{g['count']} ideas", font=font('DMSans.ttf', 24))
    d.text((62 + w + 10, 556), '·  anywherelearning.co/ideas', font=font('DMSans.ttf', 24), fill=grey)
    thumb = page.resize((360, 466), Image.LANCZOS)
    shadow = Image.new('L', (400, 506), 0); ImageDraw.Draw(shadow).rectangle((20, 24, 380, 490), fill=110)
    shadow = shadow.filter(ImageFilter.GaussianBlur(10))
    og.paste((40, 55, 40), (780, 62), shadow)
    og.paste(thumb, (800, 82))
    og.save(f'public/ideas/og/{slug}.png', optimize=True)
    print(slug, len(lines), 'lines', size)
