# Rebuilds the judge's contact sheet from screenshots/: the cover fitted inside 768x480 on top and
# the others in a row beneath. Usage: python3 -I tools/sheet.py <screenshots dir> <out.jpg>
import sys, os
from PIL import Image
d, out = sys.argv[1], sys.argv[2]
names = sorted(n for n in os.listdir(d) if not n.startswith('.'))
imgs = [Image.open(os.path.join(d, n)).convert('RGB') for n in names]
cover = imgs[0].copy(); cover.thumbnail((768, 480))
rest = []
for im in imgs[1:]:
    c = im.copy(); c.thumbnail((250, 160)); rest.append(c)
gap = 10
w = max(768, sum(c.width for c in rest) + gap * (len(rest) - 1))
h = cover.height + gap + (max(c.height for c in rest) if rest else 0)
sheet = Image.new('RGB', (w, h), (24, 24, 24))
sheet.paste(cover, ((w - cover.width) // 2, 0))
x = (w - (sum(c.width for c in rest) + gap * (len(rest) - 1))) // 2
for c in rest:
    sheet.paste(c, (x, cover.height + gap)); x += c.width + gap
sheet.save(out, quality=88)
print(out, sheet.size)
