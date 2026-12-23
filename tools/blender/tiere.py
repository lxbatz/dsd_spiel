"""
Die kleinen Gegner von Eldoria – modelliert in Blender (bpy), ohne Bildschirm.

Jedes Tier ist ein einziges Netz mit Gelenken: ein Zeichenaufruf je Tier. Die Formen sind Abstandsfelder (sdf.py).
Jede Grundform gehört zu einem Gelenk und hat eine Farbe; an den Übergängen werden Gelenke und Farben weich gemischt.
Bewegt werden die Tiere im Spiel (src/grafik3d/tiere.js).

Aufruf:   python3 tools/blender/tiere.py -- export src/grafik3d/tiere_daten.js      (alle, 4 Prozesse, rund eine Minute)
          python3 tools/blender/tiere.py -- teile ordner hase ratte                 (einzelne als JSON, zum Ausprobieren)
Koordinaten wie im Spiel: x rechts, y hoch, z vorn, Füße bei y = 0. Maße in Metern.
"""
import sys, os, json, base64, math, subprocess, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import sdf
from sdf import v, smin, smax, stufe

FLAECHEN = ["fell", "haut", "horn", "auge", "glut", "eis", "metall"]     # Oberflächen, Werte dazu in tiere.js
FL = {n: i for i, n in enumerate(FLAECHEN)}


def rgb(h): h = h.lstrip("#"); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
def b64(a): return base64.b64encode(a.tobytes()).decode()
def gegen(n): return n[:-1] + "n" if n.endswith("_p") else n


def rausch(P, f, saat=0):
    """Glattes Zufallsfeld −1…1"""
    r = np.random.default_rng(saat); s = np.zeros(len(P))
    for _ in range(7): d = r.normal(size=3); s += np.sin((P @ (d / np.linalg.norm(d))) * f * r.uniform(0.7, 1.4) + r.uniform(0, 6.3))
    return s / 4


class Form:
    """Eine weich verbundene Form aus Grundkörpern, jeder mit Gelenk und Farbe."""
    def __init__(self, tier, ziel, zelle=0.011, flaeche="fell", schaerfe=0.012, farbe=None, relief=None):
        self.tier, self.ziel, self.zelle, self.flaeche, self.schaerfe, self.farbe, self.relief = tier, ziel, zelle, flaeche, schaerfe, farbe, relief
        self.p, self.weg = [], []

    def _plus(self, fn, lo, hi, gelenk, farbe, k, beide):
        self.p.append((fn, v(*lo), v(*hi), gelenk, rgb(farbe), k))
        if beide:
            M = np.array([-1.0, 1, 1]); a, b = v(*lo) * M, v(*hi) * M
            self.p.append((lambda P: fn(P * M), np.minimum(a, b), np.maximum(a, b), gegen(gelenk), rgb(farbe), k))
        return self

    def ell(self, g, f, c, r, k=0.04, dreh=None, beide=False):
        m = max(r) if dreh else v(*r)
        return self._plus(lambda P: sdf.ellipsoid(P, c, r, dreh), v(*c) - m, v(*c) + m, g, f, k, beide)
    def keg(self, g, f, a, b, ra, rb, k=0.03, beide=False):
        m = max(ra, rb)
        return self._plus(lambda P: sdf.kegel(P, a, b, ra, rb), np.minimum(v(*a), v(*b)) - m, np.maximum(v(*a), v(*b)) + m, g, f, k, beide)
    def quad(self, g, f, c, h, k=0.0, rund=0.008, dreh=None, beide=False):
        m = np.linalg.norm(h)
        return self._plus(lambda P: sdf.quader(P, c, h, rund, dreh), v(*c) - m, v(*c) + m, g, f, k, beide)
    def zug(self, g, f, punkte, k=0.015, n=8, beide=False):
        """Strähne, Büschel, Schwanzstück: Kurve aus [x, y, z, Radius]"""
        q = sdf.kurve(punkte, n); q[:, 3] = np.maximum(q[:, 3], 0.003); m = q[:, 3].max()
        def fn(P):
            d = np.full(len(P), 9.0)
            for a, b in zip(q[:-1], q[1:]): d = np.minimum(d, sdf.kegel(P, a[:3], b[:3], a[3], b[3]))
            return d
        return self._plus(fn, q[:, :3].min(0) - m, q[:, :3].max(0) + m, g, f, k, beide)
    def ab(self, fn, k=0.01): self.weg.append((fn, k)); return self

    def __call__(self, P):
        d = np.full(len(P), 9.0)
        for fn, lo, hi, _, _, k in self.p:
            drin = np.all((P >= lo - k - 0.04) & (P <= hi + k + 0.04), axis=1)
            if drin.any(): d[drin] = smin(d[drin], fn(P[drin]), k)
        for fn, k in self.weg: d = smax(d, -fn(P), k)
        return d if self.relief is None else d + self.relief(P)

    @property
    def lo(self): return np.min([p[1] for p in self.p], 0) - 0.02
    @property
    def hi(self): return np.max([p[2] for p in self.p], 0) + 0.02

    def bauen(self):
        V, T, N = sdf.netz(self, self.ziel, self.zelle)
        D = np.stack([p[0](V) for p in self.p], 1); D = D - D.min(1, keepdims=True)
        # Farben an den Grenzen schmal mischen, Gelenke breit
        W = np.exp(-D / self.schaerfe); C = (W / W.sum(1, keepdims=True)) @ np.stack([p[4] for p in self.p])
        namen = list(self.tier.gelenke); G = np.zeros((len(V), len(namen)))
        W = np.exp(-D / 0.022)
        for j, p in enumerate(self.p): G[:, namen.index(p[3])] = np.maximum(G[:, namen.index(p[3])], W[:, j])
        if self.farbe: C = self.farbe(V, N, C)
        return V, T, N, C, G, np.full(len(V), FL[self.flaeche])


