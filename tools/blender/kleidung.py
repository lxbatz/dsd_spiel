"""
Körper, Kleidung und Ausrüstung für Eldoria: Tunika, Robe, Kleid, Schürzen, Harnisch, Kapuze, Zauberhut, Stäbe, Buch, Laute … Koordinaten der Haut: Figur in Ruhe, Füße bei y = 0, Arme leicht abgespreizt.
Die Gelenke liegen genau dort, wo das Spiel sie hat (figuren.js): Hüfte 0.86, Knie 0.48, Schulter 1.40, Ellbogen 1.13.
"""
import math
import numpy as np
import sdf
from sdf import Feld, v, stufe, smin, smax, kurve
from koepfe import Halb, AUGE, AUGE_R

TH = 0.1                                                          # Arme: 0.1 rad abgespreizt, Unterarm 0.18 rad gebeugt
SCH = v(0.27, 1.40, 0)
ELL = SCH + 0.27 * v(math.sin(TH), -math.cos(TH), 0)
RI = v(math.cos(0.18) * math.sin(TH), -math.cos(0.18) * math.cos(TH), math.sin(0.18))      # Richtung des Unterarms
HANDG = ELL + 0.215 * RI
OBEN = v(math.sin(TH), -math.cos(TH), 0)

# Rumpf: Höhe → halbe Breite, halbe Tiefe, Mitte vor/zurück
PROFIL = {
    "m": [(0.80, .222, .174, 0), (0.86, .217, .171, -.001), (0.93, .204, .158, 0), (0.99, .192, .147, 0), (1.05, .2, .152, .002), (1.12, .21, .155, .005), (1.22, .226, .164, .009), (1.30, .236, .163, .008), (1.37, .228, .148, .0), (1.43, .188, .122, -.008), (1.475, .125, .098, -.01), (1.53, .09, .085, -.008), (1.6, .08, .08, -.006)],
    "w": [(0.80, .23, .18, -.002), (0.86, .223, .176, -.003), (0.93, .2, .158, -.003), (0.99, .17, .134, 0), (1.05, .17, .133, .003), (1.12, .182, .142, .008), (1.20, .196, .16, .016), (1.255, .203, .168, .021), (1.31, .204, .156, .012), (1.37, .194, .136, .001), (1.43, .158, .112, -.006), (1.475, .11, .09, -.008), (1.53, .082, .078, -.006), (1.6, .074, .074, -.005)],
}
DICHT = {a: kurve(p, 160) for a, p in PROFIL.items()}


def rumpf(P, art, plus=0.0, profil=None):
    q = DICHT[art] if profil is None else profil
    y = P[:, 1]; rx, rz, cz = (np.interp(y, q[:, 0], q[:, i]) for i in (1, 2, 3))
    rx, rz = rx + plus, rz + plus
    x, z = np.abs(P[:, 0]), P[:, 2] - cz
    e = 2.35
    k = np.maximum(((x / rx) ** e + (np.abs(z) / rz) ** e) ** (1 / e), 1e-4)
    return np.maximum(np.hypot(x, z) * (1 - 1 / k), -np.minimum(rx, rz))


def arm_falten(P, stark=1.0):
    """Falten am Ellbogen und an der Achsel."""
    s = (P - ELL) @ RI; vorn = P[:, 2] - ELL[2]
    a = np.exp(-(s / 0.05) ** 2) * (0.55 + 0.45 * np.tanh(vorn * 40))
    o = (P - SCH) @ OBEN; innen = np.exp(-((o - 0.075) / 0.035) ** 2) * stufe(SCH[0] + 0.02 - P[:, 0], -0.02, 0.05)
    unten = np.exp(-(((P - HANDG) @ RI + 0.035) / 0.03) ** 2)
    return stark * (0.0062 * a * np.cos(s * 175 + P[:, 0] * 40) + 0.005 * innen * np.cos(o * 190) + 0.0042 * unten * np.cos(s * 230 + P[:, 2] * 30))


ARM = {"m": (0.0725, 0.06, 0.05), "w": (0.063, 0.053, 0.046)}       # Radien Schulter, Ellbogen, Handgelenk
SCHULTER = {"m": ((0.216, 1.392, -0.004), (0.082, 0.07, 0.076)), "w": ((0.2, 1.39, -0.004), (0.073, 0.062, 0.068))}


def arm(P, plus=0.0, falten=1.0, art="m"):
    ro, re, rh = ARM[art]
    d = np.minimum(sdf.kegel(P, SCH + OBEN * 0.012, ELL, ro + plus, re + plus), sdf.kegel(P, ELL, HANDG, re + plus, rh + plus))
    return d + arm_falten(P, falten) if falten else d


def schulter(P, art, plus=0.0):
    c, r = SCHULTER[art]; return sdf.ellipsoid(P, c, (r[0] + plus, r[1] + plus, r[2] + plus))


def rumpf_falten(P, art):
    y = P[:, 1]; x = np.abs(P[:, 0]); az = np.arctan2(x, P[:, 2])
    taille = np.exp(-((y - 1.055) / 0.04) ** 2)
    f = 0.0052 * taille * np.cos(y * 150 + az * 2.2 + 0.8 * np.sin(az * 3)) - 0.006 * taille
    zug = np.exp(-((y - 1.31) / 0.05) ** 2) * stufe(x, 0.11, 0.18) * (P[:, 2] > 0)
    return f + 0.0035 * zug * np.cos((y + x * 0.9) * 130)


def jacke(P, art, plus=0.0, falten=1.0, unten=0.845, aermel=0.0):
    """Oberteil mit Ärmeln. aermel: wie weit vor dem Handgelenk der Ärmel endet."""
    P = np.column_stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]])
    T = rumpf(P, art, plus) + (rumpf_falten(P, art) * falten if falten else 0)
    s = schulter(P, art, plus)
    T = smin(T, s, 0.06)
    A = arm(P, plus, falten, art)
    A = smax(A, (P - HANDG) @ RI + aermel, 0.006)
    d = smin(T, A, 0.035)
    d = smax(d, unten - P[:, 1], 0.012)
    return smax(d, P[:, 1] - 1.505, 0.008)


def gewicht(art):
    """Bindung an die Gelenke: weiche Übergänge an Schulter, Ellbogen, Taille, Hüfte, Knie."""
    import figuren as B
    K = B.K; namen = ["rumpf", "becken", "arm_p", "ell_p", "bein_p", "bein_n", "knie_p"]
    def fn(P):
        y = P[:, 1]; dT, dA = rumpf(P, art), arm(P, 0, 0, art)
        a = stufe((dT - dA + 0.015) / (0.075 + 0.06 * stufe(y, 1.24, 1.38)), 0.0, 1.0) * stufe(y, 0.6, 0.75); e = stufe((P - ELL) @ RI, -0.045, 0.05)
        b = 1 - stufe(y, 0.93, 1.04)
        l = 1 - stufe(y, 0.76, 0.93); li = 0.5 * (1 - stufe(P[:, 0], 0.0, 0.045)); kn = 1 - stufe(y, 0.425, 0.535)
        G = np.stack([(1 - a) * (1 - b), (1 - a) * b * (1 - l), a * (1 - e), a * e, (1 - a) * b * l * (1 - li) * (1 - kn), (1 - a) * b * l * li, (1 - a) * b * l * (1 - li) * kn], 1)
        o = np.argsort(-G, 1)[:, :3]
        return np.array([K[n] for n in namen])[o], np.take_along_axis(G, o, 1) + 1e-6 * np.array([1, 0, 0])
    return fn


def fest(name):
    import figuren as B
    return lambda P: (np.tile([B.K[name], 0, 0], (len(P), 1)), np.tile([1.0, 0, 0], (len(P), 1)))


# ---------- Bausteine: Auflagen, die der Unterlage folgen ----------

def platte(F, unter, form, dick, lo, hi, k=0.004, tief=0.012):
    """Aufgenähtes Teil: folgt der Fläche `unter`, Umriss `form` (negativ = innen)."""
    return F.plus(lambda P: smax(smax(unter(P) - dick, form(P), k), -unter(P) - tief, 0.002), lo, hi)


def kasten2(x, y, cx, cy, hx, hy, r=0.008, dreh=0.0):
    dx, dy = x - cx, y - cy
    if dreh: c, s = math.cos(dreh), math.sin(dreh); dx, dy = dx * c + dy * s, -dx * s + dy * c
    qx, qy = np.abs(dx) - hx + r, np.abs(dy) - hy + r
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r


def band_y(P, y0, h): return np.abs(P[:, 1] - y0) - h
def vorn(P): return -P[:, 2] + 0.03


BOX = (v(0, 0.4, -0.35), v(0.5, 1.62, 0.35))


class Kleid:
    """Sammelt die Netze eines Kleidungsstücks; alles ist an die Gelenke gebunden und seitengleich."""
    def __init__(self, art, unter):
        import figuren as B
        self.B, self.art, self.t, self.g = B, art, B.Teil(halb=True), gewicht(art)
        self.unter = unter; self.alles = unter

    def basis(self, ziel, farbe="kleid", zelle=0.0065, lo=(0, 0.8, -0.3), hi=(0.46, 1.56, 0.3), feld=None):
        F = Halb().plus(feld or self.unter, lo, hi).fertig()
        self.t.netz(F, ziel, farbe, zelle, schatten=self.schatten, gewicht=self.g, kraft=1.1); return self

    def schatten(self, P):
        """Verschattung mit Kopf/Hals und Gürtel zusammen."""
        return np.minimum(self.alles(P), sdf.kegel(P, (0, 1.45, -0.01), (0, 1.7, -0.02), 0.075, 0.075))

    def auf(self, farbe, ziel, form, dick=0.007, lo=BOX[0], hi=BOX[1], k=0.004, zelle=0.005, unter=None, bindung=None, tief=0.012):
        u = unter or self.unter
        F = platte(Halb(), u, form, dick, lo, hi, k, tief).fertig()
        self.t.netz(F, ziel, farbe, zelle, schatten=lambda P: np.minimum(self.alles(P), F(P)), gewicht=bindung or self.g, weg=u); return self

    def frei(self, farbe, ziel, F, zelle=0.005, bindung=None, weg=None, kraft=1.0):
        self.t.netz(F.fertig(), ziel, farbe, zelle, schatten=lambda P: np.minimum(self.alles(P), F(P)), gewicht=bindung or self.g, weg=weg, kraft=kraft); return self


def kragen(P, art, unten=1.462, oben=1.558, weit=0.0, dick=0.009, spalt=0.012, neig=0.16):
    """Stehkragen: Ring um den Hals, hinten höher, vorn offen."""
    r = (0.098 if art == "m" else 0.088) + weit
    y = P[:, 1] + neig * P[:, 2]
    x, z = np.abs(P[:, 0]), P[:, 2] + 0.006
    weite = r + 0.022 * stufe(1.51 - P[:, 1], 0, 0.06)
    d = np.abs(np.hypot(x, z * 1.04) - weite) - dick * 0.5
    return smax(smax(d, np.maximum(unten - P[:, 1], y - oben), 0.006), spalt - x - 9 * (P[:, 2] < 0), 0.004)


# ---------- Körper: Hose, Stiefel, Hände, Gürtel ----------

BEIN = 0.115


