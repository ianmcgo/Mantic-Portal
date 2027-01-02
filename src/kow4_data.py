import glob
import json
import os

from kow_adv import ORDERS

BASE = os.path.dirname(os.path.abspath(__file__))
PICS = os.path.join(BASE, "..", "images", "kow4")


def merge(u, x):
    for k, v in x.items():
        if k == "opts":
            for i, o in v.items():
                if int(i) == len(u["opts"]):
                    u["opts"].append({"p": 0})
                t = u["opts"][int(i)]
                f = dict(t.get("fx", {}), **o.get("fx", {}))
                t.update(o)
                t["fx"] = f
        else:
            u[k] = v


def army(path):
    d = json.load(open(path, encoding="utf-8"))
    xp = path[:-5] + ".extra.json"
    x = json.load(open(xp, encoding="utf-8")) if os.path.exists(xp) else {}
    units = d["units"] + [u for f in d["forms"] for u in f["units"]]
    ids = {u["id"]: u for u in units}
    for k, v in x.get("units", {}).items():
        merge(ids[k], v)
    for u in units:
        u["img"] = next((n for n in (f"{d['id']}-{u['id']}",) if os.path.exists(os.path.join(PICS, n + ".webp"))), "")
        u.pop("gent", None)
        if u.get("lim") == "U":
            u["uniq"] = 1
    for f in d["forms"]:
        names = [f"{u['n']} x {u['name']}" if u.get("n") else u["name"] for u in f["units"]]
        f["units"] = [u["id"] for u in f["units"] for _ in range(u.pop("n", 1))]
        who = ids[f.pop("who")]
        fx = x.get("forms", {}).get(f["id"], {})
        who["opts"].append({"t": f"{f['name']} [U]: {', '.join(names)}. Counts as one Core choice.", "n": f["name"], "p": f["p"], "form": f["units"], "fx": fx.get("fx", {}), **({"note": fx["note"]} if fx.get("note") else {})})
    hide = x.get("hide", [])
    od = []
    for n, tn in d.get("orders", []) + [[n, o["tn"]] for n, o in x.get("orders", {}).items() if "tn" in o and n not in dict(d.get("orders", []))]:
        o = {**ORDERS.get(n, {}), **x.get("orders", {}).get(n, {})}
        od.append({"n": n, "tn": int(tn[0]), "t": o["t"] if o else "", "k": o.get("k", "") if o else "", "who": o.get("who", []) if o else [], **({k: o[k] for k in ("inf", "no", "by", "min") if k in o} if o else {})})
    return {"id": d["id"], "name": d["name"], "units": units, "note": x.get("note", ""), "rules": x.get("rules", []), "missing": x.get("missing", []), "orders": od, "own": x.get("own", []), "lib": [[n, c] for n, c in d.get("lib", []) if n not in hide]}


def k4_units():
    d = json.load(open(os.path.join(BASE, "kow_units.json"), encoding="utf-8"))
    d["orders"], d["lib"], d["xr"] = {}, [], []
    for p in sorted(glob.glob(os.path.join(BASE, "kow4", "*.json"))):
        if p.endswith(".extra.json"):
            continue
        a = army(p)
        d["units"][a["id"]] = a["units"]
        d["orders"][a["id"]] = a["orders"]
        d["xr"] += [r for r in a["rules"] if r[0] not in [q[0] for q in d["xr"]]]
        for n, c in a["lib"]:
            if n not in [q[0] for q in d["lib"]]:
                d["lib"].append([n, c, a["id"]] if n in a["own"] else [n, c])
        row = next(r for r in d["armies"] if r["id"] == a["id"])
        if a["note"]:
            row["note"] = a["note"]
    return d


def missing():
    out = ["Mindthirst"]
    for p in sorted(glob.glob(os.path.join(BASE, "kow4", "*.extra.json"))):
        out += [m for m in json.load(open(p, encoding="utf-8")).get("missing", []) if m not in out]
    return out