class Tier:
    def __init__(self): self.gelenke, self.formen, self.fertig = {}, [], []

    def gelenk(self, name, eltern, *p):
        self.gelenke[name] = (eltern, p)
        if name.endswith("_p"): self.gelenke[gegen(name)] = (gegen(eltern) if eltern else None, (-p[0], p[1], p[2]))
        return self

    def form(self, *a, **k): f = Form(self, *a, **k); self.formen.append(f); return f

    def roh(self, V, T, N, C, gelenk, flaeche):
        G = np.zeros((len(V), len(self.gelenke))); G[:, list(self.gelenke).index(gelenk)] = 1
        self.fertig.append((np.array(V, float), np.array(T, int), np.array(N, float), np.array(C, float), G, np.full(len(V), FL[flaeche])))

    def auge(self, gelenk, c, r, blick, iris, weiss="#f4f0e4", pupille="#0c080c", schlitz=False, glut=False, winkel=58, beide=True, seg=14):
        """Augapfel mit Iris und Pupille aus Ringen; blick: Richtung, in die er schaut."""
        z = v(*blick) / np.linalg.norm(blick); x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x)
        ringe = [(0, pupille), (20, pupille), (21, iris), (winkel - 8, iris), (winkel, weiss), (96, weiss)]
        V, N, C, T = [], [], [], []
        for w, f in ringe:
            for i in range(seg):
                a = i / seg * 2 * math.pi; s = math.sin(math.radians(w)); px, py = math.cos(a) * s, math.sin(a) * s
                if schlitz and w in (20, 21): px, py = px * 0.35, py * 1.7
                n = px * x + py * y + math.sqrt(max(0, 1 - px * px - py * py)) * (1 if w <= 90 else -1) * z
                V.append(v(*c) + n * r); N.append(n)
                C.append(np.clip(rgb(f) * (1.35 - 0.5 * (math.sin(a) + 1) / 2 if f == iris else 1), 0, 1))
        for j in range(len(ringe) - 1):
            for i in range(seg):
                a, b = j * seg + i, j * seg + (i + 1) % seg; T += [[a, a + seg, b], [b, a + seg, b + seg]]
        # Glanzlicht
        g = v(0.35, 0.5, 0.8); g /= np.linalg.norm(g); m = v(*c) + g * r * 1.01; o = len(V); u = np.cross(g, [0, 1, 0]); u /= np.linalg.norm(u); w = np.cross(u, g)
        V.append(m + g * r * 0.05); N.append(g); C.append(v(1, 1, 1))
        for i in range(6): a = i / 6 * 2 * math.pi; V.append(m + (math.cos(a) * u + math.sin(a) * w) * r * 0.2); N.append(g); C.append(v(1, 1, 1))
        T += [[o, o + 1 + i, o + 1 + (i + 1) % 6] for i in range(6)]
        V, N, T, C = np.array(V), np.array(N), np.array(T), np.array(C)
        self.roh(V, T, N, C, gelenk, "glut" if glut else "auge")
        if beide:
            M = np.array([-1.0, 1, 1]); V2 = V * M; k = o; V2[k:] += np.array([2 * (m[0] - c[0]), 0, 0]) * 1.0
            self.roh(V2, T[:, ::-1], N * M, C, gegen(gelenk), "glut" if glut else "auge")

    def blatt(self, gelenk, punkte, farbe, spitze=None, oben=(0, 1, 0), dicke=0.006, flaeche="fell", beide=False, kiel=None):
        """Feder, Blatt oder Schnurrhaar: schmale, leicht gewölbte Fläche entlang einer Kurve aus [x, y, z, halbe Breite]."""
        q = sdf.kurve(punkte, 6); o = v(*oben); V, N, C, T = [], [], [], []; f0, f1 = rgb(farbe), rgb(spitze or farbe)
        for i, p in enumerate(q):
            r = q[min(i + 1, 5), :3] - q[max(i - 1, 0), :3]; r /= np.linalg.norm(r); s = np.cross(r, o); s /= np.linalg.norm(s); h = np.cross(s, r); c = f0 + (f1 - f0) * (i / 5) ** 1.3
            for d, hoehe, hell in ((-1, 0, 0.82), (0, dicke, 1.15), (1, 0, 0.82), (0, -dicke, 0.6)):
                V.append(p[:3] + s * d * max(p[3], 0.0015) + h * hoehe); n = s * d * 0.45 + h * (1 if hoehe >= 0 else -1); N.append(n / np.linalg.norm(n)); C.append(np.clip((rgb(kiel) if kiel and hoehe > 0 else c) * hell, 0, 1))
        for i in range(5):
            for j in range(4): a, b = i * 4 + j, i * 4 + (j + 1) % 4; T += [[a, a + 4, b], [b, a + 4, b + 4]]
        V, N, C, T = np.array(V), np.array(N), np.array(C), np.array(T)
        if np.einsum("ij,ij->i", np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), N[T].sum(1)).mean() < 0: T = T[:, ::-1]
        self.roh(V, T, N, C, gelenk, flaeche)
        if beide: M = np.array([-1.0, 1, 1]); self.roh(V * M, T[:, ::-1], N * M, C, gegen(gelenk), flaeche)

    def verpacken(self):
        alle = [f.bauen() for f in self.formen]
        ganz = lambda P: np.min([f(P) for f in self.formen], 0)
        for i, (V, T, N, C, G, F) in enumerate(alle):
            h = 0.42 + 0.58 * sdf.verschattung(ganz, V, N, (0.015, 0.04, 0.08))
            alle[i] = (V, T, N, C * h[:, None], G, F)
        alle += self.fertig
        n = 0; TT = []
        for a in alle: TT.append(a[1] + n); n += len(a[0])
        V, N, C, G, F = [np.concatenate([a[i] for a in alle]) for i in (0, 2, 3, 4, 5)]; T = np.concatenate(TT)
        benutzt = np.unique(T); neu = np.full(len(V), -1); neu[benutzt] = np.arange(len(benutzt)); V, N, C, G, F, T = V[benutzt], N[benutzt], C[benutzt], G[benutzt], F[benutzt], neu[T]
        o = np.argsort(-G, 1)[:, :3]; w = np.take_along_axis(G, o, 1); w[w < 0.08 * w[:, :1]] = 0; w = np.round(w / w.sum(1, keepdims=True) * 255).astype(int); w[:, 0] += 255 - w.sum(1)
        m, s = (V.min(0) + V.max(0)) / 2, (V.max(0) - V.min(0)).max() / 2
        return {"n": len(V), "t": len(T), "m": [round(float(a), 4) for a in m], "s": round(float(s), 5),
                "gelenke": [[k, e, *[round(float(a), 4) for a in p]] for k, (e, p) in self.gelenke.items()],
                "pos": b64(np.round((V - m) / s * 32767).astype("<i2")), "nor": b64(np.round(N * 127).astype("i1")), "col": b64(np.round(np.clip(C, 0, 1) * 255).astype("u1")),
                "fl": b64(F.astype("u1")), "kn": b64(o.astype("u1")), "ge": b64(w.astype("u1")), "idx": b64(T.astype("<u2"))}