def hose_feld(P, art, plus=0.0, falten=1.0):
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]
    w = art == "w"
    T = smax(smax(rumpf(P, art, -0.02 + plus), y - 1.0, 0.01), 0.79 - y, 0.07)
    q = kurve([(0.27, .078, 0), (0.33, .085, 0), (0.4, .084, -.004), (0.48, .083, .002), (0.56, .088, .002), (0.68, .1 if not w else .102, 0), (0.8, .108 if not w else .112, 0), (0.9, .106, 0)], 60)
    r, cz = np.interp(y, q[:, 0], q[:, 1]) + plus, np.interp(y, q[:, 0], q[:, 2])
    B = np.hypot(x - BEIN + 0.003, (z - cz) * 0.97) - r
    if falten:
        a = np.arctan2(z, x - BEIN)
        B = B + 0.0065 * np.exp(-((y - 0.475) / 0.05) ** 2) * np.cos(y * 150 + a * 1.4) * (0.75 - 0.5 * np.sin(a))
        B = B + 0.0075 * np.exp(-((y - 0.33) / 0.032) ** 2) * np.cos(y * 190 + np.sin(a) * 1.2)
        B = B + 0.004 * np.exp(-((y - 0.77) / 0.05) ** 2) * np.cos((y + 0.45 * (x - BEIN)) * 140)
    B = smax(B, y - 0.855, 0.04)
    return smax(smin(T, B, 0.045), 0.285 - y, 0.01)


def stiefel_feld(P, plus=0.0):
    x, y, z = P[:, 0] - BEIN, P[:, 1], P[:, 2]
    q = kurve([(0.03, .074, -.006), (0.1, .072, -.008), (0.16, .073, -.006), (0.24, .083, -.006), (0.33, .092, -.004)], 40)
    r, cz = np.interp(y, q[:, 0], q[:, 1]) + plus, np.interp(y, q[:, 0], q[:, 2])
    S = smax(np.hypot(x, z - cz) - r + 0.0035 * np.exp(-((y - 0.15) / 0.045) ** 2) * np.cos(y * 170 - z * 30), np.maximum(y - 0.325, 0.03 - y), 0.012)
    F = sdf.ellipsoid(P, (BEIN + 0.004, 0.052, 0.075), (0.082 + plus, 0.07 + plus, 0.128 + plus))
    d = smin(S, F, 0.05)
    return smax(d, 0.026 - y, 0.006)


def sohle_form(P, plus=0.0):
    z = P[:, 2]; b = np.interp(z, [-0.1, -0.02, 0.05, 0.13, 0.21], [0.07, 0.066, 0.078, 0.09, 0.07])
    # Umriss als Kapsel von Ferse bis Zehen
    t = np.clip((z + 0.022) / 0.15, 0, 1); r = 0.074 + 0.016 * t
    return np.hypot(P[:, 0] - BEIN - 0.006 * t, z - (-0.022 + 0.15 * t)) - r - plus


def hand_feld(faust=False):
    """Rechte Hand: Handfläche, vier gekrümmte Finger, Daumen; hängt am Handgelenk, Daumen nach vorn. faust: greift um einen Stab."""
    H = 1.5
    unten = RI / np.linalg.norm(RI); innen = v(-1, 0, 0); innen = innen - unten * (innen @ unten); innen /= np.linalg.norm(innen); vo = np.cross(innen, unten)
    if vo[2] < 0: vo = -vo
    M = np.stack([vo, unten, innen])                                 # lokal: x vorn, y zu den Fingern, z zur Innenseite
    o = HANDG - unten * 0.012
    W = lambda x, y, z: o + (v(x, y, z) * H) @ M
    F = Halb()
    F.kegel(W(0, -0.02, 0), W(0, 0.012, 0), 0.0275 * H, 0.023 * H)
    def flaeche(P):
        L = ((P - o) @ M.T) / H - v(0.001, 0.036, 0.0)
        return (sdf.quader(L, (0, 0, 0), (0.031, 0.03, 0.0125), 0.0125) - 0.002) * H
    c = W(0.001, 0.036, 0); F.plus(flaeche, c - 0.075, c + 0.075, 0.03)
    F.ell(W(0.024, 0.024, 0.008), (0.016 * H,) * 3, k=0.02)           # Daumenballen
    for i, (fx, l) in enumerate(((0.0235, 0.9), (0.008, 1.0), (-0.0075, 0.95), (-0.0225, 0.76))):
        p = v(fx, 0.062, 0.0); w = 0.0
        spreiz = 0 if faust else (fx - 0.0005) * 1.4
        for g in range(3):
            w += (0.62, 0.95, 0.9)[g] if faust else (0.2, 0.42, 0.4)[g] + i * 0.03; d = v(spreiz * (1 - g * 0.5), math.cos(w), math.sin(w)) * (0.024, 0.02 if faust else 0.018, 0.015)[g] * (0.5 + 0.5 * l if faust else l)
            r0 = (0.0083 - g * 0.0006) * (0.96 if i == 3 else 1.0); F.kegel(W(*p), W(*(p + d)), r0 * H, (r0 - 0.0005) * H, k=0.008 if g == 0 else 0.0015)
            p = p + d
    p = v(0.029, 0.018, 0.008)
    for g, d in enumerate((v(0.002, 0.012, 0.024), v(-0.006, 0.02, 0.012)) if faust else (v(0.013, 0.019, 0.007), v(0.004, 0.02, 0.008))):
        F.kegel(W(*p), W(*(p + d)), (0.0108 - 0.001 * g) * H, (0.0098 - 0.0012 * g) * H, k=0.012 if g == 0 else 0.002); p = p + d
    return F


def hand_roete(P):
    s = (P - HANDG) @ RI
    return 0.42 * stufe(s, 0.05, 0.13)


def hand(name):
    """hand_offen und hand_faust; das Spiel nimmt je Seite eine davon."""
    import figuren as B
    H = hand_feld(name.endswith("faust")); t = B.Teil(halb=True)
    t.netz(H.fertig(), 660, "haut", 0.0042, schatten=H, gewicht=fest("ell_p"), rot=hand_roete, kraft=1.2); return t


def fuesse(name):
    """Lederstiefel mit Umschlag und Riemen."""
    import figuren as B
    K_ = Kleid("m", stiefel_feld); sf = stiefel_feld; K_.g = fest("knie_p")
    F = Halb().plus(sf, (0.0, 0.0, -0.12), (0.24, 0.34, 0.24)).fertig(); K_.t.netz(F, 430, "stiefel", 0.006, schatten=K_.alles, gewicht=K_.g)
    zack = lambda P: 0.012 * np.cos(np.arctan2(P[:, 2], P[:, 0] - BEIN) * 6)
    K_.auf("leder", 260, lambda P: band_y(P, 0.287 + 0.5 * zack(P), 0.037 + 0.5 * zack(P)), 0.013, (0, 0.2, -0.15), (0.25, 0.35, 0.15), 0.012)      # Umschlag
    K_.auf("leder", 90, lambda P: np.abs(P[:, 1] - 0.118 - (0.05 - P[:, 2]) * 0.35) - 0.0125, 0.0065, (0, 0.05, -0.13), (0.25, 0.25, 0.2))
    S = Halb(); S.quader((BEIN + 0.078, 0.142, 0.01), (0.007, 0.016, 0.015), rund=0.004); K_.frei("gold", 40, S, 0.004)
    S = Halb().plus(lambda P: smax(sohle_form(P, 0.001), np.maximum(P[:, 1] - 0.03, 0.002 - P[:, 1]), 0.006), (0, 0, -0.12), (0.24, 0.06, 0.25)); K_.frei("sohle", 150, S, 0.006)
    return K_.t


def hosen(name):
    art = name.split("_")[1]; hf = lambda P: hose_feld(P, art, 0, 0.45); K_ = Kleid(art, hf)
    K_.alles = lambda P: np.minimum(np.minimum(hf(P), stiefel_feld(P)), smax(jacke(P, art, 0.02, 0), 0.66 - P[:, 1], 0.01))
    K_.basis(760, "hose", 0.007, (0, 0.26, -0.25), (0.26, 0.8, 0.25)); return K_.t


# ---------- Umrisse an den Ärmeln ----------

def aermelstueck(P, a, b):
    """Ring um den Unterarm (oder Oberarm) von a bis b, gemessen ab Handgelenk nach oben (negativ = zur Schulter)."""
    s = (P - HANDG) @ RI; return np.maximum(np.maximum(np.maximum(s - b, a - s), 0.215 - P[:, 0]), arm(P, 0, 0) - 0.035)


def oberarm(P, a, b):
    s = (P - SCH) @ OBEN; return np.maximum(np.maximum(s - b, a - s), 0.2 - P[:, 0])


# ---------- Schnitte: Tunika bis übers Knie, Robe und Kleid bis zum Boden ----------

KURZ = [(0.58, .285, .245, 0), (0.66, .268, .228, 0), (0.76, .246, .205, 0), (0.86, .225, .18, 0), (0.93, .21, .164, 0)]
LANG = [(0.06, .335, .315, 0), (0.25, .315, .29, 0), (0.5, .285, .25, 0), (0.72, .252, .212, 0), (0.86, .228, .184, 0), (0.93, .212, .166, 0)]
def schnitt(art, rock, plus=0.004): return kurve(rock + [(y, a + plus, b + plus, c) for y, a, b, c in PROFIL[art] if y > 0.95], 200)
SCHNITT = {(a, n): schnitt(a, r) for a in "mw" for n, r in (("kurz", KURZ), ("lang", LANG))}
SAUM = {"kurz": 0.605, "lang": 0.085}


def rockfalten(P, n, stark, unten):
    """Falten, die unter dem Gürtel beginnen und zum Saum tiefer werden."""
    az = np.arctan2(np.abs(P[:, 0]), P[:, 2]); u = stufe(0.95 - P[:, 1], 0, 0.95 - unten)
    return -stark * u * (np.cos(az * n + 0.7 * np.sin(az * 3)) + 0.35 * np.cos(az * n * 1.9 + 1.3))


def gewand(P, art, rock, aermel=0.0, plus=0.0, falten=1.0, rf=(9, 0.010), arme=True, oberarm_ende=None):
    """Oberteil mit Rock aus einem Stück. oberarm_ende: Ärmel hört kurz hinter dem Ellbogen auf (Robe)."""
    P = np.column_stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]]); pr = SCHNITT[art, rock]; hem = SAUM[rock]
    T = rumpf(P, art, plus, pr) + falten * 0.8 * rumpf_falten(P, art) + (rockfalten(P, rf[0], rf[1], hem) if falten else 0)
    T = smin(T, schulter(P, art, 0.004 + plus), 0.06)
    if arme:
        A = arm(P, 0.002 + plus, falten, art); A = smax(A, (P - HANDG) @ RI + aermel, 0.006)
        if oberarm_ende is not None: A = smax(A, (P - ELL) @ RI - oberarm_ende, 0.004)
        T = np.where(P[:, 1] > 1.12, smin(T, A, 0.035), np.minimum(T, A))
    w = hem + 0.006 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * rf[0]) + (0.03 * stufe(P[:, 2], 0.05, 0.3) if rock == "lang" else 0)
    return smax(smax(T, w - P[:, 1], 0.012), P[:, 1] - 1.505, 0.008)


