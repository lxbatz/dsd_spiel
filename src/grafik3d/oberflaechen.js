// Relief für die Grafikstufe „Hoch“: Fugen, Ziegel, Balken und Maserung fangen Licht und Schatten (Normal Maps).
// Alles wird beim Laden berechnet, nichts wird heruntergeladen. Auf „Mittel“ und „Niedrig“ bleibt alles wie zuvor,
// dort kostet das Relief weder Rechenzeit noch Speicher.
//
// Drei Wege:
//   1. Gemalte Texturen (Mauer, Dach, Holz, Fachwerk): Dunkle Fugen liegen tief, helle Flächen hoch. Das Relief entsteht
//      aus dem gemalten Bild und passt deshalb immer genau. Kennzeichnen mit mitRelief(canvas, "stein").
//   2. Große Böden: eine feine, wiederholte Struktur (Erde, Schnee). Kennzeichnen mit mitRelief(canvas, "erde", meter).
//   3. Einfarbige Steine und Hölzer ohne Textur: feine Struktur von drei Seiten aufgelegt („triplanar“), je nach Farbe.

import * as THREE from "../../vendor/three.module.min.js";
import { hash } from "../grafik16/pinsel.js";

/** Merkt sich an der gemalten Leinwand, welches Relief dazu passt. meter: Breite und Tiefe des Bodens (nur bei Böden). */
export function mitRelief(c, art, meter = null) {
  c.relief = { art, meter };
  return c;
}

// tiefe: Stärke; korn: feine Unebenheit; umgekehrt: Dunkles steht vor (Balken im Fachwerk)
const AUS_BILD = {
  stein: { tiefe: 9, korn: 0.14 },
  fels: { tiefe: 7, korn: 0.26 },
  ziegel: { tiefe: 9, korn: 0.08 },
  holz: { tiefe: 12, korn: 0.02 },
  fachwerk: { tiefe: 4, korn: 0.09, umgekehrt: true },
  platten: { tiefe: 5, korn: 0.05 },
  borke: { tiefe: 7, korn: 0.1 },
};
const KACHEL_METER = 3;        // So groß ist eine Kachel der Bodenstruktur in der Welt

// ---------- Rauschen (nahtlos wiederholbar) ----------

const kurve = (t) => t * t * (3 - 2 * t);
function rauschen(x, y, zelleX, zelleY, N, s) {
  const px = N / zelleX, py = N / zelleY, gx = x / zelleX, gy = y / zelleY, x0 = Math.floor(gx), y0 = Math.floor(gy);
  const fx = kurve(gx - x0), fy = kurve(gy - y0), x1 = (x0 + 1) % px, y1 = (y0 + 1) % py;
  const a = hash(x0 % px, y0 % py, s), b = hash(x1, y0 % py, s), c = hash(x0 % px, y1, s), d = hash(x1, y1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
const wolken = (x, y, zelle, N, s) => rauschen(x, y, zelle, zelle, N, s) * 0.57 + rauschen(x, y, zelle / 2, zelle / 2, N, s + 5) * 0.29 + rauschen(x, y, zelle / 4, zelle / 4, N, s + 9) * 0.14;

// ---------- Höhen in eine Normal Map umrechnen ----------

function normalTextur(hoehe, w, h, tiefe, nahtlos) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d"), bild = g.createImageData(w, h), d = bild.data;
  const rand = nahtlos ? (v, n) => (v + n) % n : (v, n) => Math.max(0, Math.min(n - 1, v));
  for (let y = 0; y < h; y++) {
    const oben = rand(y - 1, h) * w, unten = rand(y + 1, h) * w, zeile = y * w;
    for (let x = 0; x < w; x++) {
      const nx = -(hoehe[zeile + rand(x + 1, w)] - hoehe[zeile + rand(x - 1, w)]) * tiefe;
      const ny = (hoehe[unten + x] - hoehe[oben + x]) * tiefe;     // Bildzeile nach unten = v nach unten
      const l = 127.5 / Math.sqrt(nx * nx + ny * ny + 1), j = (zeile + x) * 4;
      d[j] = nx * l + 127.5; d[j + 1] = ny * l + 127.5; d[j + 2] = l + 127.5; d[j + 3] = 255;
    }
  }
  g.putImageData(bild, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  if (nahtlos) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

let _korn = null;
/** Feine Körnung, einmal berechnet und für alle Bilder benutzt */
function kornFeld() {
  if (_korn) return _korn;
  _korn = new Float32Array(256 * 256);
  for (let i = 0; i < _korn.length; i++) _korn[i] = rauschen(i % 256, i >> 8, 8, 8, 256, 3);
  return _korn;
}

/** Relief aus dem gemalten Bild. Kleine Bilder werden dafür verdoppelt, sonst wirken die Kanten stufig. */
function ausBild(quelle, { tiefe, korn, umgekehrt }, nahtlos) {
  const f = Math.max(quelle.width, quelle.height) <= 512 ? 2 : 1, w = quelle.width * f, h = quelle.height * f;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(quelle, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, roh = new Float32Array(w * h), weich = new Float32Array(w * h);
  for (let i = 0; i < roh.length; i++) {
    const hell = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255;
    roh[i] = umgekehrt ? 1 - hell : hell;
  }
  const kf = kornFeld();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const l = y * w + (x ? x - 1 : 0), r = y * w + Math.min(w - 1, x + 1), o = (y ? y - 1 : 0) * w + x, u = Math.min(h - 1, y + 1) * w + x, i = y * w + x;
    weich[i] = (roh[i] * 2 + roh[l] + roh[r] + roh[o] + roh[u]) / 6 + (kf[(y % 256) * 256 + (x % 256)] - 0.5) * korn;
  }
  return normalTextur(weich, w, h, tiefe, nahtlos);
}

let _erde = null;
/** Boden: weiche Buckel, Krümel und einzelne Kiesel */
function erde() {
  if (_erde) return _erde;
  const N = 256, hoehe = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) hoehe[y * N + x] = wolken(x, y, 64, N, 11) * 1.6 + wolken(x, y, 16, N, 23) * 0.75;
  for (let i = 0; i < 70; i++) {
    const cx = hash(i, 1, 61) * N, cy = hash(i, 2, 61) * N, r = 2.5 + hash(i, 3, 61) * 4;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const q = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r);
      if (q < 1) hoehe[((y + N) % N) * N + ((x + N) % N)] += Math.sqrt(1 - q) * 0.4;
    }
  }
  return (_erde = normalTextur(hoehe, N, N, 1.5, true));
}