# ---------- Fellzeichnung ----------

def fell(saat=1, staerke=0.10, f=34, bauch=None, hoch=None):
    """Leichte Strähnen im Fell, auf Wunsch heller Bauch (Farbe, Höhe)."""
    def fn(V, N, C):
        s = rausch(V * np.array([1.6, 1, 0.55]), f, saat); C = C * (1 + staerke * s[:, None])
        if bauch: t = stufe(-N[:, 1], 0.15, 0.75)[:, None] * (V[:, 1:2] < hoch); C = C * (1 - t) + rgb(bauch) * t
        return C * (0.94 + 0.12 * stufe(N[:, 1], -0.2, 1))[:, None]
    return fn


# ---------- Die Tiere ----------

def hase():
    t = Tier(); A, B, H, R = "#a8835a", "#8c6842", "#ecdcc0", "#d98a86"
    t.gelenk("rumpf", None, 0, .28, -.08).gelenk("brust", "rumpf", 0, .34, .1).gelenk("kopf", "brust", 0, .47, .2).gelenk("schwanz", "rumpf", 0, .33, -.28)
    t.gelenk("ohr_p", "kopf", .05, .67, .2).gelenk("ohr2_p", "ohr_p", .085, .85, .15).gelenk("hbein_p", "rumpf", .13, .25, -.1).gelenk("hfuss_p", "hbein_p", .155, .07, -.17).gelenk("vbein_p", "brust", .085, .28, .16)
    f = t.form(2100, farbe=fell(2, .13, bauch=H, hoch=.3))
    f.ell("rumpf", A, (0, .29, -.09), (.185, .2, .22), .05).ell("brust", A, (0, .34, .1), (.14, .17, .15), .06).ell("hbein_p", B, (.135, .21, -.1), (.085, .145, .15), .025, (-20, 0, 0), True)
    f.keg("hfuss_p", A, (.155, .05, -.18), (.16, .038, .07), .045, .043, .03, True).keg("vbein_p", A, (.08, .27, .16), (.09, .05, .23), .05, .034, .04, True).ell("vbein_p", H, (.09, .034, .25), (.04, .034, .055), .02, None, True)
    f.ell("kopf", A, (0, .555, .23), (.128, .125, .145), .05).ell("kopf", H, (.042, .5, .34), (.055, .05, .055), .03, None, True).ell("kopf", A, (0, .55, .33), (.052, .06, .07), .03).ell("kopf", H, (0, .452, .325), (.04, .028, .045), .02)
    f.ell("kopf", B, (.068, .628, .3), (.055, .02, .035), .018, (10, 20, 26), True)                                        # zornige Stirn
    f.zug("ohr_p", A, [[.05, .64, .2, .04], [.062, .74, .185, .056], [.078, .84, .16, .058]], .02, beide=True).zug("ohr2_p", A, [[.078, .83, .16, .058], [.098, .94, .125, .042], [.118, 1.02, .1, .012]], .02, beide=True)
    f.ab(lambda P: np.minimum(sdf.kegel(P * [1, 1, 1], (.068, .7, .245), (.092, .93, .185), .018, .02), sdf.kegel(P * [-1, 1, 1], (.068, .7, .245), (.092, .93, .185), .018, .02)), .02)
    for x, y, z, l in ((0, .4, .23, .09), (.045, .42, .215, .075), (-.045, .42, .215, .075)): f.zug("brust", H, [[x, y, z, .04], [x * 1.1, y - l * .6, z + .035, .028], [x * 1.2, y - l * 1.25, z + .03, .004]], .02)
    f.ell("schwanz", "#fbf6ea", (0, .35, -.31), (.075, .08, .07), .015)
    n = t.form(110, .006, "haut"); n.ell("kopf", R, (0, .553, .398), (.024, .018, .014), .005)
    z = t.form(120, .006, "horn"); z.quad("kopf", "#fffaf0", (.013, .447, .367), (.011, .026, .006), 0, .004, None, True)
    for s in (1, -1):
        for a, l in ((.02, 1), (-.03, .9), (-.08, .8)): t.blatt("kopf", [[s * .07, .505, .375, .0022], [s * (.07 + .09 * l), .505 + a * .6, .36, .0018], [s * (.07 + .17 * l), .5 + a * 1.2, .32, .0005]], "#f4ecdc", dicke=.0015)
    t.auge("kopf", (.078, .578, .312), .036, (.55, .02, .85), "#c01c22", "#f7e6d8", winkel=66)
    return t