def gewicht_rock(art, rock):
    """Wie gewicht(), aber der Rock schwingt mit den Beinen nur mit, statt an ihnen zu kleben."""
    import figuren as B
    namen = ["rumpf", "becken", "arm_p", "ell_p", "bein_p", "bein_n"]; pr = SCHNITT[art, rock]; hem = SAUM[rock]; an = 0.72 if rock == "kurz" else 0.66
    def fn(P):
        y = P[:, 1]; dT, dA = rumpf(P, art, 0, pr), arm(P, 0, 0, art)
        a = stufe((dT - dA + 0.015) / (0.075 + 0.06 * stufe(y, 1.24, 1.38)), 0.0, 1.0) * stufe(y, 0.86, 0.94); e = stufe((P - ELL) @ RI, -0.045, 0.05)
        b = 1 - stufe(y, 0.93, 1.04)
        l = an * (1 - stufe(y, 0.62 if rock == "kurz" else 0.45, 0.95)); li = 0.5 * (1 - stufe(P[:, 0], 0.0, 0.17))
        G = np.stack([(1 - a) * (1 - b), (1 - a) * b * (1 - l), a * (1 - e), a * e, (1 - a) * b * l * (1 - li), (1 - a) * b * l * li], 1)
        o = np.argsort(-G, 1)[:, :3]
        return np.array([B.K[n] for n in namen])[o], np.take_along_axis(G, o, 1) + 1e-6 * np.array([1, 0, 0])
    return fn


class Gewand(Kleid):
    def __init__(self, art, rock, feld):
        super().__init__(art, feld); self.g = gewicht_rock(art, rock); self.rock = rock
    def saum(self, farbe, ziel, hoehe, breite, dick=0.006, k=0.004):
        h = SAUM[self.rock] + hoehe; vorne = (lambda P: 0.03 * stufe(P[:, 2], 0.05, 0.3)) if self.rock == "lang" else (lambda P: 0)
        return self.auf(farbe, ziel, lambda P: np.maximum(np.abs(P[:, 1] - h - vorne(P)) - breite, P[:, 0] - 0.36), dick, (0, h - breite - 0.02, -0.4), (0.4, h + breite + 0.05, 0.4), k, zelle=0.006)
    def guertel(self, farbe="leder", hoehe=0.023, dick=0.013, schnalle=True, y=0.985):
        self.auf(farbe, 230, lambda P: np.maximum(band_y(P, y, hoehe), P[:, 0] - 0.27), dick, (0, y - 0.05, -0.25), (0.27, y + 0.05, 0.25), 0.005, unter=self.ohne_arm)
        if schnalle:
            u = lambda P: kasten2(P[:, 0], P[:, 1], 0, y, 0.036, hoehe + 0.009, 0.009)
            self.auf("gold", 150, lambda P: np.maximum(np.maximum(u(P), -kasten2(P[:, 0], P[:, 1], 0, y, 0.022, hoehe - 0.004, 0.004)), vorn(P)), dick + 0.009, (0, y - 0.05, 0), (0.06, y + 0.05, 0.28), 0.003, zelle=0.004, unter=self.ohne_arm)
            self.auf("gold", 20, lambda P: np.maximum(kasten2(P[:, 0], P[:, 1], 0, y, 0.028, 0.0045, 0.002), vorn(P)), dick + 0.011, (0, y - 0.02, 0), (0.05, y + 0.02, 0.28), 0.002, zelle=0.004, unter=self.ohne_arm)
        return self


def beutel(K_, x=0.15, y=0.93, z=None):
    """Lederbeutel am Gürtel."""
    z = (0.135 if K_.art == "m" else 0.128) if z is None else z
    S = Halb(); S.ell((x, y - 0.012, z), (0.04, 0.044, 0.027), k=0.01); S.kegel((x, y + 0.02, z), (x, y + 0.045, z - 0.002), 0.017, 0.026, k=0.012)
    S.verformen(lambda P, d: d + 0.0022 * np.cos(np.arctan2(P[:, 0] - x, P[:, 2] - z) * 9) * stufe(P[:, 1], y - 0.02, y + 0.03)); K_.frei("leder", 170, S, 0.0045, fest("becken"))
    K_.frei("gold", 60, Halb().ring((x, y + 0.026, z), 0.018, 0.0045), 0.0035, fest("becken"), kraft=0)


def ausschnitt_schnuerung(K_, U):
    """Schlitz am Hals mit hellem Hemd und Schnürung."""
    s = lambda P: np.interp(P[:, 1], [1.27, 1.3, 1.5], [0.0, 0.012, 0.05])
    K_.auf("hemd", 70, lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - s(P), 1.27 - P[:, 1]), vorn(P)), 0.0035, (0, 1.25, 0), (0.08, 1.5, 0.27), 0.003, zelle=0.0045)
    K_.auf("akzent", 170, lambda P: np.maximum(np.maximum(np.abs(np.abs(P[:, 0]) - s(P) - 0.007) - 0.0085, 1.258 - P[:, 1]), vorn(P)), 0.009, (0, 1.24, 0), (0.09, 1.5, 0.27), 0.004, zelle=0.0045)
    def kreuz(P):
        d = np.full(len(P), 9.0); x = np.abs(P[:, 0])
        for y in (1.325, 1.365, 1.405):
            b = np.interp(y, [1.27, 1.3, 1.5], [0.0, 0.012, 0.05]) + 0.006; d = np.minimum(d, np.maximum(np.abs(P[:, 1] - y - (x - b * 0.5) * 0.8) - 0.0038, x - b))
        return np.maximum(d, vorn(P))
    K_.auf("leder", 130, kreuz, 0.0125, (0, 1.29, 0), (0.06, 1.44, 0.28), 0.002, zelle=0.0035)


def hals(K_, farbe, ziel=170, unten=1.462, oben=1.532, dick=0.012, weit=0.004, spalt=0.03, neig=0.2):
    K_.frei(farbe, ziel, Halb().plus(lambda P: kragen(P, K_.art, unten, oben, weit, dick, spalt, neig), (0, 1.43, -0.17), (0.17, 1.6, 0.17)))


# ---------- Oberteile ----------

def teil_tunika(name):
    """Tunika mit Gürtel, Schnürung, Zierborte. tunika_kurz_*: aufgekrempelte Ärmel (Handwerk)."""
    q = name.split("_"); art = q[-1]; kurz = "kurz" in q[1:-1]; hoch = 0.13 if kurz else 0.0
    J = lambda P: gewand(P, art, "kurz", hoch); K_ = Gewand(art, "kurz", J); K_.ohne_arm = lambda P: gewand(P, art, "kurz", arme=False)
    K_.basis(1250, "kleid", 0.007, (0, 0.57, -0.33), (0.46, 1.56, 0.33))
    if kurz:
        U = Halb().plus(lambda P: smax(arm(P, 0.0, 0, art), np.maximum((P - HANDG) @ RI + 0.004, -(P - ELL) @ RI - 0.0), 0.004), (0.22, 0.88, -0.06), (0.46, 1.16, 0.17)).fertig()
        K_.t.netz(U, 200, "haut", 0.006, schatten=lambda P: np.minimum(J(P), U(P)), gewicht=K_.g, rot=lambda P: 0.0 * P[:, 0] + 0.08)
        for a, b, d in ((-0.165, -0.128, 0.013), (-0.136, -0.112, 0.008)): K_.auf("kleidD", 110, lambda P, a=a, b=b: aermelstueck(P, a, b), d, (0.22, 0.95, -0.08), (0.46, 1.14, 0.14), 0.008)
    else:
        K_.auf("akzent", 150, lambda P: aermelstueck(P, -0.042, 0.004), 0.009, (0.22, 0.88, -0.06), (0.46, 1.02, 0.17), 0.006)
        K_.auf("kleidD", 70, lambda P: aermelstueck(P, -0.056, -0.042), 0.0125, (0.22, 0.88, -0.06), (0.46, 1.03, 0.17), 0.004)
    K_.saum("akzent", 210, 0.034, 0.015, 0.006); K_.saum("kleidD", 170, 0.06, 0.005, 0.008, 0.003)
    ausschnitt_schnuerung(K_, J); hals(K_, "akzent"); K_.guertel(); beutel(K_)
    return K_.t


def aermelglocke(P, art, innen=False, weit=0.092):
    """Weiter Ärmel der Robe, fällt vom Ellbogen zum Handgelenk auseinander."""
    a, b = ELL - RI * 0.045, HANDG + RI * 0.012; re = ARM[art][1]
    P = P - v(0.013, 0, 0.0)[None] * stufe((P - ELL) @ RI, 0, 0.2)[:, None]
    s = np.clip(((P - a) @ RI) / 0.27, 0, 1); q = P - a - np.outer((P - a) @ RI, RI)
    ab = v(0, 0, -1) - RI * (v(0, 0, -1) @ RI); hang = q @ (ab / np.linalg.norm(ab))              # nach hinten (unten bei gebeugtem Arm) weiter
    r = re + 0.004 + (weit - re) * s ** 1.5 + 0.028 * s ** 1.6 * np.clip(hang / 0.09, -0.25, 1) + 0.0035 * s * np.cos(np.arctan2(q[:, 0], q[:, 2]) * 7)
    d = np.linalg.norm(q, axis=1) - r + (0.011 if innen else 0)
    return d


def teil_robe(name):
    """Lange Robe mit weiten Ärmeln, Stola und Saumborte (Gelehrte, Magier, Älteste)."""
    art = name.split("_")[1]; J = lambda P: gewand(P, art, "lang", oberarm_ende=0.0, rf=(8, 0.013)); K_ = Gewand(art, "lang", J); K_.ohne_arm = lambda P: gewand(P, art, "lang", arme=False, rf=(8, 0.013))
    ende = lambda P: (P - HANDG) @ RI - 0.004
    glocke = lambda P: smax(smax(aermelglocke(P, art), ende(P), 0.005), -(P - ELL) @ RI - 0.03, 0.004)
    hohl = lambda P: smax(glocke(P), -np.maximum(aermelglocke(P, art, True), 0.1 - (P - ELL) @ RI), 0.003)
    K_.alles = lambda P: np.minimum(J(P), hohl(P))
    K_.basis(1500, "kleid", 0.0075, (0, 0.05, -0.38), (0.42, 1.56, 0.4))
    GL = Halb().plus(hohl, (0.2, 0.86, -0.17), (0.5, 1.2, 0.2)); K_.frei("kleid", 430, GL, 0.0055)
    borte = lambda P: smax(smax(aermelglocke(P, art) - 0.0055, np.maximum(ende(P) - 0.003, 0.17 - (P - ELL) @ RI), 0.004), -aermelglocke(P, art) - 0.008, 0.002)
    K_.frei("akzent", 190, Halb().plus(borte, (0.2, 0.84, -0.17), (0.5, 1.03, 0.22)), 0.005, weg=lambda P: aermelglocke(P, art))
    # Stola: zwei Bänder vom Nacken bis fast zum Saum, dazwischen dunkler Stoff
    mitte = lambda P: np.interp(P[:, 1], [0.1, 1.0, 1.18, 1.47], [0.05, 0.037, 0.04, 0.092])
    K_.auf("kleidD", 230, lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - mitte(P) + 0.01, 0.16 - P[:, 1]), vorn(P)), 0.003, (0, 0.14, 0), (0.12, 1.5, 0.4), 0.003, zelle=0.006)
    K_.auf("akzent", 420, lambda P: np.maximum(np.maximum(np.abs(np.abs(P[:, 0]) - mitte(P)) - 0.0175, 0.2 - P[:, 1]), vorn(P)), 0.0085, (0, 0.17, 0), (0.14, 1.5, 0.4), 0.004, zelle=0.0055)
    raute = lambda P: np.minimum.reduce([np.abs(np.abs(P[:, 0]) - mitte(P)) / 0.62 + np.abs(P[:, 1] - y) - 0.017 for y in (0.27, 0.36, 1.25, 1.33)])
    K_.auf("kleidD", 110, lambda P: np.maximum(raute(P), vorn(P)), 0.0115, (0, 0.24, 0), (0.14, 1.36, 0.4), 0.002, zelle=0.0045)
    K_.saum("akzent", 260, 0.05, 0.02, 0.0065); K_.saum("kleidD", 200, 0.083, 0.0055, 0.009, 0.003)
    hals(K_, "akzent", 190, 1.455, 1.55, 0.013, 0.004, 0.05, 0.2)
    K_.guertel("leder", 0.02, 0.014)
    return K_.t


