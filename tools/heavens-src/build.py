"""Builds data/heavens.json:  python tools/heavens-src/build.py <folder with the raw catalogue files>
Raw files (fetched once, not kept here): stars.tsv  Yale Bright Star Catalogue, VizieR V/50, V < 6.5
  ngc.tsv, ngcnames.tsv  NGC 2000.0, VizieR VII/118    comets.json, named.ndjson  JPL Small-Body Database
Meteor showers: peaks and radiants of the IMO working list as given on Wikipedia, "List of meteor showers" (2026)."""
import sys, os, json, math, re
H = os.path.dirname(os.path.abspath(__file__)); RAW = sys.argv[1]; ROOT = os.path.join(H, "..", "..")
sys.path.insert(0, H); sys.dont_write_bytecode = True
import extras as X
G = dict(zip("abgdezhqiklmnxoprstufcyw", "Alp Bet Gam Del Eps Zet Eta The Iot Kap Lam Mu Nu Xi Omi Pi Rho Sig Tau Ups Phi Chi Psi Ome".split()))
def tsv(f): return [l.rstrip("\n").split("\t") for l in open(os.path.join(RAW, f), encoding="utf8") if not l.startswith("#") and l.strip()]
R = [r for r in tsv("stars.tsv") if len(r) > 5 and r[0].strip().isdigit()]
T, extra, pos, con = {}, [], {}, {}
base = set(json.load(open(os.path.join(ROOT, "data", "sky.json"), encoding="utf8"))["stars"][::5])
for r in R:
    n = r[1].ljust(10); f, b, u, c = n[:3].strip(), n[3:6].strip(), n[6].strip(), n[7:10]; hr, m = int(r[0]), float(r[4])
    pos[hr] = (float(r[2]), float(r[3]), m); con[hr] = c
    for k in ((c, b + u), (c, b), (c, f)):
        if k[1] and (k not in T or T[k][1] > m): T[k] = (hr, m)
    if hr not in base: extra += [hr, round(float(r[2]) * 1000), round(float(r[3]) * 1000), round(m * 100), round(float(r[5].strip() or 0.5) * 100)]
def star(c, t):
    if "." in t: c, t = t.split(".")
    s = (T.get((c, t)) if t.isdigit() else T.get((c, G[t[0]] + t[1:])) or T.get((c, G[t[0]])))
    if not s: raise SystemExit(f"no star {c} {t}")
    return s[0]
sky = json.load(open(os.path.join(ROOT, "data", "sky.json"), encoding="utf8"))
have = set(sky["stars"][::5]) | set(extra[::5])
naks = {}
for f in sky["figures"]:
    cs = [con.get(h, "") for h in f["hr"]]; naks.setdefault(max(set(cs), key=cs.count), []).append(f["id"])
def vec(h): a, d = math.radians(pos[h][0]), math.radians(pos[h][1]); return (math.cos(d) * math.cos(a), math.cos(d) * math.sin(a), math.sin(d))
cons = []
for l in open(os.path.join(H, "constellations.txt"), encoding="utf8"):
    if l[0] == "#" or not l.strip(): continue
    a, name, means, hi, by, g, fig, en, hn = l.rstrip("\n").split("|")
    paths = [[star(a, t) for t in p.split()] for p in fig.split(";")]; hs = {h for p in paths for h in p}; assert hs <= have, (a, hs - have)
    v = [sum(vec(h)[i] for h in hs) for i in range(3)]; ra = math.degrees(math.atan2(v[1], v[0])) % 360
    top = min((pos[h][2], h) for h in hs | {T.get((a, G[x]), (None,))[0] or next(iter(hs)) for x in "ab"})[1]
    cons.append(dict(id=a.lower(), name=name, means=means, hi=hi, by=by, g=g, fig=paths, en=en, hiText=hn, top=top, month=math.floor(((ra - 54) % 360) / 30), nak=naks.get(a, [])))
assert len(cons) == 88
names = {}
for x in X.STARS.replace("\n", "|").split("|"):
    k, en, hi = x.split(" "); names[star(*k.split("."))] = [en.replace("_", " "), hi.replace("_", " ")]
ast = []
for l in X.ASTERISMS.split("\n"):
    i, en, hi, fig, te, th = l.split("|"); ast.append(dict(id=i, name=en, hi=hi, fig=[[star("", t) for t in p.split()] for p in fig.split(";")], en=te, hiText=th))
# nebulae, clusters and galaxies
N = {r[0].strip(): r for r in tsv("ngc.tsv") if len(r) >= 7}; M = {}
for r in tsv("ngcnames.tsv"):
    m = re.match(r"M\s+(\d+)\s*$", r[0].strip()); k = r[1].strip()
    if m and k and k in N and "M" + m[1] not in M: M["M" + m[1]] = k