def ratte():
    t = Tier(); A, B, H, R = "#6e5d58", "#54433f", "#a8948a", "#d8938c"
    t.gelenk("rumpf", None, 0, .2, -.1).gelenk("brust", "rumpf", 0, .2, .08).gelenk("kopf", "brust", 0, .235, .2).gelenk("kiefer", "kopf", 0, .205, .28)
    t.gelenk("schwanz1", "rumpf", 0, .16, -.29).gelenk("schwanz2", "schwanz1", 0, .11, -.45).gelenk("schwanz3", "schwanz2", 0, .07, -.61).gelenk("schwanz4", "schwanz3", 0, .06, -.77)
    t.gelenk("ohr_p", "kopf", .07, .32, .215).gelenk("vbein_p", "brust", .085, .15, .13).gelenk("hbein_p", "rumpf", .11, .16, -.14)
    f = t.form(1900, farbe=fell(5, .16, 42, bauch=H, hoch=.16))
    f.ell("rumpf", A, (0, .215, -.12), (.15, .155, .2), .05).ell("brust", A, (0, .2, .08), (.115, .12, .15), .05).keg("kopf", A, (0, .25, .21), (0, .222, .4), .098, .042, .04).ell("kopf", H, (.035, .205, .37), (.034, .03, .05), .02, None, True)
    f.zug("rumpf", B, [[0, .33, .02, .03], [0, .385, -.1, .035], [0, .33, -.26, .02]], .04)
    for z, h in ((-.02, .36), (-.09, .385), (-.16, .375)): f.zug("rumpf", B, [[0, h - .03, z, .03], [0, h + .015, z - .05, .018], [0, h + .035, z - .1, .003]], .015)
    f.ell("hbein_p", A, (.11, .13, -.13), (.06, .1, .1), .03, None, True).keg("hbein_p", R, (.125, .04, -.15), (.135, .022, -.02), .028, .02, .015, True).keg("vbein_p", A, (.085, .16, .13), (.095, .05, .17), .042, .024, .03, True).ell("vbein_p", R, (.097, .022, .2), (.026, .02, .042), .015, None, True)
    f.ell("ohr_p", A, (.098, .355, .2), (.066, .072, .02), .012, (-12, 28, -18), True)
    f.ell("kopf", B, (.05, .318, .285), (.036, .014, .028), .012, (12, 15, 30), True)
    f.zug("schwanz1", R, [[0, .19, -.27, .05], [0, .13, -.38, .031], [0, .1, -.46, .027]], .03).zug("schwanz2", R, [[0, .1, -.46, .027], [0, .08, -.54, .024], [0, .06, -.62, .021]], .008)
    f.zug("schwanz3", R, [[0, .06, -.62, .021], [0, .055, -.7, .018], [0, .06, -.78, .015]], .008).zug("schwanz4", R, [[0, .06, -.78, .015], [0, .075, -.86, .012], [0, .11, -.94, .005]], .008)
    o = t.form(150, .008, "haut"); o.ell("ohr_p", R, (.104, .355, .215), (.047, .052, .012), 0, (-12, 28, -18), True)
    n = t.form(90, .006, "haut"); n.ell("kopf", R, (0, .232, .445), (.024, .02, .02), 0)
    k = t.form(130, .007); k.keg("kiefer", H, (0, .19, .3), (0, .18, .385), .03, .015, .01)
    z = t.form(140, .005, "horn"); z.keg("kopf", "#f0dc9c", (.009, .2, .415), (.008, .15, .418), .0095, .005, 0, True)
    for s in (1, -1):
        for a in (.03, 0, -.03): t.blatt("kopf", [[s * .035, .218, .41, .002], [s * .11, .22 + a, .4, .0016], [s * .19, .21 + a * 2, .36, .0005]], "#cdbfb4", dicke=.0015)
    t.auge("kopf", (.052, .293, .305), .026, (.62, .22, .75), "#ff5a28", "#ff9a50", "#2a0404", glut=True, winkel=70)
    return t


def vogel():
    t = Tier(); A, B, S = "#2c3350", "#1c2036", "#4a5c94"
    t.gelenk("rumpf", None, 0, 0, 0).gelenk("kopf", "rumpf", 0, .09, .17).gelenk("schnabel", "kopf", 0, .105, .33).gelenk("schwanz", "rumpf", 0, .02, -.2)
    t.gelenk("fl_p", "rumpf", .08, .06, .06).gelenk("fl2_p", "fl_p", .36, .09, .08).gelenk("fuss_p", "rumpf", .055, -.09, -.04)
    f = t.form(1100, farbe=fell(7, .2, 46))
    f.ell("rumpf", A, (0, 0, -.01), (.125, .12, .22), .05, (8, 0, 0)).ell("rumpf", A, (0, .04, .11), (.1, .1, .1), .05).ell("kopf", A, (0, .13, .23), (.098, .095, .11), .045)
    f.ell("kopf", B, (.05, .185, .29), (.045, .016, .036), .014, (12, 18, 24), True)
    for x in (-.03, 0, .03): f.zug("kopf", S, [[x, .2, .2, .03], [x * 1.4, .25, .12, .02], [x * 2, .27 - abs(x), .04, .003]], .015)
    for x, y in ((0, .0), (.035, .02), (-.035, .02)): f.zug("rumpf", S, [[x, .05 + y, .2, .035], [x * 1.3, -.02 + y, .22, .024], [x * 1.4, -.09 + y, .19, .003]], .015)
    f.keg("fl_p", A, (.08, .06, .06), (.36, .09, .08), .045, .028, .03, True).keg("fl2_p", A, (.36, .09, .08), (.56, .09, .0), .028, .014, .01, True)
    s = t.form(260, .008, "horn"); s.zug("kopf", "#e8a028", [[0, .14, .3, .042], [0, .138, .38, .03], [0, .105, .455, .007]], .01)
    u = t.form(120, .008, "horn"); u.zug("schnabel", "#c47c1c", [[0, .098, .31, .026], [0, .092, .37, .018], [0, .092, .42, .005]], .01)
    k = t.form(220, .008, "horn")
    for dx in (-.022, 0, .022): k.keg("fuss_p", "#c47c1c", (.055, -.13, -.05), (.055 + dx, -.175, .0), .009, .005, .006, True)
    k.keg("fuss_p", "#c47c1c", (.055, -.09, -.05), (.055, -.14, -.05), .013, .009, .006, True)
    # Schwungfedern: außen am Unterarm, innen am Oberarm; darüber eine Reihe Deckfedern
    for i in range(6):
        a = math.radians(-6 - i * 15); l = .36 - i * .022; x, z = .54 - i * .03, .0 + i * .012
        t.blatt("fl2_p", [[x, .09 - i * .003, z, .016], [x + math.cos(a) * l * .55, .092, z + math.sin(a) * l * .55, .03], [x + math.cos(a) * l, .085, z + math.sin(a) * l, .008]], A, B, beide=True, kiel=S)
    for i in range(6):
        x = .36 - i * .05; t.blatt("fl_p", [[x, .08 - i * .006, .06, .02], [x + .015, .075 - i * .004, -.09, .034], [x + .01 - i * .006, .066 - i * .004, -.22 + i * .008, .012]], A, B, beide=True, kiel=S)
    for i in range(5):
        x = .5 - i * .085; t.blatt("fl2_p" if i < 2 else "fl_p", [[x, .112 - i * .003, .055, .022], [x + .012, .114 - i * .004, -.02, .034], [x + .02, .1 - i * .004, -.09, .012]], S, A, beide=True)
    for i in range(-2, 3): t.blatt("schwanz", [[i * .018, .03, -.19, .018], [i * .055, .035 - abs(i) * .004, -.33, .034], [i * .085, .03, -.46 + abs(i) * .025, .014]], A, B, kiel=S)
    t.auge("kopf", (.062, .155, .29), .027, (.66, .08, .74), "#ffc21c", "#ffe27a", glut=True, winkel=72)
    return t