def teil_kleid(name):
    """Langes Kleid mit Mieder, Schnürung, Bluse und Puffärmeln."""
    art = "w"; J = lambda P: gewand(P, art, "lang", rf=(10, 0.017)); K_ = Gewand(art, "lang", J); K_.ohne_arm = lambda P: gewand(P, art, "lang", arme=False, rf=(10, 0.017))
    puff = lambda P: sdf.ellipsoid(P, SCH + OBEN * 0.035 - v(0.012, 0, 0), (0.088, 0.1, 0.088)) + 0.0045 * np.cos(np.arctan2(P[:, 0] - 0.27, P[:, 2]) * 9)
    K_.alles = lambda P: np.minimum(J(P), puff(P))
    bluse = lambda P: jacke(P, art, 0.002, 1.0, 1.2)
    K_.basis(1500, "kleid", 0.0075, (0, 0.05, -0.4), (0.42, 1.45, 0.42), lambda P: np.maximum(np.maximum(gewand(P, art, "lang", arme=False, rf=(10, 0.017)), P[:, 1] - 1.365 - 1.1 * np.maximum(0, np.abs(P[:, 0]) - 0.105)), np.abs(P[:, 0]) - 0.5))
    K_.basis(800, "hemd", 0.0065, (0, 1.3, -0.2), (0.46, 1.52, 0.2), lambda P: np.maximum(np.maximum(bluse(P), 1.336 + 1.1 * np.maximum(0, np.abs(P[:, 0]) - 0.105) - P[:, 1]), P[:, 0] - 0.2))
    A = Halb().plus(lambda P: smax(arm(P, 0.003, 1.0, art), np.maximum((P - HANDG) @ RI + 0.004, 0.085 - (P - SCH) @ OBEN), 0.004), (0.2, 0.88, -0.1), (0.46, 1.36, 0.17)); K_.frei("hemd", 330, A, 0.0065)
    K_.frei("kleid", 300, Halb().plus(lambda P: smax(puff(P), 1.26 - P[:, 1], 0.004), (0.16, 1.25, -0.11), (0.4, 1.5, 0.11)), 0.006)
    K_.auf("akzent", 90, lambda P: oberarm(P, 0.108, 0.128), 0.0135, (0.2, 1.2, -0.12), (0.45, 1.36, 0.12), 0.004, unter=lambda P: arm(P, 0.003, 0, art))
    K_.auf("akzent", 120, lambda P: aermelstueck(P, -0.03, 0.004), 0.008, (0.22, 0.88, -0.06), (0.46, 1.02, 0.17), 0.006, unter=lambda P: arm(P, 0.003, 0, art))
    # Mieder: Borte am Ausschnitt, Schnürung in der Mitte
    O = K_.ohne_arm; ob = lambda P: 1.352 + 1.1 * np.maximum(0, np.abs(P[:, 0]) - 0.105)
    K_.auf("akzent", 220, lambda P: np.maximum(np.abs(P[:, 1] - ob(P)) - 0.0105, P[:, 0] - 0.19), 0.008, (0, 1.32, -0.2), (0.22, 1.47, 0.26), 0.004, unter=O)
    br = lambda P: np.interp(P[:, 1], [1.0, 1.35], [0.022, 0.052])
    K_.auf("hemd", 110, lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - br(P), np.maximum(1.0 - P[:, 1], P[:, 1] - 1.35)), vorn(P)), 0.004, (0, 0.98, 0), (0.08, 1.37, 0.27), 0.003, unter=O)
    K_.auf("kleidD", 170, lambda P: np.maximum(np.maximum(np.abs(np.abs(P[:, 0]) - br(P)) - 0.007, np.maximum(1.0 - P[:, 1], P[:, 1] - 1.35)), vorn(P)), 0.0085, (0, 0.98, 0), (0.08, 1.37, 0.27), 0.003, zelle=0.0045, unter=O)
    def kreuz(P):
        x = np.abs(P[:, 0]); d = np.full(len(P), 9.0)
        for y in np.arange(1.045, 1.33, 0.045): b = np.interp(y, [1.0, 1.35], [0.022, 0.052]); d = np.minimum(d, np.maximum(np.abs(P[:, 1] - y - (x - b * 0.5) * 0.6) - 0.0042, x - b))
        return np.maximum(d, vorn(P))
    K_.auf("akzent", 200, kreuz, 0.0115, (0, 1.01, 0), (0.07, 1.36, 0.28), 0.002, zelle=0.004, unter=O)
    K_.saum("akzent", 260, 0.05, 0.02, 0.0065); K_.saum("kleidD", 200, 0.083, 0.0055, 0.009, 0.003)
    hals(K_, "hemd", 150, 1.46, 1.525, 0.012, 0.004, 0.016, 0.2); K_.guertel("akzentD", 0.017, 0.011, False)
    return K_.t


# ---------- Darüber: Schürzen, Panzer, Umhang, Schal, Pelz ----------

def schuerze(name):
    """Schürze mit Latz, Taschen und Bändern. schuerze_kurz über der Tunika, schuerze_lang über Robe oder Kleid."""
    _, rock, art = name.split("_"); lang = rock == "lang"; rf = (10, 0.017) if lang else (9, 0.010)
    O = lambda P: gewand(P, art, rock, arme=False, rf=rf); K_ = Gewand(art, rock, O); K_.ohne_arm = O; F_ = "schurz"
    un = 0.3 if lang else 0.66
    rand = lambda P: np.interp(P[:, 1], [un, 0.8, 0.98, 1.02, 1.05, 1.33], [0.2, 0.185, 0.165, 0.12, 0.112, 0.085])
    form = lambda P: np.maximum(smax(smax(np.abs(P[:, 0]) - rand(P), un + 0.25 * np.maximum(0, np.abs(P[:, 0]) - 0.1) - P[:, 1], 0.03), P[:, 1] - 1.32, 0.012), vorn(P))
    K_.auf("band", 700 if lang else 560, form, 0.0165, (0, un - 0.02, 0), (0.26, 1.35, 0.42), 0.007, zelle=0.0065)
    U = lambda P: O(P) - 0.0165
    K_.auf("akzentD", 60, lambda P: np.maximum(np.maximum(np.abs(P[:, 1] - 1.302) - 0.007, np.abs(P[:, 0]) - 0.083), vorn(P)), 0.0045, (0, 1.28, 0), (0.12, 1.33, 0.3), 0.003, zelle=0.0045, unter=U)
    K_.auf("band", 170, lambda P: np.maximum(kasten2(P[:, 0], P[:, 1], 0.095 if lang else 0.09, 0.84, 0.05, 0.05, 0.014), vorn(P)), 0.009, (0.02, 0.76, 0), (0.18, 0.92, 0.32), 0.007, unter=U)
    K_.auf("akzentD", 50, lambda P: np.maximum(kasten2(P[:, 0], P[:, 1], 0.095 if lang else 0.09, 0.884, 0.052, 0.006, 0.003), vorn(P)), 0.0115, (0.02, 0.86, 0), (0.18, 0.9, 0.32), 0.003, zelle=0.0045, unter=U)
    K_.auf("akzentD", 200, lambda P: np.maximum(band_y(P, 1.005, 0.0115), P[:, 0] - 0.3), 0.021, (0, 0.98, -0.25), (0.27, 1.03, 0.28), 0.005)      # Schürzenband
    S = lambda P: smin(O(P), schulter(P, art, 0.01), 0.05)                                                                                       # Träger zum Nacken
    K_.auf("akzentD", 150, lambda P: np.maximum(np.abs(np.abs(P[:, 0]) - np.interp(P[:, 1], [1.3, 1.47], [0.074, 0.1])) - 0.0105, np.maximum(1.3 - P[:, 1], P[:, 1] - 1.5)), 0.012, (0.04, 1.28, -0.2), (0.15, 1.52, 0.27), 0.004, unter=S)
    if not lang:      # Schleife hinten
        z0 = -0.19 if art == "m" else -0.178; F = Halb(); F.ell((0.034, 1.012, z0), (0.034, 0.02, 0.011), k=0.006, dreh=(0, 0, 18)); F.kugel((0, 1.005, z0 - 0.002), 0.013); F.kegel((0.008, 0.995, z0), (0.03, 0.88, z0 - 0.012), 0.008, 0.013); K_.frei("akzentD", 130, F, 0.005, fest("becken"))
    return K_.t


