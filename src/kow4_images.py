import os
import sys
import tempfile

import numpy as np
from PIL import Image
from scipy import ndimage as nd

from blackbg import run

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "images", "kow4")


def holes(im):
    a = np.asarray(im).astype(int)
    lab, n = nd.label((a.min(2) > 236) & (a.max(2) - a.min(2) < 12))
    if not n:
        return im
    sz = nd.sum(np.ones(lab.shape), lab, range(1, n + 1))
    big = np.isin(lab, np.where(sz > 60)[0] + 1)
    b = np.array(im)
    b[nd.binary_dilation(big, iterations=2) & (a.min(2) > 150)] = 0
    return Image.fromarray(b)


def black(path, box=None):
    im = Image.open(path)
    if box:
        im = im.crop(box)
    if im.mode == "RGBA" and np.asarray(im)[..., 3].min() < 20:
        bg = Image.new("RGB", im.size, (0, 0, 0))
        bg.paste(im, mask=im.split()[3])
        return bg
    with tempfile.TemporaryDirectory() as t:
        a, b = os.path.join(t, "a.png"), os.path.join(t, "b.png")
        im.convert("RGB").save(a)
        run(a, b)
        return holes(Image.open(b).convert("RGB"))


def save(path, name, box=None, side=640):
    im = black(path, box)
    if box:
        a = np.array(im)
        lab, n = nd.label(nd.binary_dilation(a.max(2) > 26, iterations=2))
        a[lab != 1 + int(np.argmax(nd.sum(np.ones(lab.shape), lab, range(1, n + 1))))] = 0
        im = Image.fromarray(a)
    m = np.asarray(im).max(2) > 26
    m = nd.binary_opening(m, iterations=1)
    y, x = np.where(m.any(1))[0], np.where(m.any(0))[0]
    p = 8
    im = im.crop((max(0, x[0] - p), max(0, y[0] - p), min(im.width, x[-1] + p), min(im.height, y[-1] + p)))
    im.thumbnail((side, side), Image.LANCZOS)
    im.save(os.path.join(OUT, name + ".webp"), quality=82, method=6)


if __name__ == "__main__":
    for line in open(sys.argv[2], encoding="utf-8"):
        q = line.split()
        if q:
            save(os.path.join(sys.argv[1], q[0]), q[1], tuple(map(int, q[2].split(","))) if len(q) > 2 else None)
