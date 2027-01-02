import email
import html
import json
import os
import re
import sys

BASE = os.path.dirname(os.path.abspath(__file__))
SECT = {"warlord": "cmd", "champion": "cmd", "core": "core", "specialist": "spec", "support": "sup", "formations": "form"}
SIZES = {"Troop": "T", "Regiment": "R", "Horde": "H", "Legion": "L", "1": "1"}
TYPES = {"Inf": "Infantry", "Hvy Inf": "Heavy Infantry", "Lrg Inf": "Large Infantry", "Mon Inf": "Monstrous Infantry", "Cav": "Cavalry", "Lrg Cav": "Large Cavalry", "Cht": "Chariot", "Mon": "Monster", "Ti": "Titan", "War Eng": "War Engine"}
SHORT = {"Ti": "Titan"}


def page(path):
    raw = open(path, "rb").read()
    if path.lower().endswith((".html", ".htm")):
        return raw.decode("utf-8")
    for p in email.message_from_bytes(raw).walk():
        if p.get_content_type() == "text/html":
            return p.get_payload(decode=True).decode("utf-8", "replace")
    raise SystemExit("no html part")


def clean(t):
    t = html.unescape(t).replace("\u2019", "'").replace("\u2018", "'").replace("\u201d", '"').replace("\u201c", '"').replace("\u2013", "-")
    return re.sub(r"\s+", " ", t).strip()


def slug(n):
    return re.sub(r"[^a-z0-9]+", "-", re.sub(r"['\u2019]", "", n.lower())).strip("-")


def tokens(x):
    x = re.sub(r"<(script|style|svg)[\s\S]*?</\1>", "", x)
    x = re.sub(r'<select[\s\S]*?</select>', "", x)

    def inp(m):
        a = m.group(1)
        nm = re.search(r'name="([^"]*)"', a)
        nm = nm.group(1) if nm else ""
        if nm.startswith("lak_"):
            return "<b>@lib</b>"
        if nm.startswith("spell_"):
            return "<b>@spell" + ("*" if 'data-default-spell="1"' in a else "") + "</b>"
        if nm.startswith("option_") or "option_checkbox" in a:
            return "<b>@opt</b>"
        return ""
    x = re.sub(r"<input ([^>]*)>", inp, x)
    return [t for t in (clean(y) for y in re.split(r"<[^>]+>", x)) if t]


def utype(t):
    t = t.strip()
    m = re.match(r"^Hero \((.+)\)$", t)
    if m:
        return "Hero/" + SHORT.get(m.group(1), m.group(1))
    m = re.match(r"^Mon \((.+)\)$", t)
    return "Mon/" + m.group(1) if m else TYPES.get(t, t)


def rules(tok):
    return [t for t in (x.strip(" ,.") for x in tok) if t and t not in (")",)]


def gun(tok):
    out, cur = [], None
    for t in tok:
        m = re.match(r'^[ ,)]*(.+?) \((\d+)"[,)]? ?(.*)$', t)
        if m:
            cur = [f'{m.group(1)}: {m.group(2)}"']
            cur += [x.strip(' )') if x.count(')') > x.count('(') else x.strip() for x in m.group(3).split(",") if x.strip()]
            out.append(cur)
        elif cur is not None and t.strip(" ,)."):
            cur.append(t.strip(" ,."))
    return [", ".join(c) for c in out]


STAT = ["sp", "me", "sh", "de", "us", "att", "ne", "ht"]


def rows(tok, cat):
    out, i = [], 0
    while i + 9 < len(tok) + 0 and re.match(r"^(Troop|Regiment|Horde|Legion|1)( \(Aux\))?$", tok[i]):
        m = re.match(r"^(\w+)( \(Aux\))?$", tok[i])
        if re.match(r"^\d+\+$", tok[i + 6]) and not re.match(r"^\d+\+$", tok[i + 7]):
            tok = tok[:i + 5] + ["1"] + tok[i + 5:]
        v = tok[i + 1:i + 10]
        r = {"s": SIZES[m.group(1)], "cat": "aux" if m.group(2) else cat}
        for k, x in zip(STAT, v):
            r[k] = int(x) if k in ("sp", "us", "ht") and x.isdigit() else x.replace(" ", "")
        r["pts"] = int(re.sub(r"\D", "", v[8]))
        out.append(r)
        i += 10
    return out, i