def panzer(name):
    """Brustharnisch, Schulterstücke und Armschienen (Kriegerin / Krieger)."""
    art = name.split("_")[1]; J = lambda P: gewand(P, art, "kurz"); K_ = Gewand(art, "kurz", J); R = lambda P: gewand(P, art, "kurz", arme=False, falten=0); f = 1.0 if art == "m" else 0.9
    aussen = lambda P: P[:, 0] - (0.172 - 0.42 * np.maximum(0, P[:, 1] - 1.34)) * f
    brust = lambda P: np.maximum(np.maximum(aussen(P), P[:, 1] - 1.44 - 0.3 * np.abs(P[:, 0])), 1.075 - 0.1 * P[:, 0] - P[:, 1])
    vo = lambda P: np.maximum(brust(P), vorn(P) + 0.02); hi = lambda P: np.maximum(brust(P), P[:, 2] + 0.03)
    grat = lambda P: R(P) - 0.012 * np.exp(-(P[:, 0] / 0.05) ** 2)                                      # Mittelgrat
    K_.auf("metall", 420, vo, 0.02, (0, 1.05, 0), (0.24, 1.5, 0.3), 0.01, unter=grat); K_.auf("metall", 200, hi, 0.018, (0, 1.05, -0.27), (0.24, 1.5, 0), 0.01, unter=R)
    PL = lambda P: grat(P) - 0.02
    K_.auf("gold", 300, lambda P: np.maximum(np.abs(vo(P) + 0.012) - 0.0065, vorn(P) + 0.02), 0.0045, (0, 1.06, 0), (0.24, 1.48, 0.32), 0.002, zelle=0.0045, unter=PL)
    stern = lambda P: np.minimum(np.abs(P[:, 0]) / 0.3 + np.abs(P[:, 1] - 1.285), np.abs(P[:, 0]) + np.abs(P[:, 1] - 1.285) / 0.3) - 0.042
    K_.auf("gold", 110, lambda P: np.maximum(stern(P), vorn(P)), 0.006, (0, 1.2, 0), (0.07, 1.37, 0.34), 0.002, zelle=0.004, unter=PL)
    K_.auf("leder", 150, lambda P: np.maximum(np.minimum(np.abs(P[:, 1] - 1.13), np.abs(P[:, 1] - 1.21)) - 0.0115, 0.14 * f - P[:, 0]), 0.014, (0.1, 1.1, -0.2), (0.27, 1.24, 0.2), 0.004, unter=R)      # seitliche Riemen
    K_.auf("leder", 130, lambda P: np.maximum(np.abs(np.abs(P[:, 0]) - 0.125 * f) - 0.02, 1.4 - P[:, 1]), 0.014, (0.08, 1.4, -0.2), (0.2, 1.52, 0.22), 0.005, unter=lambda P: smin(R(P), schulter(P, art, 0.004), 0.05))
    ar = fest("arm_p"); S = Halb(); R_ = Halb()
    for i in range(3):
        c = SCH + OBEN * (0.018 + i * 0.045) + v(0.012, 0.004, 0); r = 0.106 - i * 0.006
        schnitt_ = lambda P, c=c: (P - c) @ OBEN - 0.022
        S.plus(lambda P, c=c, r=r, s=schnitt_: smax(smax(sdf.ellipsoid(P, c, (r, r * 0.92, r * 1.02)) - 0.0065, s(P), 0.008), c[0] - 0.052 - P[:, 0] - 0.3 * (P[:, 1] - c[1]), 0.006), c - 0.13, c + 0.13)
        R_.plus(lambda P, c=c, r=r, s=schnitt_: np.maximum(np.maximum(np.abs(sdf.ellipsoid(P, c, (r, r * 0.92, r * 1.02))) - 0.009, np.abs(s(P) + 0.004) - 0.0055), c[0] - 0.047 - P[:, 0] - 0.3 * (P[:, 1] - c[1])), c - 0.13, c + 0.13)
    K_.frei("metall", 460, S, 0.0055, ar); K_.frei("gold", 260, R_, 0.0045, ar, kraft=0.4)
    ell = fest("ell_p"); A = lambda P: arm(P, 0.004, 0, art)
    K_.auf("leder", 130, lambda P: aermelstueck(P, -0.165, -0.012), 0.012, (0.22, 0.88, -0.1), (0.48, 1.13, 0.17), 0.006, unter=A, bindung=ell)
    K_.auf("metall", 190, lambda P: np.maximum(aermelstueck(P, -0.15, -0.028), -(P[:, 0] - ELL[0] + 0.022)), 0.022, (0.24, 0.9, -0.1), (0.48, 1.12, 0.17), 0.01, unter=A, bindung=ell)
    K_.auf("gold", 90, lambda P: np.maximum(np.minimum(aermelstueck(P, -0.152, -0.142), aermelstueck(P, -0.036, -0.026)), -(P[:, 0] - ELL[0] + 0.022)), 0.0255, (0.24, 0.9, -0.1), (0.48, 1.13, 0.17), 0.002, unter=A, bindung=ell, zelle=0.004)
    return K_.t


def umhang_feld(P, art, dick=0.0, unten=1.17):
    """Schulterumhang: liegt über Schultern und Oberarmen."""
    P = np.column_stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]]); y = P[:, 1]
    q = kurve([(1.1, .375, .235, -.004), (1.2, .352, .222, -.002), (1.3, .325, .2, 0), (1.38, .285, .172, -.004), (1.44, .22, .142, -.008), (1.49, .135, .112, -.01), (1.54, .102, .1, -.01)] if art == "m" else [(1.1, .345, .228, 0), (1.2, .326, .218, .004), (1.3, .302, .195, .004), (1.38, .265, .164, -.002), (1.44, .2, .134, -.008), (1.49, .124, .104, -.01), (1.54, .094, .092, -.01)], 80)
    az = np.arctan2(P[:, 0], P[:, 2]); f = 0.011 * stufe(1.42 - y, 0, 0.25)
    d = rumpf(P, art, dick, q) - f * (np.cos(az * 8 + 0.6 * np.sin(az * 2)) + 0.4 * np.cos(az * 15))
    d = smin(d, smin(schulter(P, art, dick + 0.024), sdf.kegel(P, SCH + OBEN * 0.012, ELL, ARM[art][0] + dick + 0.02, ARM[art][1] + dick + 0.04), 0.04), 0.05)
    return smax(smax(d, unten + 0.02 * np.cos(az * 2) + 0.007 * np.cos(az * 8) - y, 0.01), y - 1.53, 0.008)


def gewicht_umhang(P):
    import figuren as B
    a = 0.55 * stufe(P[:, 0], 0.17, 0.33) * (1 - 0.4 * stufe(P[:, 1], 1.38, 1.47)); n = len(P)
    return np.tile([B.K["rumpf"], B.K["arm_p"], 0], (n, 1)), np.stack([1 - a, a, 0 * a], 1) + 1e-6


def umhang(name):
    art = name.split("_")[1]; U = lambda P: umhang_feld(P, art, 0.007); K_ = Kleid(art, U); K_.g = gewicht_umhang
    def schale(P):
        d = U(P); return smax(d, -np.maximum(umhang_feld(P, art, -0.006, 0.9), P[:, 1] - 1.4), 0.003)
    K_.basis(850, "kleid", 0.0075, (0, 1.1, -0.3), (0.44, 1.56, 0.32), schale)
    s = lambda P: np.arctan2(np.abs(P[:, 0]), P[:, 2])
    K_.auf("kleidD", 230, lambda P: np.maximum(np.abs(P[:, 1] - 1.2 - 0.02 * np.cos(s(P) * 2)) - 0.0085, -P[:, 0] - 1), 0.0045, (0, 1.14, -0.3), (0.44, 1.25, 0.32), 0.003, zelle=0.006)
    K_.auf("kleidD", 110, lambda P: np.maximum(np.abs(P[:, 0]) - 0.008, vorn(P)), 0.004, (0, 1.14, 0), (0.03, 1.5, 0.32), 0.003)
    z = 0.128 if art == "m" else 0.12; F = Halb().zyl((0, 1.452, z), (0, 1.446, z + 0.024), 0.026, rund=0.006); K_.frei("gold", 130, F, 0.004, fest("rumpf"))
    F = Halb().ell((0, 1.4455, z + 0.026), (0.013, 0.013, 0.008)); K_.frei("akzent", 50, F, 0.0035, fest("rumpf"), kraft=0)
    return K_.t


def schal(name):
    """Gestrickter Schal mit zwei Enden."""
    art = name.split("_")[1]; K_ = Kleid(art, lambda P: jacke(P, art, 0.01, 0)); r = 0.106 if art == "m" else 0.098; rf = fest("rumpf")
    def tuch(P, h0, rr, dk):
        a = np.arctan2(P[:, 0], P[:, 2]); q = np.hypot(P[:, 0], P[:, 2] + 0.004); h = h0 - 0.045 * np.cos(a) * (P[:, 2] > 0)
        w = 0.0032 * np.cos(a * 46) + 0.003 * np.cos((P[:, 1] - h) * 260)
        return (np.hypot((q - rr) / 1.0, (P[:, 1] - h) / 1.35) - dk - w) * 0.8
    F = Halb().plus(lambda P: tuch(P, 1.5, r + 0.014, 0.032), (0, 1.4, -0.18), (0.18, 1.58, 0.19)); F.plus(lambda P: tuch(P, 1.548, r + 0.002, 0.026), (0, 1.45, -0.17), (0.17, 1.62, 0.17), 0.004); K_.frei("band", 620, F, 0.0055, rf)
    G = K_.unter; x0 = 0.05
    ende = lambda P: np.maximum(np.maximum(np.abs(np.abs(P[:, 0]) - x0 - 0.05 * (1.45 - P[:, 1])) - 0.034, 1.17 - P[:, 1]), np.maximum(P[:, 1] - 1.47, vorn(P)))
    U = lambda P: G(P) + 0.003 * np.cos(P[:, 1] * 250) * (P[:, 1] < 1.45)
    K_.auf("band", 230, ende, 0.027, (0.0, 1.15, 0), (0.14, 1.49, 0.3), 0.01, unter=U, bindung=rf)
    K_.auf("hemd", 90, lambda P: np.maximum(ende(P), np.minimum(np.abs(P[:, 1] - 1.215), np.abs(P[:, 1] - 1.25)) - 0.007), 0.0295, (0.0, 1.19, 0), (0.14, 1.28, 0.3), 0.002, unter=U, bindung=rf)
    fr = lambda P: np.maximum(np.maximum(np.abs(np.abs(P[:, 0]) - x0 - 0.05 * (1.45 - P[:, 1])) - 0.032, np.maximum(1.135 - P[:, 1], P[:, 1] - 1.175)), np.maximum(vorn(P), 0.004 * np.cos(P[:, 0] * 420) + 0.0005))
    K_.auf("band", 130, fr, 0.021, (0.0, 1.12, 0), (0.14, 1.19, 0.3), 0.003, zelle=0.0045, unter=G, bindung=rf)
    return K_.t


def pelz(name):
    """Pelzkragen für die Leute aus Vocantia."""
    from haare import Zufall
    art = name.split("_")[1]; K_ = Kleid(art, lambda P: jacke(P, art, 0.01, 0)); z = Zufall(5); F = Halb(); r0 = 0.118 if art == "m" else 0.108
    for i in range(17):
        a = math.radians(4 + 176 * i / 16)
        for k, (dr, h, l) in enumerate(((0.0, 1.535, 0.05), (0.028, 1.508, 0.062), (0.055, 1.472, 0.06))):
            aa = a + z(-0.06, 0.06) + 0.06 * (k % 2); s, c = math.sin(aa), math.cos(aa); r = r0 + dr; hh = h - 0.035 * max(0, c) + 0.012 * max(0, -c); zz = -0.004
            q = [[s * r * 1.05, hh, c * r + zz, 0.019], [s * (r + 0.026) * 1.12, hh - l * 0.32, c * (r + 0.024) + zz, 0.022], [s * (r + 0.042) * 1.18 + z(-0.01, 0.01), hh - l, c * (r + 0.036) + zz, 0.005]]
            F.straehne(q, 6, 0.008)
    K_.t.netz(F.fertig(), 1150, "band", 0.0065, schatten=F, gewicht=fest("rumpf"), kraft=1.3, rot=lambda P: 0.35 * stufe(1.53 - P[:, 1], 0, 0.1)); return K_.t


# ---------- Am Kopf ----------

def K0(knochen, halb=False):
    import figuren as B
    return B.Teil(knochen, halb)


KAP = v(0, 0.262, -0.035)
def kapuze_innen(P):
    return smin(sdf.ellipsoid(P, KAP, (0.294, 0.307, 0.29)), sdf.kegel(P, (0, 0.1, -0.05), (0, -0.07, -0.02), 0.207, 0.122), 0.08)