def schildkroete():
    t = Tier(); H, HD, P, PD, S = "#93aa62", "#76904a", "#7a5c34", "#4a3520", "#c89a54"
    t.gelenk("rumpf", None, 0, .2, 0).gelenk("panzer", "rumpf", 0, .2, 0).gelenk("hals", "rumpf", 0, .2, .32).gelenk("kopf", "hals", 0, .27, .47).gelenk("kiefer", "kopf", 0, .25, .52).gelenk("schwanz", "rumpf", 0, .13, -.42)
    t.gelenk("vbein_p", "rumpf", .24, .16, .25).gelenk("hbein_p", "rumpf", .24, .16, -.25)
    f = t.form(1100, farbe=lambda V, N, C: C * (1 + .16 * np.sign(rausch(V, 46, 3) - .35) * (N[:, 1] > -.2))[:, None], flaeche="haut")
    f.ell("rumpf", "#cdb878", (0, .17, 0), (.31, .1, .38), .03).keg("hals", H, (0, .19, .3), (0, .26, .46), .075, .062, .04).ell("kopf", H, (0, .3, .53), (.098, .092, .125), .04).ell("kopf", "#b8c884", (0, .27, .6), (.066, .045, .06), .02)
    f.ell("kopf", HD, (.05, .37, .575), (.045, .017, .04), .014, (12, 14, 26), True)
    f.keg("vbein_p", H, (.22, .17, .23), (.33, .06, .3), .075, .058, .04, True).ell("vbein_p", HD, (.345, .04, .325), (.065, .04, .07), .025, None, True).keg("hbein_p", H, (.22, .16, -.24), (.31, .06, -.3), .075, .058, .04, True).ell("hbein_p", HD, (.32, .04, -.3), (.06, .04, .07), .025, None, True).keg("schwanz", H, (0, .14, -.38), (0, .08, -.52), .045, .008, .03)
    # Panzer: Kuppel mit Hornschilden (Zellen um feste Mittelpunkte), dazwischen Rillen
    M = [(0, .3), (0, .1), (0, -.1), (0, -.3)] + [(s * .21, z) for s in (1, -1) for z in (.22, .02, -.18)] + [(s * .4 * math.cos(a), .47 * math.sin(a)) for s in (1, -1) for a in np.radians([-72, -42, -14, 14, 42, 72])] + [(0, .5), (0, -.5)]
    M = np.array(M)
    def zellen(V):
        q = V[:, [0, 2]] * (1 + .55 * np.clip(V[:, 1:2] - .3, 0, 1)); d = np.sort(np.linalg.norm(q[:, None] - M[None], axis=2), 1); return d[:, 1] - d[:, 0], np.argmin(np.linalg.norm(q[:, None] - M[None], axis=2), 1), d[:, 0]
    def farbe(V, N, C):
        g, nr, d = zellen(V); r = np.random.default_rng(4).uniform(.82, 1.18, len(M))[nr]
        C = rgb(P) * r[:, None]; m = stufe(.09 - d, 0, .07)[:, None]; C = C * (1 - m * .8) + rgb(S) * m * .8; ri = np.exp(-(((d * 38) % 1) - .5) ** 2 * 18)[:, None]; C = C * (1 - .14 * ri)
        k = np.exp(-g / .013)[:, None]; C = C * (1 - k) + rgb(PD) * k; m = stufe(.2 - V[:, 1], -.012, .02)[:, None]; return C * (1 - m) + rgb("#a88a50") * m
    p = t.form(1250, farbe=farbe, flaeche="horn", relief=lambda V: .017 * np.exp(-zellen(V)[0] / .015) * (V[:, 1] > .2) - .012 * stufe(.1 - zellen(V)[2], 0, .1))
    p.ell("panzer", P, (0, .2, 0), (.385, .3, .455), 0).ab(lambda P_: P_[:, 1] - .17, .02); p._plus(lambda P_: sdf.torus(P_, (0, .195, 0), .4, .032, None, (1, 1, 1.17)), (-.45, .15, -.52), (.45, .25, .52), "panzer", P, .02, False)
    # Muscheln und Koralle auf dem Rücken: Sie lebt am Meer
    m = t.form(330, .009, "horn"); c = "#e8745c"
    m.keg("panzer", c, (-.14, .43, -.12), (-.17, .56, -.14), .028, .02, .02).keg("panzer", c, (-.165, .52, -.135), (-.24, .61, -.16), .018, .011, .015).keg("panzer", c, (-.165, .53, -.135), (-.13, .64, -.15), .018, .01, .015).keg("panzer", c, (-.15, .47, -.125), (-.1, .54, -.08), .017, .01, .015)
    for x, y, z, r in ((.17, .42, .1, .035), (.22, .37, .17, .026), (.13, .46, .03, .022)): m.keg("panzer", "#eadfcb", (x, y - .01, z), (x * 1.12, y + r, z * 1.1), r, r * .45, .01)
    k = t.form(90, .008, "haut"); k.ell("kiefer", "#a8bc74", (0, .238, .58), (.055, .02, .055), .01)
    n = t.form(170, .007, "horn")
    for i in (-1, 0, 1): n.keg("vbein_p", "#efe4c4", (.345 + i * .032, .03, .375), (.35 + i * .038, .014, .41), .014, .005, 0, True); n.keg("hbein_p", "#efe4c4", (.32 + i * .03, .028, -.25), (.325 + i * .036, .013, -.215), .013, .005, 0, True)
    t.auge("kopf", (.066, .325, .592), .032, (.62, .06, .78), "#d8a024", "#f6efd8", winkel=64)
    return t