def fx(t, base):
    f = {}
    m = re.search(r"Sp (\d+)", t)
    if m:
        f["spd"] = int(m.group(1))
    for k, p in (("de", r"\bDe (?:to )?(\d\+)"), ("att", r"\bAtt:? ?(\d+)(?![\d/])"), ("ne", r"\bNe (\d+\+)")):
        m = re.search(p, t)
        if m and not (k == "att" and re.search(r'\d"', t)):
            f[k] = m.group(1)
    m = re.search(r"becoming (Hero/\w+(?: \w+)?)", t)
    if m:
        f["type"] = re.sub(r" with$", "", m.group(1))
    m = re.search(r"\blosing ([A-Z]\w+)", t)
    if m:
        f["drop"] = [m.group(1)]
    add = re.findall(r"(Fly|Crushing Strength \(\d\)|Thunderous Charge \(\d\)|Very Inspiring|Inspiring|Rallying(?! \()|Pathfinder|Strider|Vicious \(\w+\)|Elite \(\w+\)|Regeneration \(\d\+\)|Piercing \(\d\))", t)
    for a in add:
        if re.match(r".* \(\d\)$", a):
            b = a.rsplit(" ", 1)[0]
            f.setdefault("drop", []).extend(x for x in base if x.startswith(b + " (") and x not in f.get("drop", []))
        f.setdefault("add", []).append(a)
    if not f.get("drop", 1):
        del f["drop"]
    return f


def cut(tok, a, ends):
    if a not in tok:
        return []
    i = tok.index(a) + 1
    j = i
    while j < len(tok) and tok[j] not in ends and not tok[j].startswith("Traits:"):
        j += 1
    return tok[i:j]


ENDS = {"Special Rules:", "General's Influence:", "Army General", "Options", "Spells", "Arcane Library", "Ranged Attacks:"}


def priced(tok, mark):
    out, i = [], 0
    while i < len(tok):
        if tok[i].startswith(mark):
            j = i + 1
            txt = []
            while j < len(tok) and not tok[j].startswith(("[+", "@")):
                txt.append(tok[j])
                j += 1
            pr = []
            if j < len(tok) and tok[j].startswith("[+"):
                pr = [int(x) for x in re.findall(r"\d+", tok[j])]
                j += 1
            out.append((" ".join(x for x in txt if x != "[U]"), pr, "*" in tok[i], "[U]" in txt))
            i = j
        else:
            i += 1
    return out


def unit(tok, cat):
    m = re.match(r"^(.*?)(?: \[(\w+)\])?$", tok[0])
    ty = tok[1]
    tr = [x for t in tok if t.startswith("Traits:") for x in re.split(r", ?", t[7:].strip())]
    sc = re.match(r"^(.*\)|Ti|Mon) (?!Inf$)(.+)$", ty)
    if sc:
        ty = sc.group(1)
    u = {"id": slug(m.group(1)), "name": m.group(1), "type": utype(ty), "rules": [], "traits": [x for x in tr if x]}
    if m.group(2):
        u["lim"] = m.group(2)
    i = tok.index("Pts") + 1
    u["rows"], n = rows(tok[i:], cat)
    rs, notes = rules(cut(tok, "Special Rules:", ENDS)), []
    for r in rs:
        (notes if len(r) > 45 and " " in r and "(" not in r[:25] else u["rules"]).append(r)
    u["rules"] += gun(cut(tok, "Ranged Attacks:", ENDS))
    if notes:
        u["note"] = " ".join(x + "." for x in notes)
    g = cut(tok, "General's Influence:", ENDS)
    if g:
        u["warlord"] = 1
        u["gent"] = " ".join(g)
    opts = []
    for t, pr, _, one in priced(tok, "@opt"):
        o = {"t": t.rstrip(" ,."), "n": "", "p": pr[0] if pr else 0}
        if len(pr) > 1:
            o["p"] = {r["s"]: v for r, v in zip(u["rows"], pr)}
        if one:
            o["one"] = 1
        q = re.search(r"(?:\(|- ?)Requires (.+?) as the army General\)?", t)
        if q:
            o["need"] = slug(q.group(1))
            o["t"] = o["t"].replace(" " + q.group(0), "")
        o["fx"] = fx(o["t"], u["rules"])
        opts.append(o)
    for t, pr, dflt, _ in priced(tok[:tok.index("Arcane Library")] if "Arcane Library" in tok else tok, "@spell"):
        t = t.replace("Mindfog", "Mind Fog")
        if dflt:
            u["rules"].append(t)
        else:
            opts.append({"t": t, "n": t, "p": pr[0], "g": "sp", "fx": {"add": [t]}})
    u["opts"] = opts
    if "Arcane Library" in tok:
        u["lib"] = 1
    return u


