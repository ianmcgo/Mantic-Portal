import json, re, html, sys, os

FACTIONS = {"UNSC": ("unsc", False), "Banished": ("banished", False), "Jiralhanae Hunting Party": ("jiralhanae-hunting-party", True), "ODST Corps": ("odst-corps", True), "Covenant": ("covenant", False)}
FIX = {"Noble three": "Noble Three"}

def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

def split_name(n):
    for a, b in FIX.items():
        n = n.replace(a, b)
    m = re.match(r'^(.*?)\s*[\[(]([^\])]*Legend)[\])]\s*$', n)
    if m:
        return m.group(1).strip(), m.group(2).strip(), True
    return n.strip(), "", False

def parse(src):
    t = open(src, encoding='utf-8').read()
    tabs = dict(re.findall(r'data-tab="(hf_mc_tab_\d+)"[^>]*>([^<]+)<', t))
    parts = re.split(r'<div class="js_tab (hf_mc_tab_\d+)[^"]*">', t)
    facs, units = [], {}
    for i in range(1, len(parts), 2):
        fname = tabs[parts[i]].strip()
        fid, det = FACTIONS[fname]
        facs.append({"id": fid, "name": fname, "det": det})
        out = []
        for c in re.finditer(r'hf_unit_title[^>]*>\s*(.*?)<br/>\s*<span[^>]*>(.*?)</span>.*?<img src="([^"]+)".*?href="([^"]+)"', parts[i + 1], re.S):
            name, tag, leg = split_name(html.unescape(c[1].strip()))
            w = html.unescape(c[2].strip())
            img = "images/halo/units/" + os.path.basename(c[3]).lower()
            u = next((x for x in out if x["name"] == name), None)
            if not u:
                u = {"id": slug(name), "name": name, "tag": tag, "legend": leg, "lo": [], "shop": c[4]}
                out.append(u)
            lo = next((x for x in u["lo"] if x["w"] == w), None)
            if lo:
                lo.setdefault("alt", []).append(img)
            else:
                u["lo"].append({"w": w, "img": img})
        units[fid] = out
    return {"factions": facs, "units": units}

if __name__ == "__main__":
    d = parse(sys.argv[1])
    json.dump(d, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print({k: len(v) for k, v in d["units"].items()})