def spinne():
    t = Tier(); A, B, L, G = "#6a4f78", "#4a365a", "#84659a", "#9af04a"
    t.gelenk("rumpf", None, 0, .31, .08).gelenk("hinter", "rumpf", 0, .34, -.06).gelenk("zange_p", "rumpf", .045, .27, .24)
    bein = []
    for i in range(4):
        w = math.radians([52, 16, -20, -56][i]); hx, hz = .1, .19 - i * .085; kx, kz = hx + math.cos(w) * .25, hz + math.sin(w) * .25; fx, fz = hx + math.cos(w) * .5, hz + math.sin(w) * .52
        t.gelenk(f"bein{i}_p", "rumpf", hx, .3, hz).gelenk(f"knie{i}_p", f"bein{i}_p", kx, .53, kz); bein.append((hx, hz, kx, kz, fx, fz))
    def zeichnung(V, N, C):
        return C * (1 + .15 * rausch(V, 50, 9))[:, None]
    f = t.form(1900, farbe=zeichnung, schaerfe=.008)
    f.ell("rumpf", L, (0, .31, .12), (.125, .1, .15), .03).ell("hinter", A, (0, .39, -.24), (.2, .19, .25), .03, (-14, 0, 0)).keg("hinter", B, (0, .36, -.46), (0, .33, -.52), .045, .015, .03)
    for i, (hx, hz, kx, kz, fx, fz) in enumerate(bein):
        f.keg(f"bein{i}_p", A, (hx * .8, .3, hz), (kx, .53, kz), .036, .025, .02, True).ell(f"knie{i}_p", L, (kx, .53, kz), (.031, .031, .031), .012, None, True)
        mx, mz = (kx + fx) / 2, (kz + fz) / 2; f.keg(f"knie{i}_p", B, (kx, .53, kz), (mx + .02, .26, mz), .024, .017, .01, True).keg(f"knie{i}_p", "#9a74ac", (mx + .02, .26, mz), (fx, .008, fz), .017, .006, .006, True)
    for x, y, z in ((0, .56, -.2), (.07, .54, -.16), (-.07, .54, -.16), (0, .55, -.32), (.09, .5, -.32), (-.09, .5, -.32)): f.zug("hinter", L, [[x, y, z, .018], [x * 1.15, y + .035, z - .03, .01], [x * 1.3, y + .06, z - .07, .002]], .012, 5)
    # Leuchtende Rune auf dem Hinterleib: Raute und Winkel, dicht über der Oberfläche
    def oben(x, z_): y = 0; q = sdf.drehen(np.array([[x, .7 - i * .004, z_] for i in range(90)]), (0, .39, -.24), (-14, 0, 0)) / v(.2, .19, .25); y = .7 - .004 * int(np.argmax(np.linalg.norm(q, axis=1) < 1)); return (x, y + .004, z_)
    u = t.form(420, .006, "glut")
    for zug in ([(0, -.1), (.07, -.2), (0, -.3), (-.07, -.2), (0, -.1)], [(-.06, -.31), (0, -.39), (.06, -.31)], [(0, -.17), (0, -.23)]):
        q = [oben(a[0] + (b[0] - a[0]) * i / 4, a[1] + (b[1] - a[1]) * i / 4) for a, b in zip(zug[:-1], zug[1:]) for i in range(4)] + [oben(*zug[-1])]
        for a, b in zip(q[:-1], q[1:]): u.keg("hinter", G, a, b, .0085, .0085, .004)
    z = t.form(190, .007, "horn"); z.keg("zange_p", "#5a2a3a", (.042, .27, .24), (.05, .23, .3), .028, .02, .01, True).zug("zange_p", "#e8d8b0", [[.05, .225, .3, .014], [.045, .17, .315, .009], [.028, .135, .295, .002]], .004, 5, True)
    for x, y, zz, r in ((.036, .345, .255, .027), (.083, .35, .212, .02), (.03, .392, .222, .016), (.07, .39, .185, .013)): t.auge("rumpf", (x, y, zz), r, (x * 5, .35, .85), "#ff3048", "#ff8a80", "#4a0010", glut=True, winkel=80, seg=10)
    return t


