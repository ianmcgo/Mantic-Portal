import glob, json, os, re, subprocess, sys, tempfile

from kb_fig import fig

BASE = os.path.dirname(os.path.abspath(__file__))
BOOK = 'Kings of War: The World of Pannithor (Mantic Games)'
HEAD = '## World of Pannithor lore'
SPREADS = {'2': [4, 9, 18, 23, 34, 43, 46, 67, 74, 81, 92, 133, 146], '1': [1, 4, 45, 60, 101, 104, 119]}
FIRST = {'2': 0, '1': 163}
SKIP_ALIAS = {'-'}


def slugify(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')


def book_pages(part, n):
    p = FIRST[part] + n + sum(1 for s in SPREADS[part] if s < n)
    return [p, p + 1] if n in SPREADS[part] else [p]


def src_line(pages):
    many = ',' in pages or '-' in pages
    return f'{BOOK}, {"pp." if many else "p."} {pages}'


def records():
    for f in sorted(glob.glob(os.path.join(BASE, 'kowbook', '*.txt'))):
        head = None
        body = []
        for line in open(f, encoding='utf-8').read().split('\n') + ['% end']:
            if line.startswith('% '):
                if head:
                    yield head, '\n'.join(body).strip()
                head = line[2:]
                body = []
            else:
                body.append(line)


def names(s):
    return [x.strip() for x in s.split(';') if x.strip() and x.strip() not in SKIP_ALIAS]


def set_src(a, line):
    a['src'] = [x for x in a.get('src') or [] if not x.startswith(BOOK)] + [line]


def place(text, body):
    text = re.sub(r'\n\n' + re.escape(HEAD) + r'\n\n.*?(?=\n\n## |\Z)', '', text, flags=re.S)
    m = re.search(r'\n\n## (Ship card|Fleet list)', text)
    block = '\n\n' + HEAD + '\n\n' + body
    return text[:m.start()] + block + text[m.start():] if m else text.rstrip() + block


def pages_main():
    p = os.path.join(BASE, 'pannithor_wiki.json')
    d = json.load(open(p, encoding='utf-8'))
    d['articles'] = [a for a in d['articles'] if not a.get('kb')]
    by = {a['slug']: a for a in d['articles']}
    for a in d['articles']:
        a.pop('fac', None)
        if HEAD in a['text']:
            a['text'] = place(a['text'], 'X').replace('\n\n' + HEAD + '\n\nX', '')
            a['src'] = [x for x in a['src'] if not x.startswith(BOOK)]
    taken = {n for a in d['articles'] for n in a.get('aliases') or []}
    new = add = 0
    pics = []
    for head, body in records():
        cmd, rest = head.split(' ', 1)
        f = [x.strip() for x in rest.split('|')]
        body = re.sub(r'^- \*\*', '- **', re.sub(r'\n(#{2,3} .*)\n(?!\n)', r'\n\1\n\n', '\n' + body), flags=re.M).strip()
        if cmd == 'pic':
            pics.append(f)
            continue
        if cmd == 'add':
            a = by[f[0]]
            a['text'] = place(a['text'], body)
            set_src(a, src_line(f[1]))
            add += 1
            continue
        kind, title = f[0], f[1]
        fac = None
        if cmd == 'unit':
            fac, kind = f[0].split('+'), 'unit'
        s = slugify(title)
        if s in by:
            if by[s].get('kb'):
                raise SystemExit('written twice: ' + s)
            a = by[s]
            a['text'] = place(a['text'], body)
            set_src(a, src_line(f[3]))
            if fac:
                a['fac'] = fac
            print('joined', s, a['kind'])
            add += 1
            continue
        al = names(f[2])
        for x in [x for x in al if x.startswith('!')]:
            for b in d['articles']:
                if x[1:] in (b.get('aliases') or []):
                    b['aliases'].remove(x[1:])
            taken.discard(x[1:])
        al = [x.lstrip('!') for x in al]
        for x in al:
            if x in taken:
                print('alias taken', title, '|', x)
        al = [x for x in al if x not in taken]
        taken.update(al)
        a = {'title': title, 'slug': s, 'kind': kind, 'ew': None, 'dz': None, 'text': body, 'src': [src_line(f[3])], 'aliases': al, 'kb': 1}
        if len(f) > 4:
            a['tag'] = f[4]
        if fac:
            a['fac'] = fac
        d['articles'].append(a)
        by[s] = a
        new += 1
    lost = {x for a in d['articles'] for x in a.get('fac') or [] if x not in by}
    if lost:
        raise SystemExit('no army page: ' + ', '.join(sorted(lost)))
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(new, 'new', add, 'extended', len(d['articles']), 'articles')
    return pics, by


def crop(pdf, n, box, tmp):
    from PIL import Image
    stem = os.path.join(tmp, f'{os.path.basename(pdf)}{n}')
    if not os.path.exists(stem + '.png'):
        subprocess.run(['pdftoppm', '-r', '130', '-f', str(n), '-l', str(n), '-png', '-singlefile', pdf, stem], check=True)
    im = Image.open(stem + '.png').convert('RGB')
    l, t, r, b = box
    return im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height)))


def pics_main(pics, by, pdfs):
    from PIL import Image
    ip = os.path.join(BASE, 'pannithor_images.json')
    imgs = json.load(open(ip, encoding='utf-8'))
    out = os.path.join(BASE, '..', 'images', 'pannithor')
    for s in list(imgs):
        imgs[s] = [e for e in imgs[s] if not (len(e) > 2 and e[2] and e[2].startswith(BOOK))]
        if not imgs[s]:
            del imgs[s]
    with tempfile.TemporaryDirectory() as tmp:
        for slugs, name, cap, part, n, box in pics:
            n = int(n)
            path = os.path.join(out, name + '.webp')
            if part in pdfs and ('--force' in sys.argv or not os.path.exists(path)):
                if box.startswith('fig'):
                    im = fig(pdfs[part], n, int(box.split()[1]), tmp)
                else:
                    im = crop(pdfs[part], n, [float(x) for x in box.split()] or [0, 0, 1, 1], tmp)
                lim = 1600 if re.search(r'kb-(map|golden|magic|dwarf-hold)', name) else 1100 if im.width > im.height * 1.2 else 720
                if im.width > lim:
                    im = im.resize((lim, round(im.height * lim / im.width)), Image.LANCZOS)
                im.save(path, 'WEBP', quality=84)
            if not os.path.exists(path):
                raise SystemExit('no picture file: ' + path)
            pg = book_pages(part, n)
            ref = src_line(f'{pg[0]}-{pg[1]}' if len(pg) > 1 else str(pg[0]))
            for s in slugs.split():
                if s not in by:
                    raise SystemExit('picture for missing page: ' + s)
                imgs.setdefault(s, []).append(['images/pannithor/' + name + '.webp', cap, ref])
    json.dump(imgs, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(pics), 'pictures')


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    pics, by = pages_main()
    pics_main(pics, by, dict(zip(['1', '2'], args)))

REF = 'Kings of War: The World of Pannithor (Mantic Games)'
links = {k: v for k, v in json.load(open('ref_links.json')).items() if not k.startswith(REF)}
used = {s for a in json.load(open('pannithor_wiki.json'))['articles'] for s in a['src']}
used |= {p[2] for ps in json.load(open('pannithor_images.json')).values() for p in ps if len(p) > 2}
links.update({s: 'https://www.manticgames.com/kings-of-war/books/' for s in used if s.startswith(REF)})
json.dump(dict(sorted(links.items())), open('ref_links.json', 'w'), ensure_ascii=False, indent=1)