// ---------- Weg 1 und 2: Materialien mit Textur ----------

const fertig = new WeakMap();  // gemalte Leinwand → Normal Map (Kopien einer Textur teilen sich das Relief)

function normalFuer(map) {
  const { art, meter } = map.image.relief;
  if (art === "erde") {
    const t = erde().clone();
    t.repeat.set(map.repeat.x * meter[0] / KACHEL_METER, map.repeat.y * meter[1] / KACHEL_METER);
    return t;
  }
  if (!fertig.has(map.image)) fertig.set(map.image, ausBild(map.image, AUS_BILD[art], map.wrapS === THREE.RepeatWrapping));
  const t = fertig.get(map.image).clone();
  t.repeat.copy(map.repeat); t.offset.copy(map.offset); t.center.copy(map.center); t.rotation = map.rotation;
  return t;
}

// ---------- Weg 3: einfarbige Materialien ----------

const N3 = 256;
/** Feinstruktur: R, G = Steigung der Höhe, B = Helligkeit */
function feinTextur(hoeheFn, hellFn) {
  const hoehe = new Float32Array(N3 * N3), c = document.createElement("canvas");
  c.width = c.height = N3;
  const g = c.getContext("2d"), bild = g.createImageData(N3, N3), d = bild.data;
  for (let y = 0; y < N3; y++) for (let x = 0; x < N3; x++) hoehe[y * N3 + x] = hoeheFn(x, y);
  for (let y = 0; y < N3; y++) for (let x = 0; x < N3; x++) {
    const j = (y * N3 + x) * 4;
    const du = hoehe[y * N3 + (x + 1) % N3] - hoehe[y * N3 + (x + N3 - 1) % N3];
    const dv = hoehe[((y + N3 - 1) % N3) * N3 + x] - hoehe[((y + 1) % N3) * N3 + x];
    d[j] = 127.5 + du * 510; d[j + 1] = 127.5 + dv * 510; d[j + 2] = 255 * hellFn(hoehe[y * N3 + x]); d[j + 3] = 255;
  }
  g.putImageData(bild, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const FEIN = {
  stein: {
    skala: 0.45, hoehe: 0.055, farbe: 0.7,
    karte: () => feinTextur((x, y) => {
      const riss = Math.abs(wolken(x, y, 64, N3, 31) - 0.5);
      return wolken(x, y, 32, N3, 41) * 0.7 + rauschen(x, y, 4, 4, N3, 43) * 0.12 - Math.max(0, 1 - riss / 0.018) * 0.16;
    }, (h) => 0.5 + (h - 0.4) * 0.7),
  },
  holz: {
    skala: 0.7, hoehe: 0.030, farbe: 0.8,
    karte: () => feinTextur((x, y) => rauschen(x, y, 8, 64, N3, 51) * 0.5 + rauschen(x, y, 4, 32, N3, 53) * 0.35 + rauschen(x, y, 16, 128, N3, 57) * 0.4, (h) => 0.5 + (h - 0.62) * 0.7),
  },
};
const feinKarten = new Map();
const hsl = {};

/** Stein, Holz oder nichts – nach der Farbe. Laub, Stoff, Metall, Schnee und Leuchtendes bleiben glatt. */
function feinArt(m) {
  if (m.transparent || m.map || m.metalness > 0.25 || m.roughness < 0.6) return null;
  if (m.emissive?.getHex() && m.emissiveIntensity > 0) return null;
  if (m.vertexColors) return m.flatShading && m.roughness >= 0.95 ? "stein" : null;    // Felsen mit Farbverlauf
  m.color.getHSL(hsl, THREE.SRGBColorSpace);
  if (hsl.l < 0.1 || hsl.l > 0.88) return null;
  if (hsl.s < 0.2 || (hsl.s < 0.36 && hsl.h > 0.5 && hsl.h < 0.85)) return "stein";      // grau, bläulich, violett
  if (hsl.h > 0.03 && hsl.h < 0.12 && hsl.s < 0.62) return hsl.l < 0.5 ? "holz" : "stein";
  return null;
}

function feinAuflegen(m, art) {
  const d = FEIN[art];
  if (!feinKarten.has(art)) feinKarten.set(art, d.karte());
  const werte = { feinKarte: { value: feinKarten.get(art) }, feinSkala: { value: d.skala }, feinHoehe: { value: d.hoehe }, feinFarbe: { value: d.farbe } };
  m.customProgramCacheKey = () => "fein";
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, werte);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vFeinPos; varying vec3 vFeinNor;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFeinPos = position; vFeinNor = normal;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
uniform sampler2D feinKarte; uniform float feinSkala, feinHoehe, feinFarbe;
varying vec3 vFeinPos; varying vec3 vFeinNor;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
vec3 fW = pow(abs(normalize(vFeinNor)), vec3(4.0)); fW /= fW.x + fW.y + fW.z;
vec3 fP = vFeinPos * feinSkala, fPx = dFdx(fP), fPy = dFdy(fP);
vec3 fA = texture2D(feinKarte, fP.zy).rgb, fB = texture2D(feinKarte, fP.xz).rgb, fC = texture2D(feinKarte, fP.xy).rgb;
// In der Ferne ausblenden, sonst flimmern Einzelheiten, die kleiner als ein Bildpunkt sind
float fM = 1.0 - smoothstep(0.006, 0.03, max(length(fPx), length(fPy)));
diffuseColor.rgb *= 1.0 + (fA.b * fW.x + fB.b * fW.y + fC.b * fW.z - 0.5) * 2.0 * feinFarbe * fM;`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
if (fM > 0.0) {
  // Steigung im Raum aus den drei Ansichten, daraus die geneigte Normale (wie eine Bump Map, aber ohne weitere Texturzugriffe)
  vec3 st = vec3(0.0, fA.g - 0.5, fA.r - 0.5) * fW.x + vec3(fB.r - 0.5, 0.0, fB.g - 0.5) * fW.y + vec3(fC.r - 0.5, fC.g - 0.5, 0.0) * fW.z;
  vec2 dH = vec2(dot(st, fPx), dot(st, fPy)) * feinHoehe * ${N3}.0 / feinSkala * 0.5 * fM;
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
  vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
  float det = dot(sx, r1) * faceDirection;
  normal = normalize(abs(det) * normal - sign(det) * (dH.x * r1 + dH.y * r2));
}`);
  };
}

const OHNE = THREE.Material.prototype.onBeforeCompile, OHNE_KEY = THREE.Material.prototype.customProgramCacheKey;

/** Relief in einer ganzen Karte an- oder abschalten. Aufruf beim Betreten und bei jedem Wechsel der Grafikstufe. */
export function reliefSetzen(szene, an) {
  const gesehen = new Set();
  szene.traverse((o) => {
    if (!o.isMesh || o.userData.figur) return;
    for (const m of [].concat(o.material)) {
      if (!m?.isMeshStandardMaterial || gesehen.has(m)) continue;
      gesehen.add(m);
      if (m.map?.image?.relief) {
        if (an === Boolean(m.normalMap)) continue;
        if (an) m.normalMap = normalFuer(m.map);
        else { m.normalMap.dispose(); m.normalMap = null; }
        m.needsUpdate = true;
      } else if (an ? m.onBeforeCompile === OHNE : m.userData.relief) {
        const art = an ? feinArt(m) : null;
        if (an && !art) continue;
        if (an) feinAuflegen(m, art);
        else { m.onBeforeCompile = OHNE; m.customProgramCacheKey = OHNE_KEY; }
        m.userData.relief = an;
        m.needsUpdate = true;
      }
    }
  });
}