def eisfuchs():
    t = Tier(); A, B, H, E = "#dfeaf6", "#a9c3de", "#ffffff", "#8fd8ff"
    t.gelenk("rumpf", None, 0, .4, -.12).gelenk("brust", "rumpf", 0, .41, .1).gelenk("kopf", "brust", 0, .56, .24).gelenk("kiefer", "kopf", 0, .53, .34).gelenk("ohr_p", "kopf", .07, .71, .25)
    t.gelenk("schwanz1", "rumpf", 0, .43, -.32).gelenk("schwanz2", "schwanz1", 0, .4, -.48).gelenk("schwanz3", "schwanz2", 0, .42, -.66)
    t.gelenk("vbein_p", "brust", .085, .36, .15).gelenk("vfuss_p", "vbein_p", .09, .19, .14).gelenk("hbein_p", "rumpf", .1, .38, -.22).gelenk("hfuss_p", "hbein_p", .11, .2, -.29)
    f = t.form(2300, farbe=lambda V, N, C: C * (1 + .06 * rausch(V * [1.5, 1, .6], 40, 11))[:, None])
    f.ell("rumpf", A, (0, .4, -.13), (.135, .135, .2), .05).ell("brust", A, (0, .41, .09), (.13, .15, .15), .05).keg("brust", A, (0, .46, .15), (0, .57, .24), .1, .085, .05).ell("kopf", A, (0, .6, .28), (.118, .1, .11), .04).keg("kopf", H, (0, .57, .34), (0, .545, .47), .06, .026, .03).ell("kopf", H, (.075, .56, .28), (.06, .05, .06), .03, None, True)
    f.zug("kopf", H, [[.1, .57, .27, .04], [.15, .54, .22, .024], [.19, .5, .17, .003]], .02, beide=True).ell("kopf", B, (.054, .665, .345), (.042, .014, .034), .012, (12, 18, 30), True)
    f.keg("ohr_p", A, (.07, .68, .25), (.1, .83, .22), .046, .008, .02, True)
    for x, y, z in ((0, .48, .24), (.05, .47, .22), (-.05, .47, .22), (.03, .4, .23), (-.03, .4, .23)): f.zug("brust", H, [[x, y, z, .045], [x * 1.2, y - .07, z + .025, .028], [x * 1.3, y - .15, z, .003]], .02)
    f.keg("vbein_p", A, (.08, .37, .14), (.09, .19, .14), .058, .034, .04, True).keg("vfuss_p", B, (.09, .19, .14), (.092, .05, .16), .032, .025, .02, True).ell("vfuss_p", B, (.093, .03, .185), (.036, .03, .055), .02, None, True)
    f.ell("hbein_p", A, (.1, .33, -.2), (.065, .12, .1), .04, None, True).keg("hbein_p", A, (.105, .28, -.2), (.11, .2, -.29), .05, .03, .03, True).keg("hfuss_p", B, (.11, .2, -.29), (.112, .05, -.25), .028, .024, .02, True).ell("hfuss_p", B, (.113, .03, -.22), (.034, .03, .055), .02, None, True)
    f.zug("schwanz1", A, [[0, .43, -.3, .05], [0, .4, -.4, .075], [0, .4, -.5, .098]], .03).zug("schwanz2", A, [[0, .4, -.5, .098], [0, .41, -.6, .108], [0, .43, -.68, .098]], .02).zug("schwanz3", H, [[0, .43, -.68, .098], [0, .47, -.78, .068], [0, .54, -.89, .006]], .02)
    for x, y, z in ((.06, .47, -.6), (-.06, .47, -.6), (.07, .38, -.62), (-.07, .38, -.62)): f.zug("schwanz2", B, [[x, y, z, .04], [x * 1.5, y + .01, z - .08, .024], [x * 1.7, y + .03, z - .16, .003]], .02)
    o = t.form(90, .008, "haut"); o.keg("ohr_p", "#8fa8d0", (.076, .7, .278), (.098, .79, .25), .022, .006, 0, True)
    n = t.form(90, .007, "haut"); n.ell("kopf", "#26324a", (0, .558, .495), (.024, .019, .018), 0)
    k = t.form(110, .008); k.keg("kiefer", H, (0, .515, .35), (0, .512, .44), .03, .014, .01)
    z = t.form(90, .005, "horn"); z.keg("kopf", "#ffffff", (.018, .53, .445), (.019, .492, .45), .008, .002, 0, True)
    # Eiskristalle entlang des Rückens (scharfkantig, sechs Seiten)
    for g, c, r, l, n_ in (("brust", (0, .52, .06), .036, .15, (0, 1, -.45)), ("brust", (.055, .5, .03), .026, .1, (.5, 1, -.5)), ("brust", (-.055, .5, .03), .026, .1, (-.5, 1, -.5)), ("rumpf", (0, .51, -.07), .04, .17, (0, 1, -.6)), ("rumpf", (.06, .49, -.13), .028, .11, (.5, 1, -.6)), ("rumpf", (-.06, .49, -.13), .028, .11, (-.5, 1, -.6)), ("rumpf", (0, .5, -.21), .034, .13, (0, 1, -.8)), ("schwanz1", (0, .46, -.38), .025, .09, (0, 1, -.7))):
        kristall(t, g, c, r, l, n_, "#5ab0ea", "#dff8ff")
    t.auge("kopf", (.06, .627, .355), .027, (.6, .06, .8), "#2aa0ff", "#c8f0ff", "#04142a", schlitz=True, glut=True, winkel=74)
    return t


def kristall(t, gelenk, c, r, l, n, unten, oben):
    n = v(*n) / np.linalg.norm(n); x = np.cross(n, [0, 0, 1.0]); x /= np.linalg.norm(x); y = np.cross(n, x); c = v(*c); V, N, C, T = [], [], [], []
    for i in range(6):
        a, b = i / 6 * 2 * math.pi, (i + 1) / 6 * 2 * math.pi; e = lambda w, h, k: c + (math.cos(w) * x + math.sin(w) * y) * r * k + n * l * h
        nn = math.cos((a + b) / 2) * x + math.sin((a + b) / 2) * y; o = len(V); hell = .8 + .35 * ((i * 5) % 6) / 6
        V += [e(a, -.25, .8), e(b, -.25, .8), e(b, .6, 1), e(a, .6, 1), c + n * l]; N += [nn, nn, nn + n * .3, nn + n * .3, nn + n * .5]; C += [np.clip(rgb(f) * hell, 0, 1) for f in (unten, unten, oben, oben, oben)]
        T += [[o, o + 1, o + 2], [o, o + 2, o + 3], [o + 3, o + 2, o + 4]]
    V, N = np.array(V), np.array(N); N /= np.linalg.norm(N, axis=1)[:, None]; T = np.array(T)
    if np.einsum("ij,ij->i", np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), N[T].sum(1)).mean() < 0: T = T[:, ::-1]
    t.roh(V, T, N, np.array(C), gelenk, "eis")


