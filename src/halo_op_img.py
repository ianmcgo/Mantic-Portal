import io, os, subprocess, sys, tempfile, glob
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
MAPS = os.path.join(HERE, "maps")
ART = os.path.join(HERE, "..", "images", "halo", "mapgen")

def pull(pdf):
    d = tempfile.mkdtemp()
    subprocess.run(["pdfimages", "-png", pdf, os.path.join(d, "x")], check=True)
    return lambda n: Image.open(glob.glob(os.path.join(d, "x-%03d.png" % n))[0])

def jpg(im, name, w=520, q=78):
    im = im.convert("RGB")
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(MAPS, name), quality=q)

def page(pdf, p, box, name, w=700, q=78):
    d = tempfile.mkdtemp()
    subprocess.run(["pdftoppm", "-r", "200", "-f", str(p), "-l", str(p), "-png", pdf, os.path.join(d, "p")], check=True)
    im = Image.open(glob.glob(os.path.join(d, "p*.png"))[0]).convert("RGB")
    jpg(im.crop([round(v * 200 / 72) for v in box]), name, w, q)

def webp(im, name, q=80):
    im.save(os.path.join(ART, name + ".webp"), quality=q, method=6)

def white(im, mask):
    o = Image.new("RGB", im.size, "white")
    o.paste(im.convert("RGB"), (0, 0), mask.convert("L"))
    return o

def board(seg, ex):
    s = np.asarray(seg.convert("RGB").resize((800, 800), Image.LANCZOS)).astype(float)
    e = [np.asarray(x.convert("RGB")).astype(float) for x in ex]
    out = s.copy()
    for ys, xs in ((slice(0, 400), slice(0, 400)), (slice(400, 800), slice(400, 800))):
        for c in range(3):
            a, b = e[0][ys, xs, c].ravel(), e[1][ys, xs, c].ravel()
            v = s[ys, xs, c].ravel()
            ok = np.abs(a - b) < 6
            k, m = np.polyfit(v[ok], a[ok], 1)
            for _ in range(4):
                r = np.abs(v * k + m - a)
                g = ok & (r < 25)
                k, m = np.polyfit(v[g], a[g], 1)
            out[ys, xs, c] = s[ys, xs, c] * k + m
    agree = (np.abs(e[0] - e[1]).max(2) < 10) & (np.abs(e[0] - out).max(2) < 45)
    agree[695:770, 605:690] = False
    out[agree] = ((e[0] + e[1]) / 2)[agree]
    for lo, hi, src in ((395, 400, 393), (400, 406, 407)):
        out[:, lo:hi] = out[:, src:src + 1]
        out[lo:hi, :] = out[src:src + 1, :]
    return Image.fromarray(np.clip(out, 0, 255).astype("uint8"))

def blob(im, mask, name, seed, size, wall=None):
    im = im.convert("RGB")
    m = mask.convert("L").point(lambda v: 255 if v > 60 else 0)
    if wall:
        ImageDraw.Draw(m).line((wall, 0, wall, m.height), fill=0)
    if not m.getpixel(seed):
        raise SystemExit("seed off piece: " + name)
    ImageDraw.floodfill(m, seed, 128)
    keep = m.point(lambda v: 255 if v == 128 else 0)
    im.putalpha(keep)
    o = im.crop(keep.getbbox())
    o.thumbnail((size, size), Image.LANCZOS)
    webp(o, name)

SMALL = {"p_crate": (140, 220), "p_outpost": (350, 200), "p_crate2": (670, 220), "p_wall": (90, 500), "p_bunker": (300, 390), "p_tower": (580, 500)}
SCATTER = {"s_barrier": (170, 100), "s_cube": (320, 90), "s_ramp": (470, 90), "s_mata": (640, 90), "s_detour": (720, 130), "s_boxblue": (60, 210), "s_cross": (240, 260), "s_blast": (420, 270), "s_alert": (640, 200), "s_unsc": (565, 275), "s_steps": (700, 290), "s_steps2": (90, 400), "s_boxyellow": (65, 310), "s_barblue": (270, 420), "s_bridge": (490, 400), "s_barwhite": (690, 420), "s_pod": (90, 580), "s_cargo": (300, 625), "s_reactor": (500, 620), "s_case": (620, 520), "s_case2": (725, 570), "s_redcrate": (640, 645)}
LARGE = {"b_base": (90, 230), "b_watch": (380, 230), "b_block": (660, 260), "b_hangar": (150, 455), "b_fort": (440, 460), "b_blue": (120, 660), "b_black": (420, 650), "b_low": (670, 610), "b_low2": (640, 730)}

def main(mp, op):
    os.makedirs(ART, exist_ok=True)
    m, o = pull(mp), pull(op)
    for k, n in {"illusion": 148, "oddball": 163, "extraction": 178, "strongholds": 191, "headhunter": 204, "koth": 219, "vip": 234, "siege": 246}.items():
        jpg(o(n), "hf-op-%s.jpg" % k, 520, 80)
    jpg(m(29), "hf-mg-ex1.jpg", 620, 78)
    jpg(m(34), "hf-mg-ex2.jpg", 620, 78)
    jpg(m(24), "hf-mg-seg.jpg", 440, 78)
    jpg(white(m(13), m(14)), "hf-mg-large.jpg", 620, 78)
    jpg(white(m(18), m(19)), "hf-mg-small.jpg", 620, 78)
    jpg(white(m(20), m(21)), "hf-mg-scatter.jpg", 620, 78)
    page(mp, 1, (0, 144, 340, 428), "hf-mg-cover.jpg", 620)
    page(op, 1, (0, 219, 419, 500), "hf-op-cover.jpg", 640)
    page(op, 2, (90, 440, 396, 572), "hf-op-team.jpg", 620)
    page(op, 5, (12, 119, 324, 298), "hf-op-table.jpg", 620)
    page(op, 7, (12, 23, 321, 145), "hf-op-ach.jpg", 620)
    page(op, 14, (205, 216, 301, 272), "hf-op-vip-markers.jpg", 420)
    b = board(m(24), [m(29), m(34)])
    b.crop((4, 4, 800, 800)).resize((720, 720), Image.LANCZOS).save(os.path.join(ART, "board.webp"), quality=72, method=6)
    e1, e2 = m(29).convert("RGB"), m(34).convert("RGB")
    top = e2.crop((595, 400, 697, 600))
    top.paste(e2.crop((595, 262, 697, 407)).resize((102, 145)).crop((0, 45, 102, 145)), (0, 100))
    webp(top, "t_container", 84)
    webp(e1.crop((104, 95, 205, 199)), "t_roof", 84)
    webp(e1.crop((568, 106, 723, 210)), "t_outpost", 84)
    fort = e1.crop((398, 547, 599, 748)).convert("RGBA")
    for x in (0, 151):
        for y in (0, 157):
            fort.paste((0, 0, 0, 0), (x, y, x + 50, y + 44))
    webp(fort, "t_fort", 84)
    for n, s in SMALL.items():
        blob(m(18), m(19), n, s, 170)
    for n, s in SCATTER.items():
        blob(m(20), m(21), n, s, 170, 411 if n in ("s_cargo", "s_reactor") else None)
    for n, s in LARGE.items():
        blob(m(13), m(14), n, s, 190)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