def library(tok):
    i = tok.index("Arcane Library") + 2
    out = []
    while i < len(tok):
        if tok[i] == "@lib":
            out[-1][1].append([int(tok[i + 1].strip("()")), int(re.sub(r"\D", "", tok[i + 2]))])
            i += 3
        else:
            out.append([tok[i].replace("Mindfog", "Mind Fog").strip("+"), []])
            i += 1
    return [x for x in out if x[1]]


def formation(tok):
    m = re.match(r"^(.*?)(?: \[(\w+)\])?$", tok[0])
    p = next(x for x in (re.search(r"\+(\d+)\s?pts", t) for t in tok) if x)
    f = {"id": slug(m.group(1)), "name": m.group(1), "p": int(p.group(1)), "cat": "core"}
    us, i = [], tok.index("Pts") + 1
    j = i
    starts = [k for k in range(i, len(tok) - 9) if re.match(r"^\d+$", tok[k + 1]) and re.match(r"^(\d\+|-)$", tok[k + 2]) and re.match(r"^\d+\+?$", tok[k + 7])]
    for a, b in zip(starts, starts[1:] + [len(tok)]):
        t = tok[a:b]
        t = t[:next((n for n in range(len(t) - 1) if re.match(r"^\d+ / \d+ \(", t[n + 1])), len(t))]
        q = re.match(r"^(.*?)(?: \((\w+)\))?$", t[0])
        us.append([q.group(1), [q.group(1), "?", "Pts", q.group(2) or "1"] + t[1:10] + t[10:]])
    f["who"] = slug(us[0][0])
    f["units"] = []
    for n, t in us[1:]:
        k = re.match(r"^(\d+) [×x] (.+)$", t[0])
        u = unit([k.group(2)] + t[1:] if k else t, "form")
        if k:
            u["n"] = int(k.group(1))
        u["form"] = f["id"]
        f["units"].append(u)
    return f


def orders(s):
    i = s.find("Command Orders", s.find("Total Unit Strength"))
    t = tokens(s[i - 1:i + 20000])
    if "Description" not in t or "Result" not in t and not any(re.match(r"^\d\+$", x) for x in t[:60]):
        return []
    k = t.index("Description") + 1
    out = []
    while k + 2 < len(t) and re.match(r"^\d\+$", t[k + 1]):
        out.append([t[k], t[k + 1], t[k + 2]])
        k += 3
    return out


def parse(path):
    s = page(path)
    name = re.search(r'kow4_faction_title">[\s\S]*?</h3>', s).group(0)
    name = tokens(name + "</h3>")[-1]
    it = [m.start() for m in re.finditer(r'<div class="kow4_unit_listing ', s)]
    named = [a for a, b in zip(it, it[1:] + [len(s)]) if "kow4_unit_name" in s[a:b]]
    end = next((a for a in it if a > named[-1]), len(s))
    it = named
    d = {"id": slug(name), "name": name, "units": [], "forms": []}
    heads = []
    for m in re.finditer(r'<div class="kow4_unit_group[^>]*>\s*<p[^>]*>\s*<b>([^<]+)</b>', s):
        heads.append((m.start(), m.group(1).strip().lower()))
    for a, b in zip(it, it[1:] + [end]):
        cat = SECT[[h for p, h in heads if p < a][-1]]
        nx = [p for p, _ in heads if a < p < b]
        tok = [t for t in tokens(s[a:nx[0] if nx else b] + ">") if t not in ("Buy Unit", "Close", "Size", ">", "+")]
        tok = tok[:next((n for n, t in enumerate(tok) if t.startswith(name + ": ")), len(tok))]
        if cat == "form":
            d["forms"].append(formation(tok))
            continue
        d["units"].append(unit(tok, cat))
        if "lib" in d["units"][-1] and "lib" not in d:
            d["lib"] = library(tok)
    d["orders"] = orders(s)
    return d


if __name__ == "__main__":
    d = parse(sys.argv[1])
    out = os.path.join(BASE, "kow4", d["id"] + ".json")
    texts = {o[0]: o[2] for o in d["orders"]}
    d["orders"] = [o[:2] for o in d["orders"]]
    lines = json.dumps(d, ensure_ascii=False, indent=1)
    open(out, "w", encoding="utf-8").write(re.sub(r"\n {4,}", " ", lines) + "\n")
    print(out, len(d["units"]), "units,", len(d["forms"]), "formations,", len(d.get("lib", [])), "library spells")
    for k, v in texts.items():
        print("ORDER", k, "|", v)