def kapuze(name):
    """Kapuze mit offenem Gesicht und weichem Zipfel."""
    t = K0("kopf", True); c = v(0, 0.262, -0.035)
    def voll(P, d=0.0):
        q = sdf.ellipsoid(P, c, (0.322 + d, 0.335 + d, 0.318 + d)); u = sdf.kegel(P, (0, 0.1, -0.05), (0, -0.07, -0.02), 0.235 + d, 0.15 + d); q = smin(q, u, 0.08)
        az = np.arctan2(P[:, 0], -P[:, 2]); q = q - 0.006 * np.cos(az * 5 + P[:, 1] * 9) * stufe(-P[:, 2], 0, 0.2)
        return q
    def zipf(P): return sdf.kegel(P, (0, 0.47, -0.2), (0, 0.4, -0.42), 0.12, 0.024)
    aussen = lambda P: smax(smin(voll(P), zipf(P), 0.09), -0.06 - P[:, 1], 0.01)
    gesicht = lambda P: np.hypot(P[:, 0] / 0.232, (P[:, 1] - np.where(P[:, 1] > 0.22, 0.22, 0.22)) / np.where(P[:, 1] > 0.22, 0.262, 0.29)) - 1
    offen = lambda P: np.where(P[:, 2] > -0.02, gesicht(P) * 0.23, 9.0)
    F = Halb().plus(lambda P: smax(smax(aussen(P), -voll(P, -0.02), 0.004), -offen(P), 0.012), (0, -0.07, -0.46), (0.35, 0.63, 0.32)).fertig()
    t.netz(F, 900, "kleid", 0.0075, schatten=F, kraft=1.2)
    rand = lambda P: smax(smax(voll(P, 0.009), -voll(P, -0.024), 0.004), np.maximum(np.abs(offen(P) - 0.012) - 0.0165, -0.05 - P[:, 1]), 0.007)
    R = Halb().plus(rand, (0, -0.07, -0.05), (0.33, 0.56, 0.32)).fertig(); t.netz(R, 340, "kleidD", 0.006, schatten=lambda P: np.minimum(F(P), R(P)))
    return t


def haar_kapuze(name):
    """Haare, die vorn aus der Kapuze schauen. haar_kapuze_lang: zwei lange Strähnen."""
    from haare import Zufall, kappe, zug, strang, tonwert, fertig
    z = Zufall(91); F = Feld(); kappe(F, 0.02, 0.008)
    for s, n in ((1, 6), (-1, 4)):
        for i in range(n):
            u = i / (n - 1); strang(F, [(-0.2, 0.93 - 0.05 * u, 0.62 - 0.2 * u, 0.014, 0.024), (-0.2 + s * (0.42 + 0.15 * (s > 0)), 0.76 - 0.1 * u, 0.74 - 0.2 * u, 0.034, 0.033), (s * 0.84, 0.34 - 0.12 * u, 0.62 - 0.16 * u, 0.026, 0.03), (s * 0.97, 0.0 - 0.12 * u, 0.44 - 0.08 * u, 0.018, 0.012)], 10, ton=tonwert(z, 0.42))
    if name.endswith("lang"):
        for s in (-1, 1):
            for i in range(2):
                x = s * (0.186 - 0.024 * i); F.straehne([[x, 0.2, 0.18 - 0.012 * i, 0.022], [x * 1.03, 0.09, 0.196, 0.027], [x * 0.96 + s * 0.006, -0.03, 0.206 + 0.008 * i, 0.024], [x * 0.9 - s * 0.006, -0.12, 0.202, 0.016], [x * 0.92, -0.2 + 0.035 * i, 0.2, 0.004]], 16, 0.006, tonwert(z, 0.42))
    F.schnitt(lambda P: np.minimum(kapuze_innen(P), np.where((P[:, 2] > 0.14) & (P[:, 1] < 0.44), -1, 9)), 0.004)
    return fertig(F, 2100 if name.endswith("lang") else 1300, 0.007)


def hut(name):
    """Zauberhut: breite, gewellte Krempe, geknickte Spitze, Band mit Schnalle, kleine Sterne."""
    t = K0("kopf"); y0 = 0.405
    q = kurve([(0.36, .29, -.012, 0), (0.43, .278, -.016, 0), (0.55, .225, -.03, .004), (0.68, .165, -.052, .012), (0.78, .118, -.085, .016), (0.86, .08, -.14, .01), (0.91, .05, -.2, 0)], 80)
    def kegel(P, d=0.0):
        y = P[:, 1] - 0.09 * (P[:, 2] + 0.015); r, cz, cx = (np.interp(y, q[:, 0], q[:, i]) for i in (1, 2, 3)); a = np.arctan2(P[:, 0] - cx, P[:, 2] - cz)
        falt = 0.009 * np.exp(-((y - 0.635 - 0.02 * np.sin(a)) / 0.02) ** 2) + 0.008 * np.exp(-((y - 0.76 - 0.018 * np.cos(a)) / 0.017) ** 2)
        return smax((np.hypot(P[:, 0] - cx, P[:, 2] - cz) - r - d + falt) * 0.85, np.maximum(0.385 - y, y - 0.91), 0.012)
    F = Feld().plus(kegel, (-0.31, 0.36, -0.33), (0.31, 0.95, 0.31)); F.straehne([[0.004, 0.86, -0.17, 0.066], [0.0, 0.875, -0.25, 0.04], [-0.01, 0.835, -0.325, 0.022], [-0.015, 0.77, -0.36, 0.008]], 10, 0.03)
    def krempe(P):
        r = np.hypot(P[:, 0], P[:, 2] + 0.015); a = np.arctan2(P[:, 0], P[:, 2]); h = y0 + 0.09 * (P[:, 2] + 0.015) - 0.30 * np.maximum(0, r - 0.27) ** 1.4 + 0.05 * stufe(r, 0.3, 0.52) * np.cos(a * 2 + 0.3) * 0.5 + 0.008 * stufe(r, 0.3, 0.5) * np.sin(a * 5)
        return smax((np.abs(P[:, 1] - h) - 0.0095) * 0.9, r - 0.5 - 0.012 * np.cos(a * 3), 0.008)
    F.plus(krempe, (-0.53, 0.3, -0.54), (0.53, 0.5, 0.52), 0.03); t.netz(F, 2100, "kleid", 0.0085, kraft=1.1)
    y = lambda P: P[:, 1] - 0.09 * (P[:, 2] + 0.015)
    B_ = Feld().plus(lambda P: smax(smax(kegel(P, 0.009), np.abs(y(P) - 0.458) - 0.026, 0.004), -kegel(P) - 0.012, 0.002), (-0.31, 0.38, -0.33), (0.31, 0.53, 0.31)); t.netz(B_, 330, "akzent", 0.0065, weg=kegel)
    S = Feld().plus(lambda P: np.maximum(np.maximum(kegel(P, 0.0165), -P[:, 2]), np.maximum(kasten2(P[:, 0], y(P), 0, 0.458, 0.042, 0.037, 0.009), -kasten2(P[:, 0], y(P), 0, 0.458, 0.026, 0.021, 0.004))), (-0.05, 0.4, 0.1), (0.05, 0.55, 0.32)); t.netz(S, 150, "gold", 0.0045, weg=kegel)
    st = Feld()
    def sterne(P):
        a = np.arctan2(P[:, 0], P[:, 2] + 0.03); d = np.full(len(P), 9.0)
        for w, h, g in ((0.5, 0.56, 1.0), (-0.62, 0.6, 0.8), (-0.12, 0.71, 0.7), (1.7, 0.57, 0.9), (2.9, 0.6, 1.0), (-1.9, 0.55, 0.8)):
            x = np.angle(np.exp(1j * (a - w))) * 0.2; yy = y(P) - h; d = np.minimum(d, np.minimum(np.abs(x) / 0.32 + np.abs(yy), np.abs(x) + np.abs(yy) / 0.32) - 0.034 * g)
        return np.maximum(np.maximum(d, kegel(P, 0.0045)), -kegel(P) - 0.004)
    st.plus(sterne, (-0.3, 0.48, -0.32), (0.3, 0.8, 0.3)); t.netz(st, 330, "gold", 0.0045, weg=kegel, kraft=0); return t


def brille(name):
    """Runde Brille mit Goldrand."""
    t = K0("kopf", True); ax, ay, az = AUGE; c = v(ax + 0.002, ay - 0.004, az + 0.078); n = lambda P: P[:, 2] - c[2] + 0.4 * (P[:, 0] - c[0]) + 0.06 * (P[:, 1] - c[1])
    F = Halb().plus(lambda P: np.hypot(np.hypot(P[:, 0] - c[0], P[:, 1] - c[1]) - 0.066, n(P)) - 0.0056, c - v(0.08, 0.08, 0.045), c + v(0.08, 0.08, 0.045))
    F.straehne([[0.0, 0.272, 0.302, 0.005], [0.016, 0.27, 0.3, 0.005], [0.032, 0.262, 0.279, 0.0052]], 6, 0.002)
    F.straehne([[0.155, 0.27, 0.228, 0.0052], [0.225, 0.278, 0.15, 0.0052], [0.27, 0.283, 0.04, 0.0052], [0.272, 0.27, -0.05, 0.0048], [0.262, 0.235, -0.085, 0.004]], 14, 0.002); t.netz(F.fertig(), 480, "gold", 0.0038, kraft=0); return t


def ohrringe(name):
    t = K0("kopf", True); F = Halb().ring((0.262, 0.16, 0.0), 0.02, 0.0048, dreh=(0, 0, 90)).fertig(); t.netz(F, 170, "gold", 0.003, kraft=0); return t


def blume(name):
    """Blüte im Haar."""
    t = K0("kopf"); c = v(0.232, 0.395, 0.15); n = c - v(0, 0.27, 0); n /= np.linalg.norm(n); a = np.cross(n, v(0, 1, 0)); a /= np.linalg.norm(a); b = np.cross(a, n); F = Feld(); c = c + n * 0.02
    for i in range(6):
        w = i * math.tau / 6; d = a * math.cos(w) + b * math.sin(w); F.kegel(c + d * 0.014, c + d * 0.034 + n * 0.012, 0.0095, 0.0155, k=0.002)
    t.netz(F, 300, "rot", 0.0045); t.netz(Feld().ell(c + n * 0.014, (0.0125,) * 3), 50, "gold", 0.004, kraft=0)
    G = Feld()
    for w in (0.4, 2.4, 4.4): d = a * math.cos(w) + b * math.sin(w); G.straehne([[*(c + d * 0.03), 0.007], [*(c + d * 0.052 + n * 0.004), 0.012], [*(c + d * 0.078), 0.003]], 5, 0.001)
    t.netz(G, 110, "blatt", 0.0045); return t


def feder(name):
    """Schreibfeder hinter dem Ohr."""
    t = K0("kopf"); F = Feld(); bahn = kurve([[0.262, 0.24, 0.05, 0], [0.285, 0.33, 0.0, 0], [0.31, 0.43, -0.07, 0], [0.322, 0.52, -0.16, 0], [0.318, 0.58, -0.25, 0]], 26)[:, :3]
    def fahne(P):
        d = np.full(len(P), 9.0); L = len(bahn)
        for i in range(6, L - 1):
            u = i / (L - 1); q = P - bahn[i]; t_ = bahn[i + 1] - bahn[i]; l = np.linalg.norm(t_); t_ = t_ / l; s = np.cross(t_, v(1, 0.1, 0)); s /= np.linalg.norm(s); m = np.cross(s, t_)
            br = 0.034 * math.sin(math.pi * min(1, (u - 0.2) / 0.8) ** 0.8) + 0.004; kerb = 0.004 * np.cos((q @ t_ + i * l) * 230 + np.abs(q @ s) * 60)
            d = np.minimum(d, np.maximum(np.maximum(np.abs(q @ t_ - l / 2) - l * 0.6, np.abs(q @ s) - br - kerb), np.abs(q @ m) - 0.0042))
        return d
    F.plus(fahne, bahn.min(0) - 0.05, bahn.max(0) + 0.05); t.netz(F, 330, "papier", 0.0042, kraft=0.5)
    t.netz(Feld().straehne([[*b, 0.0045 - 0.0026 * i / 25] for i, b in enumerate(bahn)][::5], 14, 0), 90, "holz", 0.003, kraft=0); return t


