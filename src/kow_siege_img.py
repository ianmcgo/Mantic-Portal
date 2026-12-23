import glob, os, subprocess, sys, tempfile
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images', 'kow4')
PICS = {('1', (2655, 2466)): 'siege-watchtower', ('5', (2490, 2722)): 'siege-assault', ('10', (1960, 1417)): 'siege-sally', ('11', (2490, 1303)): 'siege-bridge'}


def main(pdf):
    with tempfile.TemporaryDirectory() as tmp:
        for (pg, size), name in PICS.items():
            subprocess.run(['pdfimages', '-f', pg, '-l', pg, '-png', pdf, os.path.join(tmp, 'x' + pg)], check=True)
            for f in glob.glob(os.path.join(tmp, 'x' + pg + '-*.png')):
                im = Image.open(f)
                if im.mode == 'RGB' and im.size == size:
                    im.resize((900, round(size[1] * 900 / size[0])), Image.LANCZOS).save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=84)


if __name__ == '__main__':
    main(sys.argv[1])
