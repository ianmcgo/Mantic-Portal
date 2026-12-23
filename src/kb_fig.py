import os, re, subprocess
from PIL import Image


def fig(pdf, n, k, tmp, bg=(0, 0, 0)):
    rows = [r.split() for r in subprocess.run(['pdfimages', '-list', '-f', str(n), '-l', str(n), pdf], capture_output=True, text=True).stdout.split('\n')[2:] if r]
    stem = os.path.join(tmp, f'fig{os.path.basename(pdf)}{n}')
    if not any(x.startswith(os.path.basename(stem) + '-') for x in os.listdir(tmp)):
        subprocess.run(['pdfimages', '-png', '-f', str(n), '-l', str(n), pdf, stem], check=True)
    cand = [i for i, r in enumerate(rows) if r[2] == 'image' and r[5] not in ('gray',) and r[3:5] != ['1677', '1107'] and int(r[3]) > 150 and int(r[4]) > 150]
    cand.sort(key=lambda i: -int(rows[i][3]) * int(rows[i][4]))
    i = cand[k - 1]
    im = Image.open(f'{stem}-{i:03d}.png').convert('RGB')
    if i + 1 < len(rows) and rows[i + 1][2] == 'smask':
        m = Image.open(f'{stem}-{i + 1:03d}.png').convert('L').resize(im.size)
        out = Image.new('RGB', im.size, bg)
        out.paste(im, (0, 0), m)
        im = out
        bb = m.point(lambda v: 255 if v > 24 else 0).getbbox()
        if bb:
            im = im.crop(bb)
    return im