def narbe(name):
    from koepfe import kopf_feld
    G = kopf_feld("w1", ohren=False, hals=False, tiefe=False); t = K0("kopf")
    f = lambda P: smax(G(P) - 0.0022, np.maximum(np.abs(P[:, 0] + 0.155 + 0.3 * (P[:, 1] - 0.15)) - 0.0045 * (1 - ((P[:, 1] - 0.155) / 0.05) ** 2), np.abs(P[:, 1] - 0.155) - 0.045), 0.002)
    t.netz(Feld().plus(f, (-0.2, 0.09, 0.08), (-0.11, 0.21, 0.24)), 50, "lippe", 0.003, kraft=0); return t


# ---------- Ausrüstung ----------

def amulett(name):
    """Kette mit leuchtendem Stein."""
    _, rock, art = name.split("_"); O = lambda P: smin(gewand(P, art, rock, arme=False, falten=0), schulter(P, art, 0.006), 0.05); d = v(0, 0.96, 0); t = K0("rumpf", True)
    kett = lambda P: np.maximum(np.abs(np.hypot(P[:, 0] / 0.1, (P[:, 1] - 1.47) / 0.185) - 1) * 0.1 - 0.0042 - 0.0016 * np.cos(P[:, 1] * 420), np.maximum(P[:, 1] - 1.49, vorn(P)))
    F = Halb().plus(lambda Q: (lambda P: smax(smax(O(P) - 0.019, kett(P), 0.002), -O(P) + 0.005, 0.002))(Q + d), (0, 0.3, 0), (0.13, 0.55, 0.3)).fertig(); t.netz(F, 230, "gold", 0.0036, kraft=0)
    # Lage des Anhängers auf dem Stoff suchen
    p = v(0, 1.268, 0.12)
    for _ in range(12): p[2] -= O(p[None])[0]
    p = p + v(0, 0, 0.02) - d
    t.netz(Halb().ell(p, (0.031, 0.036, 0.011)).fertig(), 90, "gold", 0.0045, kraft=0); t.netz(Halb().ell(p + v(0, 0, 0.008), (0.02, 0.025, 0.0105)).fertig(), 70, "kristall", 0.004, kraft=0); return t


def riemen_feld(art, rock="kurz", breite=0.018):
    O = lambda P: smin(gewand(P, art, rock, arme=False, falten=0), schulter(P, art, 0.006), 0.05)
    return lambda P: smax(np.abs(O(P) - 0.012) - 0.0075, np.maximum(np.abs(P[:, 0] * 0.83 + (P[:, 1] - 1.22) * 0.56) - breite, np.maximum(np.abs(P[:, 0]) - 0.235, 1.0 - P[:, 1])), 0.004), O


def riemen(name):
    """Lederriemen quer über die Brust."""
    t = K0("rumpf"); d = v(0, 0.96, 0); f, O = riemen_feld(name.split("_")[1])
    t.netz(Feld().plus(lambda Q: f(Q + d), (-0.28, 0.02, -0.24), (0.28, 0.56, 0.26)), 430, "leder", 0.0065, kraft=0.3)
    p = v(0.07, 1.22 - 0.07 * 0.83 / 0.56, 0.15)
    for _ in range(12): p[2] -= O(p[None])[0]
    F = Feld().quader(p - d + v(0, 0, 0.02), (0.03, 0.02, 0.006), rund=0.005, dreh=(0, 14, -56)); F.minus(lambda P: sdf.quader(P, p - d + v(0, 0, 0.026), (0.018, 0.0105, 0.012), 0.003, (0, 14, -56))); t.netz(F, 120, "gold", 0.004, kraft=0.2); return t


def dreh2(w, z):
    """Punkt im Rückengepäck: x quer, y längs, um w gekippt."""
    c, s = math.cos(w), math.sin(w); return lambda x, y, dz=0.0: v(x * c - y * s, 0.25 + x * s + y * c, z + dz)


def schwert(name):
    """Schwert in der Scheide auf dem Rücken, Griff über der rechten Schulter."""
    t = K0("rumpf"); r = dreh2(-0.62, -0.222); G = -math.degrees(0.62)
    def lok(P): Q = P - v(0, 0.25, -0.222); c, s = math.cos(-0.62), math.sin(-0.62); return Q[:, 0] * c + Q[:, 1] * s, -Q[:, 0] * s + Q[:, 1] * c, Q[:, 2]
    def scheide(P):
        x, y, z = lok(P); br = 0.036 - 0.012 * stufe(-y, 0.2, 0.42) * 1.6; return smax(np.hypot(np.maximum(np.abs(x) - br + 0.012, 0), z * 1.0) - 0.0145, np.maximum(y - 0.16, -0.43 - y), 0.006)
    t.netz(Feld().plus(scheide, (-0.4, -0.25, -0.26), (0.3, 0.45, -0.19)), 200, "leder", 0.006, kraft=0.3)
    def besch(P):
        x, y, z = lok(P); return smax(np.hypot(np.maximum(np.abs(x) - 0.026, 0), z) - 0.0185, np.minimum(np.abs(y - 0.14) - 0.02, np.minimum(np.abs(y + 0.06) - 0.008, np.abs(y + 0.41) - 0.026)), 0.004)
    t.netz(Feld().plus(besch, (-0.42, -0.28, -0.26), (0.32, 0.47, -0.19)), 260, "gold", 0.005, kraft=0.3)
    F = Feld(); F.straehne([[*r(-0.1, 0.205), 0.012], [*r(-0.05, 0.186), 0.0145], [*r(0.05, 0.186), 0.0145], [*r(0.1, 0.205), 0.012]], 8, 0); F.kugel(r(-0.105, 0.208), 0.0175, 0.004); F.kugel(r(0.105, 0.208), 0.0175, 0.004); F.kugel(r(0, 0.345), 0.026); t.netz(F, 330, "gold", 0.0048, kraft=0.3)
    F = Feld().kegel(r(0, 0.19), r(0, 0.33), 0.0165, 0.0155); F.verformen(lambda P, d: d + 0.0016 * np.cos((lok(P)[1] + lok(P)[0] * 0.5) * 420)); t.netz(F, 150, "dunkel", 0.0045, kraft=0)
    t.netz(Feld().ell(r(0, 0.345, -0.021), (0.013, 0.013, 0.009)), 40, "rot", 0.004, kraft=0); return t


def koecher(name):
    """Köcher mit Pfeilen und Bogen auf dem Rücken."""
    t = K0("rumpf"); r = dreh2(-0.42, -0.232)
    F = Feld().kegel(r(0.03, -0.24), r(0.03, 0.2), 0.048, 0.062); F.minus(lambda P: sdf.zylinder(P, r(0.03, 0.16), r(0.03, 0.3), 0.05, 0.002)); F.minus(lambda P: (r(0.03, 0.215) - P) @ (r(0, 1) - r(0, 0))); F.minus(lambda P: (P - r(0.03, -0.26)) @ (r(0, 1) - r(0, 0))); t.netz(F, 420, "leder", 0.006)
    F = Feld()
    for y, R in ((0.2, 0.064), (0.02, 0.0565), (-0.2, 0.0515)): F.zyl(r(0.03, y - 0.012), r(0.03, y + 0.012), R, rund=0.004)
    F.minus(lambda P: sdf.zylinder(P, r(0.03, 0.1), r(0.03, 0.3), 0.05, 0.002)); t.netz(F, 300, "gold", 0.0055, kraft=0.3)
    S, W, R_ = Feld(), Feld(), Feld()
    for i, (x, dz, h) in enumerate(((0.005, 0.012, 0.0), (0.03, -0.022, 0.03), (0.052, 0.014, 0.012), (0.03, 0.02, 0.045), (0.012, -0.018, 0.02))):
        S.kegel(r(x, 0.1, dz), r(x, 0.36 + h, dz), 0.0052, 0.0052); Z = R_ if i in (1, 3) else W; a = math.radians(40 * i)
        for k in range(3):
            w = a + k * math.tau / 3; dx, dd = math.cos(w), math.sin(w); p, q = r(x + dx * 0.013, 0.3 + h, dz + dd * 0.013), r(x + dx * 0.012, 0.365 + h, dz + dd * 0.012)
            Z.straehne([[*p, 0.003], [*(0.5 * (p + q) + (r(dx, 0) - r(0, 0) + v(0, 0, dd)) * 0.006), 0.0095], [*q, 0.004]], 4, 0)
    t.netz(S, 150, "holz", 0.0038, kraft=0); t.netz(W, 260, "papier", 0.004, kraft=0); t.netz(R_, 170, "rot", 0.004, kraft=0)
    # Bogen quer darunter
    b = dreh2(0.5, -0.2); pkt = [[-0.005, -0.5, 0.006], [-0.055, -0.44, 0.0085], [-0.03, -0.25, 0.0135], [0.012, -0.08, 0.0155], [0.02, 0, 0.0155], [0.012, 0.08, 0.0155], [-0.03, 0.25, 0.0135], [-0.055, 0.44, 0.0085], [-0.005, 0.5, 0.006]]
    F = Feld().straehne([[*b(x, y), q] for x, y, q in pkt], 26, 0); t.netz(F, 330, "holz", 0.0048, kraft=0.2)
    t.netz(Feld().kegel(b(0.02, -0.05), b(0.02, 0.05), 0.0195, 0.0195), 70, "dunkel", 0.005, kraft=0); t.netz(Feld().kegel(b(-0.02, -0.48), b(-0.02, 0.48), 0.0026, 0.0026), 40, "papier", 0.0028, kraft=0); return t


def laute(name):
    """Laute auf dem Rücken: bauchiger Korpus, Rosette, Saiten, abgeknickter Wirbelkasten."""
    t = K0("rumpf"); w = 0.6; z = -0.265; r = dreh2(w, z); c, s = math.cos(w), math.sin(w)
    def lok(P): Q = P - v(0, 0.25, z); return Q[:, 0] * c + Q[:, 1] * s, -Q[:, 0] * s + Q[:, 1] * c, Q[:, 2]
    def korpus(P):
        x, y, q = lok(P); b = np.interp(y, [-0.24, -0.2, -0.08, 0.02, 0.12, 0.2, 0.25], [0.02, 0.11, 0.165, 0.15, 0.095, 0.045, 0.025]); tief = b * 0.52
        rad = np.hypot(x / b, np.maximum(q, 0) / tief); rippe = 0.003 * np.abs(np.cos(np.arctan2(np.maximum(q, 0), x) * 6))
        return smax(smax((rad - 1) * tief * 0.9 + rippe * (q > 0.01), -0.012 - q, 0.008), np.maximum(-0.235 - y, y - 0.24), 0.02)
    F = Feld().plus(korpus, (-0.32, -0.05, z - 0.03), (0.32, 0.55, z + 0.1)); t.netz(F, 620, "holz", 0.0065)
    decke = lambda P: (lambda x, y, q: np.maximum(np.maximum(np.abs(q + 0.0125) - 0.003, np.abs(x) - np.interp(y, [-0.24, -0.2, -0.08, 0.02, 0.12, 0.2, 0.25], [0.02, 0.11, 0.165, 0.15, 0.095, 0.045, 0.025]) + 0.008), np.maximum(-0.225 - y, y - 0.2)))(*lok(P))
    t.netz(Feld().plus(decke, (-0.32, -0.05, z - 0.03), (0.32, 0.55, z)), 130, "papier", 0.0045, kraft=0.2)
    t.netz(Feld().plus(lambda P: (lambda x, y, q: np.maximum(np.abs(q + 0.0165) - 0.002, np.minimum(np.hypot(x, y - 0.03) - 0.036, np.abs(np.hypot(x, y - 0.03) - 0.045) - 0.003)))(*lok(P)), r(0, 0.03) - 0.07, r(0, 0.03) + 0.07), 170, "dunkel", 0.0035, kraft=0)
    F = Feld().quader(r(0, 0.32), (0.022, 0.13, 0.012), rund=0.008, dreh=(0, 0, math.degrees(w))); F.quader(r(0, 0.47, 0.03), (0.026, 0.05, 0.012), rund=0.006, dreh=(35, 0, math.degrees(w))); F.quader(r(0, -0.13, -0.017), (0.06, 0.009, 0.006), rund=0.004, dreh=(0, 0, math.degrees(w))); t.netz(F, 260, "leder", 0.0055, kraft=0.3)
    F = Feld()
    for i in range(4): F.kegel(r(-0.018 + i * 0.012, -0.13, -0.024), r(-0.012 + i * 0.008, 0.44, -0.014), 0.0016, 0.0016)
    for i in range(3):
        for k in (-1, 1): F.kegel(r(0, 0.445 + i * 0.022, 0.016 + i * 0.016), r(k * 0.043, 0.445 + i * 0.022, 0.016 + i * 0.016), 0.0042, 0.0075)
    t.netz(F, 260, "gold", 0.0034, kraft=0); return t


