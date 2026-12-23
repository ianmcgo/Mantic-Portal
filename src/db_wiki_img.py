import os, subprocess, sys, tempfile

from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images', 'dreadball')
BOOK = [(1, 0, 1, 'cover'), (11, 128, None, 'art-photo-line'), (16, 161, None, 'art-ball-high'), (20, 196, None, 'art-photo-clash'), (23, 212, None, 'art-photo-chase'), (24, 216, None, 'art-tackle'), (27, 229, None, 'art-photo-romeo'), (28, 240, None, 'art-photo-orc'), (34, 303, 304, 'art-hero'), (35, 315, None, 'art-teams'), (133, None, None, 'art-photo-ghosts')]
UPDATE = [(None, 11227, 11228, 'art-sphyr'), (None, 12520, 12521, 'art-lydia')]
MATCH = [(None, 1, 2, 'art-hm1-logos'), (None, 3, 4, 'art-hm1-yndij'), (None, 6, 7, 'art-hm1-neobot')]


def save(base, mask, name):
    im = Image.open(base).convert('RGB')
    if mask:
        m = Image.open(mask).convert('L').resize(im.size)
        im = Image.composite(im, Image.new('RGB', im.size, 'black'), m)
        box = m.point(lambda v: 255 if v > 20 else 0).getbbox()
        im = im.crop(box)
    im.thumbnail((900, 1100))
    im.save(os.path.join(OUT, name + '.webp'), quality=84, method=5)
    print(name, im.size)


def main(book, update, match):
    for pdf, rows in ((book, BOOK), (update, UPDATE), (match, MATCH)):
        with tempfile.TemporaryDirectory() as d:
            for page, n, m, name in rows if pdf == book else []:
                if n is None:
                    subprocess.run(['pdfimages', '-png', '-f', str(page), '-l', str(page), pdf, d + '/z'], check=True)
                    save(d + '/z-000.png', None, name)
            args = ['-l', '35'] if pdf == book else []
            subprocess.run(['pdfimages', '-png', *args, pdf, d + '/a'], check=True)
            for page, n, m, name in rows:
                if n is not None:
                    save(f'{d}/a-{n:03d}.png', m and f'{d}/a-{m:03d}.png', name)


if __name__ == '__main__':
    main(*sys.argv[1:4])
