import json, os, sys

from PIL import Image

from wiki_nexus import BASE, sources

FIRST = {'np-n32-19', 'np-simmonds', 'np-burster', 'np-ajax-strider', 'np-stage-1a', 'np-plague-army', 'np-outpost',
         'np-siege', 'np-h36-gate', 'np-frontier-ship', 'np-specimen', 'np-galaxy', 'np-call-for-help'}
FIRST_ON = {'np-outpost': {'nexus-psi', 'outpost-w4', 'outpost-h36'}, 'np-plague-army': {'nexus-psi'}, 'np-stage-1a': {'dr-remy-urovic'},
            'np-siege': {'fall-of-outpost-w4'}, 'np-galaxy': {'the-five-spheres'}, 'np-simmonds': {'dr-gail-simmonds'}, 'np-n32-19': {'recon-unit-n32-19'}}
UNITS = {'np-burster': 'stage-2b-burster', 'np-n32-19': 'recon-unit-n32-19', 'np-simmonds': 'dr-gayle-simmonds', 'np-murderbirds': 'murderbirds'}
ROTATE = {'dz2-brood-mother': 270}
CROP = {'np-galaxy': (0.14, 0.2, 0.88, 0.77), 'dz2-strike-teams': (0, 0.17, 1, 1), 'dz2-cornered': (0, 0.04, 1, 0.82), 'np-n32-19-wall': (0, 0, 1, 0.84)}


def main(src):
    root = os.path.dirname(BASE)
    out = {}
    for line in open(os.path.join(BASE, 'nexuspsi', 'pictures.txt'), encoding='utf-8'):
        name, key, pg, cap, slugs = line.strip().split('|')
        if slugs == '-':
            continue
        path = f'images/wiki/{name}.webp'
        if name in UNITS:
            path = f'images/units/{UNITS[name]}.webp'
        if src:
            im = Image.open(os.path.join(src, f'K_{key}.png')).convert('RGB')
            if name in ROTATE:
                im = im.rotate(ROTATE[name], expand=True)
            if name in CROP:
                a, b, c, d = CROP[name]
                im = im.crop((int(a * im.width), int(b * im.height), int(c * im.width), int(d * im.height)))
            im.thumbnail((1800, 1100) if name == 'np-galaxy' else (1000, 1000), Image.LANCZOS)
            im.save(os.path.join(root, path), quality=82, method=6)
        for s in slugs.split(', '):
            first = name in FIRST and s in FIRST_ON.get(name, {s})
            out.setdefault(s, []).append([path, cap, sources(pg)[0], first])
    json.dump(out, open(os.path.join(BASE, 'wiki_book_images.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(sum(len(v) for v in out.values()), 'pictures on', len(out), 'pages')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '')