def stab(name):
    """Zauberstab: Ursprung = Boden, der Stein schwebt im Spiel (eigenes Gelenk)."""
    t = K0("ell_p"); F = Feld().straehne([[0, 0.02, 0, 0.021], [0.004, 0.5, 0.003, 0.0235], [-0.003, 1.0, 0, 0.024], [0.002, 1.3, 0, 0.0235], [0, 1.5, 0, 0.03]], 22, 0)
    F.verformen(lambda P, d: d + 0.0018 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 5 + P[:, 1] * 24)); t.netz(F, 420, "holz", 0.0065, kraft=0.3)
    F = Feld()
    for i in range(3):          # Krallen um den Kristall
        w = i * math.tau / 3; a, b = math.sin(w), math.cos(w); F.straehne([[a * 0.022, 1.46, b * 0.022, 0.0135], [a * 0.075, 1.54, b * 0.075, 0.0125], [a * 0.088, 1.65, b * 0.088, 0.0105], [a * 0.05, 1.745, b * 0.05, 0.004]], 10, 0.006)
    for y, r in ((1.47, 0.036), (1.42, 0.031), (1.2, 0.0275), (0.04, 0.0265)): F.zyl((0, y - 0.012, 0), (0, y + 0.012, 0), r, rund=0.004)
    t.netz(F, 620, "gold", 0.005, kraft=0.4); F = Feld().zyl((0, 1.0, 0), (0, 1.17, 0), 0.0275, rund=0.003); F.verformen(lambda P, d: d + 0.002 * np.cos(P[:, 1] * 330 + np.arctan2(P[:, 0], P[:, 2]))); t.netz(F, 170, "leder", 0.0048, kraft=0); return t


def wanderstab(name):
    """Knorriger Wanderstab mit eingerollter Spitze. Ursprung = Boden."""
    t = K0("ell_p"); F = Feld()
    F.straehne([[0, 0.01, 0, 0.02], [0.008, 0.35, 0.004, 0.0235], [-0.006, 0.7, -0.004, 0.0245], [0.004, 1.12, 0, 0.0245], [-0.004, 1.5, 0, 0.027], [-0.03, 1.66, 0, 0.0285], [-0.01, 1.79, 0, 0.027], [0.055, 1.83, 0, 0.024], [0.092, 1.765, 0, 0.0205], [0.055, 1.705, 0, 0.017], [0.028, 1.74, 0, 0.011]], 44, 0)
    for x, y, z, r in ((0.02, 0.36, 0.01, 0.018), (-0.024, 0.72, 0.004, 0.017), (0.012, 1.42, 0.018, 0.017), (-0.045, 1.61, 0.01, 0.02)): F.kugel((x, y, z), r, 0.016)
    F.verformen(lambda P, d: d + 0.0022 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 4 + P[:, 1] * 18)); t.netz(F, 900, "holz", 0.0062, kraft=0.5)
    F = Feld().zyl((0, 1.03, 0), (0, 1.18, 0), 0.029, rund=0.003); F.verformen(lambda P, d: d + 0.0022 * np.cos(P[:, 1] * 330)); F.zyl((0, 0.0, 0), (0, 0.035, 0), 0.0235, rund=0.004); t.netz(F, 200, "leder", 0.0048, kraft=0)
    B_ = Feld().straehne([[-0.012, 1.55, 0.03, 0.009], [-0.03, 1.47, 0.045, 0.0085], [-0.022, 1.38, 0.048, 0.003]], 6, 0); B_.straehne([[0.0, 1.55, 0.03, 0.009], [0.018, 1.45, 0.046, 0.0085], [0.012, 1.34, 0.044, 0.003]], 6, 0.003); B_.zyl((-0.006, 1.54, 0), (-0.008, 1.565, 0), 0.0325, rund=0.004); t.netz(B_, 230, "akzent", 0.0045, kraft=0); return t


def buch(name):
    """Dickes Buch mit Beschlägen. Eigenes Koordinatensystem: Deckel nach +z, Rücken bei −x."""
    t = K0("ell_n"); F = Feld(); F.quader((0, 0, 0.032), (0.1, 0.132, 0.0065), rund=0.005); F.quader((0, 0, -0.032), (0.1, 0.132, 0.0065), rund=0.005); F.kegel((-0.096, -0.125, 0), (-0.096, 0.125, 0), 0.036, 0.036); F.schnitt(lambda P: np.maximum(np.abs(P[:, 1]) - 0.132, np.abs(P[:, 2]) - 0.0385), 0.004)
    F.minus(lambda P: sdf.quader(P, (0.03, 0, 0), (0.12, 0.14, 0.0255), 0.002)); t.netz(F, 300, "rot", 0.0055, kraft=0.4)
    F = Feld().quader((0.002, 0, 0), (0.088, 0.123, 0.0262), rund=0.003); F.verformen(lambda P, d: d + 0.0009 * np.cos(P[:, 2] * 900)); t.netz(F, 90, "papier", 0.006, kraft=0.3)
    F = Feld()
    for x in (0.078,):
        for y in (-1, 1): F.quader((x, y * 0.11, 0), (0.0245, 0.0245, 0.0415), rund=0.004)
    for y in (-0.085, 0, 0.085): F.zyl((-0.096, y - 0.007, 0), (-0.096, y + 0.007, 0), 0.0405, rund=0.003)
    F.minus(lambda P: sdf.quader(P, (0, 0, 0), (0.09, 0.2, 0.036), 0.002)); F.quader((0.1, 0, 0), (0.006, 0.017, 0.04), rund=0.004); t.netz(F, 330, "gold", 0.0048, kraft=0.2)
    st = lambda P: np.maximum(np.minimum(np.minimum(np.abs(P[:, 0] - 0.005) / 0.32 + np.abs(P[:, 1]), np.abs(P[:, 0] - 0.005) + np.abs(P[:, 1]) / 0.32) - 0.05, np.abs(np.hypot(P[:, 0] - 0.005, P[:, 1]) - 0.054) - 0.0035), np.abs(P[:, 2] - 0.0385) - 0.0028)
    t.netz(Feld().plus(st, (-0.07, -0.07, 0.03), (0.08, 0.07, 0.045)), 230, "gold", 0.0035, kraft=0); return t


def schriftrolle(name):
    """Aufgerollte Schriftrolle, vor der Brust gehalten. Schrift nach +z."""
    t = K0("rumpf"); zz = lambda x: 0.012 * (x / 0.19) ** 2 + 0.004 * np.sin(x * 22)
    F = Feld().plus(lambda P: np.maximum(np.maximum(np.abs(P[:, 2] - zz(P[:, 0])) - 0.0032, np.abs(P[:, 0]) - 0.195), np.abs(P[:, 1]) - 0.158 - 0.003 * np.sin(P[:, 0] * 70)), (-0.2, -0.17, -0.02), (0.2, 0.17, 0.03))
    for s in (-1, 1): F.zyl((s * 0.2, -0.158, 0.012), (s * 0.2, 0.158, 0.012), 0.027, rund=0.003)
    t.netz(F, 420, "papier", 0.005, kraft=0.6)
    F = Feld()
    for s in (-1, 1):
        F.kegel((s * 0.2, -0.2, 0.012), (s * 0.2, 0.2, 0.012), 0.0125, 0.0125)
        for y in (-1, 1): F.ell((s * 0.2, y * 0.2, 0.012), (0.021, 0.013, 0.021), k=0.004)
    t.netz(F, 420, "holz", 0.005, kraft=0.3)
    zeilen = [(-0.03, 0.115, 0.085, 0.0062), (0.0, 0.078, 0.14, 0.0036), (-0.012, 0.053, 0.128, 0.0036), (0.0, 0.028, 0.14, 0.0036), (-0.03, 0.003, 0.11, 0.0036), (0.0, -0.034, 0.14, 0.0036), (-0.016, -0.059, 0.124, 0.0036), (-0.05, -0.084, 0.09, 0.0036)]
    f = lambda P: np.maximum(np.maximum(np.minimum.reduce([np.maximum(np.abs(P[:, 0] - x) - b, np.abs(P[:, 1] - y - 0.0014 * np.sin(P[:, 0] * 260)) - h) for x, y, b, h in zeilen]), 0.0012 - 0.004 * np.abs(np.sin(P[:, 0] * 58 + np.floor(P[:, 1] * 40) * 1.7))), np.abs(P[:, 2] - zz(P[:, 0]) - 0.0036) - 0.0018)
    t.netz(Feld().plus(f, (-0.16, -0.1, -0.01), (0.16, 0.13, 0.03)), 420, "dunkel", 0.0032, kraft=0)
    F = Feld().zyl((0.115, -0.105, 0.002), (0.115, -0.105, 0.0125), 0.026, rund=0.004); F.kegel((0.108, -0.12, 0.0055), (0.1, -0.15, 0.0055), 0.007, 0.009); F.kegel((0.122, -0.12, 0.0055), (0.132, -0.15, 0.0055), 0.007, 0.009); t.netz(F, 140, "rot", 0.004, kraft=0.3); return t


def eintragen(B):
    T = B.TEILE; T["hand_offen"] = hand; T["hand_faust"] = hand; T["fuesse"] = fuesse
    for a in "mw":
        T["hose_" + a] = hosen; T["tunika_" + a] = teil_tunika; T["tunika_kurz_" + a] = teil_tunika; T["robe_" + a] = teil_robe
        for n, f in dict(schuerze_kurz=schuerze, schuerze_lang=schuerze, panzer=panzer, umhang=umhang, schal=schal, pelz=pelz, riemen=riemen, amulett_kurz=amulett, amulett_lang=amulett).items(): T[f"{n}_{a}"] = f
    T["kleid_w"] = teil_kleid
    for n, f in dict(kapuze=kapuze, haar_kapuze=haar_kapuze, haar_kapuze_lang=haar_kapuze, hut=hut, brille=brille, ohrringe=ohrringe, blume=blume, feder=feder, narbe=narbe,
                     schwert=schwert, koecher=koecher, laute=laute, stab=stab, wanderstab=wanderstab, buch=buch, schriftrolle=schriftrolle).items(): T[n] = f