M.setdefault("M102", "5866")  # the galaxy most often taken to be M 102
told = {l.split("|")[0]: l.split("|")[1:] for l in X.DEEP.split("\n")}; deep = []
places = {p[0]: p for p in X.PLACES}
for k in ["M%d" % i for i in range(1, 111)] + [k for k in told if k[0] == "N"] + ["LMC", "SMC", "SgrA"]:
    t = told.get(k, ["", "", "", ""])
    if k in places: _, en, hi, ty, ra, dec, size, mag, te, th = places[k]; cat = None
    else:
        q = M.get(k) or (k[3:] if k[0] == "N" else None)
        if not q: print("no catalogue place for", k); continue
        r = N[q]; ty, ra, dec = r[1].strip(), float(r[2]), float(r[3]); size = float(re.sub(r"[^\d.]", "", r[5]) or 1); mag = float(re.sub(r"[^\d.]", "", r[6]) or 0) or None
        cat = ("IC " + q[1:] if q[0] == "I" else "NGC " + q); en = hi = te = th = None
    if k == "M1": ty = "SNR"
    deep.append(dict(id=k.lower(), no=re.sub(r"^(M|NGC)(\d)", r"\1 \2", k) if k not in ("LMC", "SMC", "SgrA") else None, cat=cat, name=en or t[0] or None, hi=hi or t[1] or None, t=ty, ra=round(ra, 3), dec=round(dec, 3), size=size, mag=mag, en=te or t[2] or None, hiText=th or t[3] or None))
# comets: every numbered one with an orbit, and the great unnumbered ones
told = {l.split("|")[0]: l.split("|")[1:] for l in X.COMETS.split("\n")}; comets = []
def add(name, ep, e, q, i, om, w, tp, diam): comets.append([name, round(ep - 2400000.5), e, q, i, om, w, round(tp - 2400000.5, 2), diam])
for r in json.load(open(os.path.join(RAW, "comets.json"), encoding="utf8"))["data"]:
    nm = re.sub(r"\s+", " ", r[0]).strip(); f = [float(x) for x in r[1:8]]
    if "-" in nm.split("/")[0]: continue
    add(nm, f[0], *f[1:], float(r[10]) if r[10] else None)
now = json.load(open(os.path.join(RAW, "elems.json")))  # the famous returning comets as JPL Horizons has them in December 2026
for c in comets:
    v = now.get(c[0].split("/")[0])
    if v: c[1:8] = [round(v[0] - 2400000.5), *v[1:6], round(v[6] - 2400000.5, 2)]
for l in open(os.path.join(RAW, "named.ndjson"), encoding="utf8"):
    if not l.strip(): continue
    j = json.loads(l); nm = j["object"]["fullname"].strip()
    if nm.startswith("'Oum") or "2014 Q2" in nm: continue
    o = j["orbit"]; el = {e["name"]: float(e["value"]) for e in o["elements"] if e["value"]}; d = [p for p in j.get("phys_par", []) if p["name"] == "diameter"]
    add(nm, float(o["epoch"]), *[round(el[k], 6) for k in ("e", "q", "i", "om", "w")], el["tp"], float(d[0]["value"]) if d else None)
key = lambda n: next((k for k in told if n == k or (k[0].isdigit() and n.split(" ")[0] == k.split(" ")[0] and n.startswith(k.split("/")[0] + "/") and k.split("/")[-1].split(" ")[0] in n) or n == k.replace("C/1680 V1", "C/1680 V1")), None)
stories, used = {}, set()
for c in comets:
    k = key(c[0])
    if k and k not in used: used.add(k); stories[c[0]] = told[k]
print("comets without a match:", set(told) - used)
short = {k: next((c[0] for c in comets if c[0] in stories and key(c[0]) == k), None) for k in told}
showers = []
for l in X.SHOWERS.split("\n"):
    i, en, hi, a, b, lam, ra, dec, v, rate, par, te, th = l.split("|"); assert not par or short[par], par
    showers.append(dict(id=i, name=en, hi=hi, **{"from": a}, to=b, lam=float(lam), ra=float(ra) * 15, dec=float(dec), v=int(v), rate=int(rate), parent=short[par] if par else None, en=te, hiText=th))
words = [dict(zip(("name", "hi", "en", "hiText"), l.split("|"))) for l in X.WORDS.split("\n")]
out = dict(_comment="The heavens behind the map. stars: HR, RA, Dec (J2000, thousandths of a degree), magnitude and B-V (hundredths), V 5.3 to 6.5 (brighter ones are in sky.json); Yale Bright Star Catalogue (VizieR V/50). deep: NGC 2000.0 (VizieR VII/118). comets: name, epoch (MJD), e, q (au), i, node, peri (deg), perihelion (MJD), diameter (km); JPL Small-Body Database, Dec 2026. showers: IMO working list via Wikipedia; rates of the five chief showers from NASA. The stick figures are drawn for this project. Built by tools/heavens-src/build.py.",
  cons=cons, names=names, asterisms=ast, deep=deep, showers=showers, words=words, told=stories, comets=comets, stars=extra)
p = os.path.join(ROOT, "data", "heavens.json"); open(p, "w", encoding="utf8", newline="\n").write("{\n" + ",\n".join(json.dumps(k) + ": " + json.dumps(v, ensure_ascii=False, separators=(",", ":")) for k, v in out.items()) + "\n}\n")
print(len(extra) // 5, "extra stars", len(names), "named", len(deep), "deep", len(comets), "comets", len(stories), "told", len(showers), "showers", os.path.getsize(p) // 1000, "kB")
for c in cons:
    if c["nak"]: print(c["id"], c["nak"], end=" ")
print(); print([(c["name"], c["month"]) for c in cons if c["id"] in ("ori", "uma", "sco", "leo", "peg", "cyg")])