def goblin():
    t = Tier(); H, HD, HH, L, LD, HO = "#7f9c45", "#5f7c30", "#a3b862", "#6e4526", "#472a16", "#7c5732"
    t.gelenk("becken", None, 0, .4, 0).gelenk("rumpf", "becken", 0, .47, 0).gelenk("kopf", "rumpf", 0, .78, .07).gelenk("kiefer", "kopf", 0, .83, .13).gelenk("ohr_p", "kopf", .16, .94, .06)
    t.gelenk("arm_p", "rumpf", .19, .7, .02).gelenk("ell_p", "arm_p", .3, .53, .01).gelenk("bein_p", "becken", .095, .39, 0).gelenk("knie_p", "bein_p", .125, .23, .04)
    def haut(V, N, C): return C * (1 + .1 * rausch(V, 30, 21) - .22 * (rausch(V, 60, 5) > .72))[:, None]
    f = t.form(2300, farbe=haut, flaeche="haut")
    f.ell("rumpf", HH, (0, .53, .035), (.17, .16, .15), .05).ell("rumpf", H, (0, .66, -.015), (.18, .12, .13), .05).ell("rumpf", H, (0, .74, -.03), (.12, .07, .09), .05).ell("becken", H, (0, .42, 0), (.14, .09, .12), .04)
    f.keg("kopf", H, (0, .76, .03), (0, .86, .08), .07, .08, .04).ell("kopf", H, (0, .95, .08), (.17, .14, .155), .04).ell("kopf", H, (0, .87, .13), (.13, .075, .11), .035).ell("kopf", HH, (.085, .9, .19), (.05, .035, .04), .025, None, True)
    f.zug("kopf", HD, [[0, .95, .2, .032], [0, .93, .285, .033], [0, .885, .325, .022], [0, .86, .315, .01]], .02).ell("kopf", HD, (.027, .905, .27), (.022, .018, .024), .012, None, True)
    f.ell("kopf", HD, (.07, 1.0, .205), (.066, .022, .035), .02, (8, 14, 26), True)
    f.ell("ohr_p", H, (.25, .97, .045), (.115, .056, .026), .025, (0, 14, 22), True).keg("ohr_p", H, (.3, .985, .035), (.41, 1.05, .0), .03, .005, .02, True)
    f.keg("arm_p", H, (.17, .69, .015), (.3, .53, .01), .056, .04, .04, True).keg("ell_p", H, (.3, .53, .01), (.35, .35, .07), .042, .036, .02, True).ell("ell_p", HD, (.355, .3, .09), (.045, .05, .045), .02, None, True)
    f.keg("bein_p", H, (.09, .38, 0), (.125, .22, .035), .068, .046, .04, True).keg("knie_p", H, (.125, .22, .035), (.13, .07, .0), .045, .034, .02, True).keg("knie_p", HD, (.13, .035, -.02), (.145, .03, .12), .042, .038, .02, True)
    f.ab(lambda P: np.minimum(sdf.ellipsoid(P, (.235, .972, .075), (.075, .03, .022), (0, 14, 22)), sdf.ellipsoid(P * [-1, 1, 1], (.235, .972, .075), (.075, .03, .022), (0, 14, 22))), .015)
    for i in range(4): f.keg("ell_p", HD, (.33 + i * .016, .28, .115), (.325 + i * .018, .255, .1), .016, .014, .008, True)
    g = t.form(230, .009, "haut"); g.ell("kiefer", H, (0, .815, .16), (.1, .03, .085), .02)
    z = t.form(220, .006, "horn"); z.zug("kiefer", "#f6ecc8", [[.055, .83, .225, .014], [.06, .865, .235, .01], [.062, .895, .228, .002]], .003, 5, True).keg("kiefer", "#e8dcae", (.02, .835, .238), (.02, .856, .24), .009, .003, 0, True)
    for i in (-1, 0, 1): z.keg("knie_p", "#e8dcae", (.143 + i * .026, .03, .15), (.146 + i * .028, .018, .175), .012, .004, 0, True)
    # Kleidung: Schurz aus Lederlappen, Gürtel, Schulterriemen mit Nieten
    k = t.form(700, .010, "haut", farbe=fell(31, .14, 26))
    for i in range(9): a = i / 9 * 2 * math.pi; x, zz = math.sin(a), math.cos(a); k.zug("becken", L if i % 2 else LD, [[x * .12, .43, zz * .11, .05], [x * .165, .34, zz * .15, .045], [x * .175, .25 + .02 * (i % 3), zz * .16, .02]], .008, 5)
    k._plus(lambda P: sdf.torus(P, (0, .435, .005), .15, .02, None, (1, 1, .92)), (-.18, .4, -.17), (.18, .47, .17), "becken", LD, .004, False)
    k._plus(lambda P: np.maximum(sdf.torus(P, (0, .6, .005), .185, .018, (6, 0, 46), (1, 1, .84)), -9), (-.22, .4, -.2), (.22, .8, .2), "rumpf", LD, .004, False)
    m = t.form(230, .008, "metall"); m.ell("becken", "#d0b060", (0, .435, .15), (.034, .03, .014), 0); m.ell("arm_p", "#8a8f9c", (.215, .73, .0), (.085, .055, .08), .0, (0, 0, -28))
    for a in (.0, .8, -.8): m.keg("arm_p", "#c8ccd6", (.215 + .03 * math.cos(a), .775, .01 + .05 * math.sin(a)), (.245 + .05 * math.cos(a), .835, .01 + .08 * math.sin(a)), .014, .002, .004)
    # Keule in der Hand
    q = t.form(420, .009, "haut", farbe=fell(8, .2, 60)); q.zug("ell_p", HO, [[.345, .19, -.02, .02], [.355, .3, .1, .022], [.37, .42, .24, .035], [.385, .53, .37, .062], [.39, .58, .43, .055]], .01, 9)
    s = t.form(200, .007, "metall")
    for c, d in (((.385, .56, .4), (0, .07, .03)), ((.385, .53, .37), (.085, .01, -.01)), ((.385, .52, .38), (-.085, .0, 0)), ((.38, .47, .32), (.05, .05, -.05)), ((.385, .58, .42), (-.04, .03, .08)), ((.385, .5, .36), (.0, -.07, .05))): s.keg("ell_p", "#c8ccd6", c, tuple(np.array(c) + np.array(d) * 1.25), .018, .002, 0)
    t.auge("kopf", (.066, .965, .205), .034, (.38, .02, .92), "#ffb81c", "#fff0b0", "#200c04", schlitz=True, winkel=70)
    return t


TIERE = {"hase": hase, "ratte": ratte, "vogel": vogel, "schildkroete": schildkroete, "spinne": spinne, "eisfuchs": eisfuchs, "goblin": goblin}


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if argv[:1] == ["teile"]:
        os.makedirs(argv[1], exist_ok=True)
        for n in argv[2:]:
            t0 = time.time(); d = TIERE[n]().verpacken(); json.dump(d, open(f"{argv[1]}/{n}.json", "w"))
            print(f"{n:14} {d['n']:6} Ecken {d['t']:6} Dreiecke {len(d['gelenke']):3} Gelenke {time.time() - t0:5.1f} s", flush=True)
    if argv[:1] in (["export"], ["packen"]):
        ordner = argv[2] if len(argv) > 2 else "/tmp/eldoria_tiere"; namen = list(TIERE)
        if argv[0] == "export":
            pr = [subprocess.Popen([sys.executable, os.path.abspath(__file__), "--", "teile", ordner, *namen[i::4]]) for i in range(4)]
            if any([p.wait() for p in pr]): sys.exit("Ein Tier ist fehlgeschlagen.")
        with open(argv[1], "w") as f:
            f.write("// Erzeugt von tools/blender/tiere.py – nicht von Hand ändern.\n// Die kleinen Gegner: je Tier ein Netz mit Gelenken.\n")
            f.write(f"export const FLAECHEN = {json.dumps(FLAECHEN)};\nexport const TIERE = {{\n" + ",\n".join(f"{n}: " + open(f"{ordner}/{n}.json").read().replace(", ", ",").replace(": ", ":") for n in namen) + "\n};\n")
        print("geschrieben:", argv[1], os.path.getsize(argv[1]) // 1024, "KB")


if __name__ == "__main__": main()
