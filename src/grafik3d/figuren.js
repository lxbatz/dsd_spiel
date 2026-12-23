// Figuren der 3D-Version.
// Die Teile (Köpfe, Frisuren, Körper, Kleidung, Ausrüstung) sind in Blender modelliert (tools/blender/figuren.py).
// figurteile.js setzt sie nach AUSSEHEN (grafik16/figuren.js) zusammen, damit Porträts und Figuren zusammenpassen;
// hier stehen Gelenke, Mimik und Bewegung. Außerdem: der Formen-Sammler „Teile“ für Welt-Objekte, Wächter und Bosse.

import * as THREE from "../../vendor/three.module.min.js";
import { borkenMaterial, borkenTextur, borkeAnlegen } from "./borke.js";
import { PORTRAITS } from "../grafik16/portraits.js";
import { aufbauen } from "./figurteile.js";

// ---------- Materialien ----------

const materialien = new Map();
/** Einfaches, zwischengespeichertes Material für Welt-Objekte. */
export function mat(farbe, opt = {}) {
  const key = `${farbe}|${JSON.stringify(opt)}`;
  if (!materialien.has(key)) {
    materialien.set(key, new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.85, flatShading: true, ...opt }));
  }
  return materialien.get(key);
}

const FIGUR_MAT = {
  matt: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.74, metalness: 0 }),
  stoff: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }),
  glanz: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.75 }),
  leucht: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
};

// ---------- Formen-Sammler ----------

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _c2 = new THREE.Color();

const geoCache = new Map();
function geo(key, bauen) {
  if (!geoCache.has(key)) geoCache.set(key, bauen());
  return geoCache.get(key);
}
const KUGEL = () => geo("kugel", () => new THREE.SphereGeometry(1, 22, 16));
const KUGEL_K = () => geo("kugelk", () => new THREE.SphereGeometry(1, 12, 9));
const ZYL = (oben = 1, unten = 1, seg = 16) => geo(`zyl${oben}|${unten}|${seg}`, () => new THREE.CylinderGeometry(oben, unten, 1, seg));
const KAPSEL = () => geo("kapsel", () => new THREE.CapsuleGeometry(1, 1, 6, 14));
const RING = (dicke = 0.25, bogen = Math.PI * 2) => geo(`ring${dicke}|${bogen}`, () => new THREE.TorusGeometry(1, dicke, 10, 28, bogen));
const KASTEN = () => geo("kasten", () => new THREE.BoxGeometry(1, 1, 1));
const KEGEL = (seg = 16) => geo(`kegel${seg}`, () => new THREE.ConeGeometry(1, 1, seg));
const V = (x, y) => new THREE.Vector2(x, y);
const DREH = (punkte, seg = 22, key, phiStart = 0, phiLaenge = Math.PI * 2) =>
  geo(key ?? `dreh${punkte.map((p) => p.x.toFixed(3) + "," + p.y.toFixed(3)).join(";")}|${seg}`, () => new THREE.LatheGeometry(punkte, seg, phiStart, phiLaenge));

// Schon hier anlegen, die Textur kommt beim ersten Baum dazu: Three.js zeichnet ältere Materialien zuerst.
// So verdecken die dicken Stämme alles, was hinter ihnen liegt, und die Grafikkarte muss es nicht mehr malen.
const BORKE = borkenMaterial({ vertexColors: true, textur: false });
const borkeMat = () => { BORKE.map ??= borkenTextur(); return BORKE; };

/** Sammelt Formen und fügt sie pro Material zu einem Mesh zusammen. */
class Teile {
  constructor() { this.listen = {}; }

  /**
   * form:  Geometrie (Einheitsgröße), farbe: Hex-Farbe
   * p, r, s: Position, Drehung (Euler), Größe (Zahl oder [x,y,z])
   * opt.art: matt | stoff | glanz | leucht | borke (Baumstämme), opt.verlauf: Abdunkeln nach unten (0..1)
   */
  add(form, farbe, p = [0, 0, 0], r = [0, 0, 0], s = 1, opt = {}) {
    const sk = typeof s === "number" ? [s, s, s] : s;
    _m.compose(_p.set(p[0], p[1], p[2]), _q.setFromEuler(_e.set(r[0], r[1], r[2], r[3] ?? "XYZ")), _s.set(sk[0], sk[1], sk[2]));
    const g = form.clone().applyMatrix4(_m);
    const pos = g.attributes.position;
    const n = pos.count;
    const farben = new Float32Array(n * 3);
    _c.set(farbe);
    const verlauf = opt.verlauf ?? 0;
    let y0 = 0, y1 = 1;
    if (verlauf) { g.computeBoundingBox(); y0 = g.boundingBox.min.y; y1 = g.boundingBox.max.y; }
    const ziel = opt.zu ? _c2.set(opt.zu) : null;
    for (let i = 0; i < n; i++) {
      let r0 = _c.r, g0 = _c.g, b0 = _c.b;
      if (verlauf || ziel) {
        const t = (pos.getY(i) - y0) / Math.max(1e-5, y1 - y0);
        if (ziel) { r0 += (ziel.r - r0) * (1 - t); g0 += (ziel.g - g0) * (1 - t); b0 += (ziel.b - b0) * (1 - t); }
        const k = 1 - verlauf * (1 - t);
        r0 *= k; g0 *= k; b0 *= k;
      }
      farben[i * 3] = r0; farben[i * 3 + 1] = g0; farben[i * 3 + 2] = b0;
    }
    g.setAttribute("color", new THREE.BufferAttribute(farben, 3));
    const art = opt.art ?? "matt";
    if (art === "borke") borkeAnlegen(g, Math.max(sk[0], sk[2]), sk[1]);
    (this.listen[art] ??= []).push(g);
    return this;
  }

  /** Fügt die gesammelten Formen als Meshes in die Gruppe ein. */
  in(gruppe, { schatten = true } = {}) {
    for (const [art, liste] of Object.entries(this.listen)) {
      if (!liste.length) continue;
      const m = new THREE.Mesh(zusammenfuegen(liste, art === "borke"), art === "borke" ? borkeMat() : FIGUR_MAT[art]);
      m.castShadow = schatten && art !== "leucht";
      m.receiveShadow = art !== "leucht";
      if (art !== "borke") m.userData.figur = true;     // Borke bekommt auf „Hoch“ ein Relief
      gruppe.add(m);
    }
    this.listen = {};
    return gruppe;
  }
}

function zusammenfuegen(liste, mitUv = false) {
  let nv = 0, ni = 0;
  for (const g of liste) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3);
  const uv = mitUv ? new Float32Array(nv * 2) : null;
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0;
  for (const g of liste) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, vo * 3);
    nor.set(g.attributes.normal.array, vo * 3);
    col.set(g.attributes.color.array, vo * 3);
    uv?.set(g.attributes.uv.array, vo * 2);
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[io + i] = a[i] + vo; io += a.length; }
    else { for (let i = 0; i < n; i++) idx[io + i] = vo + i; io += n; }
    vo += n;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  out.setAttribute("color", new THREE.BufferAttribute(col, 3));
  if (uv) out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere();
  return out;
}

// ---------- Figur zu wenigen großen Teilen verschmelzen ----------
// Jedes Mesh kostet einen Zeichenaufruf (und einen zweiten für den Schatten). Eine Figur hat etwa 20 bis 40 davon.
// Deshalb werden alle Teile zu höchstens drei Meshes verschmolzen. Die Gelenk-Gruppen bleiben und bewegen die Teile
// weiter: Jeder Eckpunkt gehört zu genau einem Gelenk, die Grafikkarte rechnet seine Lage aus.
// Das Aussehen bleibt gleich, auch Rauheit und Metallglanz stecken in den Eckpunkten.

const KLEIN = 0.12;   // kleinere Teile werfen keinen Schatten (wie in schatten.js)
const EINS = new THREE.Matrix4();

function einGelenk(shader) {
  shader.vertexShader = shader.vertexShader
    .replace("#include <skinbase_vertex>", "mat4 gelenk = bindMatrixInverse * getBoneMatrix( skinIndex.x );")
    .replace("#include <skinnormal_vertex>", "objectNormal = ( gelenk * vec4( objectNormal, 0.0 ) ).xyz;")
    .replace("#include <skinning_vertex>", "transformed = ( gelenk * vec4( transformed, 1.0 ) ).xyz;");
}
function mitFlaeche(shader) {
  einGelenk(shader);
  shader.vertexShader = shader.vertexShader
    .replace("void main() {", "attribute vec2 flaeche;\nvarying vec2 vFlaeche;\nvoid main() {\n  vFlaeche = flaeche;");
  shader.fragmentShader = shader.fragmentShader
    .replace("void main() {", "varying vec2 vFlaeche;\nvoid main() {")
    .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vFlaeche.x;")
    .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vFlaeche.y;");
}
const VERBUND_MAT = {
  koerper: new THREE.MeshStandardMaterial({ vertexColors: true }),
  leucht: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  schatten: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }),
};
VERBUND_MAT.koerper.onBeforeCompile = mitFlaeche;
VERBUND_MAT.leucht.onBeforeCompile = einGelenk;
VERBUND_MAT.schatten.onBeforeCompile = einGelenk;

/**
 * Verschmilzt alle Teile (aus Teile.in) unter wurzel. Meshes mit eigenem Material (glühende Augen, Eis, Flughaut …)
 * bleiben einzeln. klein: Radius, unter dem Teile keinen Schatten werfen (bei vergrößerten Figuren kleiner wählen).
 * wurzel ist die Gruppe, die sich als Ganzes bewegt; darunter darf nichts einzeln ausgeblendet werden.
 */
export function figurVerschmelzen(wurzel, klein = KLEIN) {
  wurzel.updateMatrixWorld(true);
  const huelle = new THREE.Box3().setFromObject(wurzel).applyMatrix4(wurzel.matrixWorld.clone().invert());
  const art = new Map(Object.entries(FIGUR_MAT).map(([k, m]) => [m, k]));
  const toepfe = {}, gelenke = [];
  const sammeln = (o) => {
    if (!o.visible) return;
    if (o.isMesh && art.has(o.material) && o.matrixWorld.determinant() > 0) {   // gespiegelte Teile (Drachenflügel) bleiben einzeln, sonst sähe man ihre Innenseite
      const a = art.get(o.material);
      const wirft = o.castShadow && o.geometry.boundingSphere.radius >= klein;
      (toepfe[a === "leucht" ? "leucht" : wirft ? "mitSchatten" : "ohneSchatten"] ??= []).push([o, a]);
    }
    o.children.forEach(sammeln);
  };
  sammeln(wurzel);
  const skelett = new THREE.Skeleton([], []);
  for (const [topf, liste] of Object.entries(toepfe)) {
    const anzahl = liste.reduce((n, [o]) => n + o.geometry.attributes.position.count, 0);
    const knoten = new Uint8Array(anzahl * 4), gewicht = new Uint8Array(anzahl * 4), flaeche = new Uint8Array(anzahl * 2);
    let v = 0;
    for (const [o, a] of liste) {
      let nr = gelenke.indexOf(o.parent);
      if (nr < 0) nr = gelenke.push(o.parent) - 1;
      const m = FIGUR_MAT[a];
      for (let i = o.geometry.attributes.position.count; i > 0; i--, v++) {
        knoten[v * 4] = nr; gewicht[v * 4] = 255;
        if (a !== "leucht") { flaeche[v * 2] = Math.round(m.roughness * 255); flaeche[v * 2 + 1] = Math.round(m.metalness * 255); }
      }
    }
    const g = zusammenfuegen(liste.map(([o]) => o.geometry));
    g.setAttribute("skinIndex", new THREE.BufferAttribute(knoten, 4));
    g.setAttribute("skinWeight", new THREE.BufferAttribute(gewicht, 4, true));
    if (topf !== "leucht") g.setAttribute("flaeche", new THREE.BufferAttribute(flaeche, 2, true));
    const mesh = new THREE.SkinnedMesh(g, topf === "leucht" ? VERBUND_MAT.leucht : VERBUND_MAT.koerper);
    mesh.customDepthMaterial = VERBUND_MAT.schatten;
    mesh.castShadow = topf === "mitSchatten";
    mesh.receiveShadow = topf !== "leucht";
    mesh.userData.figur = true;
    mesh.bind(skelett, EINS);
    // Feste Hülle mit etwas Luft für die Bewegungen (sonst müsste sie über alle Gelenke berechnet werden)
    mesh.boundingBox = huelle.clone();
    mesh.boundingSphere = huelle.getBoundingSphere(new THREE.Sphere());
    mesh.boundingSphere.radius = mesh.boundingSphere.radius * 1.25 + 0.1;
    for (const [o] of liste) o.removeFromParent();
    wurzel.add(mesh);
  }
  skelett.bones = gelenke;
  skelett.boneInverses = gelenke.map(() => EINS);
  skelett.init();
  return () => { for (const o of [...wurzel.children]) if (o.isSkinnedMesh) o.geometry.dispose(); skelett.dispose(); };
}

function gruppe(eltern, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  eltern.add(g);
  return g;
}

export function farbeMal(hex, f) {
  return `#${new THREE.Color(hex).multiplyScalar(f).getHexString()}`;
}

// ---------- Maße ----------

const HUEFTE = 0.86;      // Höhe der Hüftgelenke
const OBERSCHENKEL = 0.38;
const RUMPF_Y = 0.96;     // Unterkante des Oberkörpers
const SCHULTER_Y = 0.44;  // relativ zum Oberkörper
const KOPF_Y = 0.6;       // relativ zum Oberkörper
const AUGE = [0.092, 0.262, 0.176]; // Augapfel relativ zum Kopfgelenk (wie in tools/blender/koepfe.py)
const MUND_Y = 0.118;
const GRIFF = [-0.044, -0.296, 0]; // Mitte der rechten Faust relativ zum Ellbogen

// ---------- Ruheanimation ----------
// Wer steht, steht nicht still: Atmen, Gewicht verlagern, sich umschauen. Figuren der Spielwelt (npc_…)
// machen dazu ab und zu eine kleine Geste, passend zu ihrer Ausrüstung. Jede Figur hat ihren eigenen Takt.

const GESTEN = {
  strecken: { dauer: 2.6 },
  verschraenken: { dauer: 5.5 },
  nacken: { dauer: 2.8 },
  stirn: { dauer: 2.4 },
  pruefen: { dauer: 3.4 },
};

// Grundhaltungen: Nicht alle stehen gleich. Wer eine Haltung mit den Armen hat, macht nur noch kleine Gesten.
export const GRUNDHALTUNG = {
  npc_wilma: "hueften", npc_borin: "verschraenkt", npc_torvald: "verschraenkt", npc_kassia: "hueften", npc_daria: "hueften",
  npc_talos: "ruecken", npc_ilias: "breit", npc_kleon: "denker", npc_daphne: "hueften", npc_brynja: "hueften", npc_fennick: "breit", npc_nerea: "ruecken",
};
const ARMHALTUNG = new Set(["ruecken", "denker", "hueften", "verschraenkt"]);

/** Haltung der Arme, die etwas tragen: [Arm vor/zurück, Arm seitlich, Ellbogen beugen, Ellbogen nach innen, Mitschwingen beim Gehen]. Arm 0 = linke, 1 = rechte Hand. */
const TRAGEN = {
  stab: { 1: [-0.36, 0.2, -1.12, 0, 0.16] }, wanderstab: { 1: [-0.36, 0.2, -1.12, 0, 0.16] },
  buch: { 0: [-0.12, 0.0, -1.62, 0.62, 0.06] },
  schriftrolle: { 0: [-0.36, 0.1, -1.05, 0, 0], 1: [-0.36, -0.1, -1.05, 0, 0] },
};

function ruheZustand(d, schluessel) {
  const npc = typeof schluessel === "string" && schluessel.startsWith("npc_");
  const grund = (npc && (d.haltung ?? GRUNDHALTUNG[schluessel])) || "gerade";
  const gesten = d.extra in TRAGEN || ARMHALTUNG.has(grund) ? ["nacken"] : ["strecken", "verschraenken", "nacken", "stirn", "pruefen"];
  return {
    grund,
    gesten: npc ? gesten : [],
    takt: 0.28 + Math.random() * 0.14,       // Gewichtsverlagerung
    versatz: Math.random() * 10,
    naechste: 2 + Math.random() * 8,          // erste Geste
    blickWechsel: 0, blickY: 0, blickX: 0,
    aktion: null, start: 0,
    haltung: { arm: [[0, -0.1], [0, 0.1]], armY: [0, 0], ell: [[-0.18, 0], [-0.18, 0]], beinZ: [0, 0], knie: [0, 0], becken: 0, rumpfZ: 0, rumpfX: 0, rumpfY: 0, seite: 0, senken: 0, kopfX: 0, kopfY: 0, kopfZ: 0 },
  };
}

const glatt = (x) => x * x * (3 - 2 * x);

/** Zielhaltung im Stehen berechnen (in r.haltung). */
function ruheHaltung(r, zeit, spricht) {
  const h = r.haltung;
  // Gewicht von einem Bein aufs andere
  const g = Math.sin(zeit * r.takt + r.versatz);
  h.becken = g * 0.045; h.rumpfZ = -g * 0.03; h.seite = g * 0.025;
  h.knie = [Math.max(0, g) * 0.16, Math.max(0, -g) * 0.16];
  h.senken = -Math.abs(g) * 0.008;
  h.rumpfX = Math.sin(zeit * 2.1) * 0.012; h.rumpfY = 0;
  h.arm = [[0, -0.1 - Math.max(0, g) * 0.03], [0, 0.1 + Math.max(0, -g) * 0.03]];
  h.ell = [[-0.18, 0], [-0.18, 0]];
  // Sich umschauen: neues Blickziel alle paar Sekunden
  if (zeit > r.blickWechsel) {
    r.blickWechsel = zeit + 2.5 + Math.random() * 4.5;
    r.blickY = (Math.random() - 0.5) * 0.9;
    r.blickX = (Math.random() - 0.4) * 0.14;
  }
  h.kopfY = r.blickY; h.kopfX = r.blickX; h.kopfZ = -g * 0.03;
  h.armY = [0, 0]; h.beinZ = [0, 0];
  grundhaltung(r.grund, h, zeit, g);
  // Gesten
  if (spricht || !r.gesten.length) { r.aktion = null; return; }
  if (!r.aktion && zeit > r.naechste) {
    r.aktion = r.gesten[Math.floor(Math.random() * r.gesten.length)];
    r.start = zeit;
  }
  if (!r.aktion) return;
  const dauer = GESTEN[r.aktion].dauer;
  const p = (zeit - r.start) / dauer;
  if (p >= 1 || p < 0) { r.aktion = null; r.naechste = zeit + 5 + Math.random() * 9; return; }
  const e = glatt(Math.min(1, p / 0.22, (1 - p) / 0.22));   // ein- und ausblenden
  const w = Math.sin((zeit - r.start) * 6);                  // kleine Bewegung während der Geste
  switch (r.aktion) {
    case "strecken":
      h.arm[0] = [-0.15 * e, -0.1 - 0.8 * e]; h.arm[1] = [-0.15 * e, 0.1 + 0.8 * e];
      h.ell = [[-0.18 - 0.4 * e, 0], [-0.18 - 0.4 * e, 0]];
      h.rumpfX -= 0.07 * e; h.kopfX = -0.2 * e; h.kopfY *= 1 - e;
      break;
    case "verschraenken":
      h.arm[0] = [-0.22 * e, -0.1 + 0.08 * e]; h.arm[1] = [-0.22 * e, 0.1 - 0.08 * e];
      h.ell[0] = [-0.18 - 1.45 * e, 0.95 * e]; h.ell[1] = [-0.18 - 1.35 * e, -0.95 * e];
      h.rumpfX -= 0.03 * e;
      break;
    case "nacken": // Kopf kreisen lassen
      h.kopfZ = Math.sin((zeit - r.start) * 2.4) * 0.22 * e; h.kopfX = Math.cos((zeit - r.start) * 2.4) * 0.12 * e; h.kopfY *= 1 - e;
      break;
    case "stirn": // nachdenken: sich übers Kinn reiben
      h.arm[0] = [-1.5 * e, -0.1 - 0.1 * e + w * 0.1 * e]; h.ell[0] = [-0.18 - 2.2 * e, 0.55 * e];
      h.kopfX = -0.08 * e; h.kopfY *= 1 - e;
      break;
    case "pruefen": // die eigene Hand ansehen
      h.arm[1] = [-0.6 * e, 0.1 - 0.05 * e]; h.ell[1] = [-0.18 - 1.45 * e, -0.4 * e + w * 0.05 * e];
      h.kopfX = 0.3 * e; h.kopfY = h.kopfY * (1 - e) - 0.3 * e;
      break;
  }
}

/** Grundhaltung über die Gewichtsverlagerung legen (g: -1…1, welches Bein gerade trägt). */
function grundhaltung(grund, h, zeit, g) {
  switch (grund) {
    case "ruecken": // Hände hinter dem Rücken verschränkt, aufrecht
      h.arm = [[0.6, -0.14], [0.6, 0.14]]; h.armY = [1.85, -1.85];
      h.ell = [[-1.4, 0], [-1.4, 0]];
      h.rumpfX -= 0.05; h.kopfX -= 0.04;
      break;
    case "denker": // linker Arm quer vor dem Bauch, rechter Ellbogen darauf, Hand am Kinn
      h.arm[0] = [-0.3, -0.12]; h.ell[0] = [-1.55, 0.95];
      h.arm[1] = [-0.95, 0.06]; h.ell[1] = [-2.35 + Math.sin(zeit * 3.2) * 0.07 * Math.max(0, Math.sin(zeit * 0.7)), -0.42];
      h.kopfX = 0.14 + h.kopfX * 0.4; h.kopfY *= 0.4; h.kopfZ += 0.12; h.rumpfX += 0.03;
      break;
    case "hueften": // Hände in die Hüften gestemmt, nachdenklicher Blick
      h.arm = [[0.12, -0.62], [0.12, 0.62]];
      h.ell = [[-0.35, 1.5], [-0.35, -1.5]];
      h.kopfX = 0.1 + h.kopfX * 0.5; h.kopfZ += 0.1 * Math.sin(zeit * 0.3);
      h.rumpfX -= 0.03;
      break;
    case "verschraenkt": // breitbeinig, Arme vor der Brust verschränkt
      h.arm = [[-0.22, -0.02], [-0.22, 0.02]];
      h.ell = [[-1.63, 0.95], [-1.53, -0.95]];
      h.beinZ = [-0.1, 0.1]; h.knie = [h.knie[0] * 0.3, h.knie[1] * 0.3]; h.becken *= 0.4; h.seite *= 0.4;
      h.rumpfX -= 0.04;
      break;
    case "breit": // breitbeinig, Schultern zurück
      h.beinZ = [-0.11, 0.11]; h.knie = [h.knie[0] * 0.3, h.knie[1] * 0.3]; h.becken *= 0.4; h.seite *= 0.4;
      h.arm = [[0.04, -0.2], [0.04, 0.2]]; h.ell = [[-0.3, 0], [-0.3, 0]];
      h.rumpfX -= 0.05;
      break;
  }
}

const _qa = new THREE.Quaternion(), _pa = new THREE.Vector3();
/** Stab senkrecht halten und unten aufsetzen (heben: so weit über dem Boden), egal wie der Arm steht. */
function stabHalten(stab, rumpf, arm, ell, heben) {
  // Höhe der Faust über dem Boden
  _pa.set(...GRIFF).applyQuaternion(ell.quaternion).add(ell.position).applyQuaternion(arm.quaternion).add(arm.position).applyQuaternion(rumpf.quaternion).add(rumpf.position);
  _qa.copy(rumpf.quaternion).multiply(arm.quaternion).multiply(ell.quaternion).invert();
  stab.quaternion.copy(_qa);
  stab.position.set(0, heben - _pa.y, 0).applyQuaternion(_qa);
  stab.position.x += GRIFF[0]; stab.position.y += GRIFF[1]; stab.position.z += GRIFF[2];
}

/**
 * Baut eine Figur aus einer AUSSEHEN-Beschreibung.
 * portrait: eigene Porträt-Angaben (Augen, Ausdruck), sonst PORTRAITS[schluessel].
 * Liefert { gruppe, animieren(zeit, tempo, dt, luft), kopf, sprechen(an), angreifen(), entsorgen() }. luft (0–1): Sprungpose.
 * Ursprung: zwischen den Füßen, Blick in Richtung +z.
 */
export function figurBauen(d, schluessel = null, portrait = null) {
  const p = portrait ?? ((schluessel && PORTRAITS[schluessel]) || {});
  const wurzel = new THREE.Group();
  const koerperGanz = gruppe(wurzel);      // federt beim Gehen

  // ----- Gelenke -----
  const beine = [], knie = [], arme = [], ellbogen = [];
  for (const seite of [-1, 1]) {
    const bein = gruppe(koerperGanz, seite * 0.115, HUEFTE, 0);
    beine.push(bein); knie.push(gruppe(bein, 0, -OBERSCHENKEL, 0));
  }
  const becken = gruppe(koerperGanz);
  const rumpf = gruppe(koerperGanz, 0, RUMPF_Y, 0);
  for (const seite of [-1, 1]) {
    const arm = gruppe(rumpf, seite * 0.27, SCHULTER_Y, 0);
    arm.rotation.z = seite * 0.1;
    const e = gruppe(arm, 0, -0.27, 0);
    e.rotation.x = -0.18;
    arme.push(arm); ellbogen.push(e);
  }
  const kopf = gruppe(rumpf, 0, KOPF_Y, 0);
  // Gesicht: Augäpfel, Oberlider, Brauen und Mund bewegen sich wie Gelenke
  const augen = [-1, 1].map((s) => gruppe(kopf, s * AUGE[0], AUGE[1], AUGE[2]));
  const lider = gruppe(kopf, 0, AUGE[1], AUGE[2]);
  const brauen = gruppe(kopf);
  const mundZu = gruppe(kopf, 0, MUND_Y, 0), mundAuf = gruppe(kopf, 0, MUND_Y, 0);

  const knochen = { becken, rumpf, kopf, bein_n: beine[0], knie_n: knie[0], bein_p: beine[1], knie_p: knie[1], arm_n: arme[0], ell_n: ellbogen[0], arm_p: arme[1], ell_p: ellbogen[1],
    stab: gruppe(ellbogen[1], ...GRIFF), auge_n: augen[0], auge_p: augen[1], lider, brauen, mund_zu: mundZu, mund_auf: mundAuf };
  const { extras, entsorgen } = aufbauen(d, p, wurzel, knochen);
  mundAuf.scale.setScalar(0.001);
  const tragen = TRAGEN[d.extra] ?? null, stab = d.extra === "stab" || d.extra === "wanderstab" ? knochen.stab : null;
  const redeArm = tragen?.[0] ? (tragen[1] ? -1 : 1) : 0;   // diese Hand ist zum Reden frei
  const schritt = d.robe ? 0.62 : 1;                         // in langen Gewändern kleinere Schritte
  const lidRuhe = { weise: 0.38, ruhig: 0.3, mutig: 0.33, froh: 0.2, neugierig: 0.1 }[p.ausdruck ?? "froh"] ?? 0.2;
  wurzel.traverse((o) => { if (o.isMesh) o.userData.figur = true; });

  // ----- Animation -----
  let phase = 0, blinzeln = 2 + Math.random() * 3, sprichtSeit = -1, lidStand = lidRuhe;
  const ruhe = ruheZustand(d, schluessel);
  const animieren = (zeit, tempo, dt = 0.016, luft = 0) => {
    if (tempo > 0.05) {
      phase += dt * 8.5 * Math.min(1.5, 0.6 + tempo * 0.7);
      const s = Math.sin(phase), c = Math.cos(phase);
      const amp = Math.min(1, tempo);
      const k = Math.min(1, dt * 10);
      beine[0].rotation.x = s * 0.62 * amp * schritt; beine[1].rotation.x = -s * 0.62 * amp * schritt;
      knie[0].rotation.x = Math.max(0, -c) * 0.9 * amp * schritt + 0.05; knie[1].rotation.x = Math.max(0, c) * 0.9 * amp * schritt + 0.05;
      arme[0].rotation.x = -s * 0.55 * amp; arme[1].rotation.x = s * 0.55 * amp;
      ellbogen[0].rotation.x = -0.35 - Math.max(0, s) * 0.4; ellbogen[1].rotation.x = -0.35 - Math.max(0, -s) * 0.4;
      koerperGanz.position.y = Math.abs(c) * 0.055 * amp - 0.02 * amp;
      rumpf.rotation.y = s * 0.12 * amp;
      rumpf.rotation.x = 0.06 * amp;
      becken.rotation.y = -s * 0.06 * amp;
      kopf.rotation.y = -s * 0.08 * amp;
      kopf.rotation.x = 0;
      // Haltung aus der Ruhe (Gewicht, Gesten) zurücknehmen
      arme.forEach((a, i) => { a.rotation.z += ((i ? 1 : -1) * 0.1 - a.rotation.z) * k; a.rotation.y *= 1 - k; });
      for (const e of ellbogen) e.rotation.z -= e.rotation.z * k;
      for (const b of beine) b.rotation.z *= 1 - k;
      becken.rotation.z *= 1 - k; rumpf.rotation.z *= 1 - k; koerperGanz.position.x *= 1 - k; kopf.rotation.z *= 1 - k;
      ruhe.aktion = null;
    } else {
      phase = 0;
      const k = Math.min(1, dt * 6);
      ruheHaltung(ruhe, zeit, sprichtSeit >= 0);
      const h = ruhe.haltung;
      // Weiche Annäherung an die Zielhaltung (auch nach dem Laufen)
      const nah = (obj, achse, ziel) => { obj.rotation[achse] += (ziel - obj.rotation[achse]) * k; };
      beine.forEach((b, i) => { nah(b, "x", 0); nah(b, "z", h.beinZ[i]); });
      knie.forEach((b, i) => nah(b, "x", h.knie[i]));
      arme.forEach((a, i) => { nah(a, "x", h.arm[i][0]); nah(a, "z", h.arm[i][1]); nah(a, "y", h.armY[i]); });
      ellbogen.forEach((e, i) => { nah(e, "x", h.ell[i][0]); nah(e, "z", h.ell[i][1]); });
      koerperGanz.position.y = Math.sin(zeit * 2.1) * 0.008 + h.senken;
      koerperGanz.position.x += (h.seite - koerperGanz.position.x) * k;
      nah(becken, "z", h.becken); nah(becken, "y", 0);
      nah(rumpf, "z", h.rumpfZ); nah(rumpf, "x", h.rumpfX); nah(rumpf, "y", h.rumpfY);
      rumpf.scale.set(1 + Math.sin(zeit * 2.1) * 0.01, 1 + Math.sin(zeit * 2.1) * 0.006, 1);
      if (sprichtSeit >= 0) {
        // Beim Sprechen: nicken und mit einer Hand gestikulieren (wer die Arme verschränkt hat, nickt nur)
        const st = zeit - sprichtSeit;
        kopf.rotation.x = Math.sin(st * 5.3) * 0.06;
        kopf.rotation.y = Math.sin(st * 1.7) * 0.1;
        if (!ARMHALTUNG.has(ruhe.grund) && redeArm >= 0) {
          arme[redeArm].rotation.x = -0.5 - Math.sin(st * 3.1) * 0.15;
          ellbogen[redeArm].rotation.x = -0.9 + Math.sin(st * 4.2) * 0.2;
        }
      } else {
        const kk = Math.min(1, dt * 2.5);
        kopf.rotation.y += (h.kopfY - kopf.rotation.y) * kk;
        kopf.rotation.x += (h.kopfX - kopf.rotation.x) * kk;
        kopf.rotation.z += (h.kopfZ - kopf.rotation.z) * kk;
      }
    }
    // Sprung: In der Luft (luft 0–1) zieht die Figur die Knie an und hebt die Arme leicht
    luftGewicht += (luft - luftGewicht) * Math.min(1, dt * 14);
    if (luftGewicht > 0.01) {
      const w = luftGewicht;
      beine[0].rotation.x += (-0.95 - beine[0].rotation.x) * w; beine[1].rotation.x += (-0.35 - beine[1].rotation.x) * w;
      knie[0].rotation.x += (1.45 - knie[0].rotation.x) * w; knie[1].rotation.x += (0.9 - knie[1].rotation.x) * w;
      arme.forEach((a, i) => { a.rotation.x += (-0.45 - a.rotation.x) * w; a.rotation.z += ((i ? 1 : -1) * 0.45 - a.rotation.z) * w; });
      ellbogen.forEach((e) => { e.rotation.x += (-0.6 - e.rotation.x) * w; });
      koerperGanz.position.y *= 1 - w;
    }
    // Wer etwas trägt, hält den Arm ruhig
    if (tragen) for (const i in tragen) {
      const [ax, az, ex, ez, mit] = tragen[i], s = tempo > 0.05 ? Math.sin(phase) * (i > 0 ? 1 : -1) * mit : 0;
      arme[i].rotation.set(ax + s, 0, az); ellbogen[i].rotation.set(ex, 0, ez);
    }
    // Angriff: der rechte Arm holt aus und schlägt nach vorn, der Oberkörper dreht mit
    if (angriff >= 0) {
      angriff += dt / angriffDauer;
      const k = Math.min(1, angriff);
      const schwung = k < 0.35 ? -2.4 * (k / 0.35) : -2.4 + 3.2 * ((k - 0.35) / 0.65);
      arme[1].rotation.x = schwung * (1 - Math.max(0, k - 0.85) / 0.15);
      ellbogen[1].rotation.x = -0.3;
      rumpf.rotation.y = Math.sin(k * Math.PI) * -0.45;
      if (angriff >= 1) angriff = -1;
    }
    if (stab && angriff < 0) stabHalten(stab, rumpf, arme[1], ellbogen[1], tempo > 0.05 ? Math.max(0, Math.sin(phase)) * 0.09 : 0);
    // Augen: blinzeln, dem Blick vorauseilen, beim Reden das Gegenüber ansehen
    blinzeln -= dt;
    if (blinzeln < 0) blinzeln = 2.5 + Math.random() * 3.5;
    const zu = blinzeln < 0.16 ? Math.sin((blinzeln / 0.16) * Math.PI) : 0;
    const spricht = sprichtSeit >= 0;
    lidStand = lidRuhe + (1.42 - lidRuhe) * Math.min(1, zu * 1.4);
    lider.rotation.x = lidStand;
    const blickY = spricht ? -kopf.rotation.y : Math.max(-0.32, Math.min(0.32, (ruhe.blickY - kopf.rotation.y) * 0.9));
    const blickX = spricht ? -kopf.rotation.x : Math.max(-0.2, Math.min(0.2, ruhe.haltung.kopfX * 0.3));
    for (const a of augen) { a.rotation.y += (blickY - a.rotation.y) * Math.min(1, dt * 14); a.rotation.x += (blickX - a.rotation.x) * Math.min(1, dt * 14); }
    // Mund und Brauen beim Sprechen
    if (spricht) {
      const st = zeit - sprichtSeit;
      const silbe = Math.max(0, Math.sin(st * 13) * 0.6 + Math.sin(st * 7.3 + 1) * 0.5) * (Math.sin(st * 1.9) > -0.75 ? 1 : 0);
      const offen = silbe > 0.12;
      mundAuf.scale.set(offen ? 1 - silbe * 0.12 : 0.001, offen ? 0.35 + silbe * 0.7 : 0.001, offen ? 1 : 0.001);
      mundZu.scale.setScalar(offen ? 0.001 : 1);
      brauen.position.y = 0.006 * Math.max(0, Math.sin(st * 2.3));
      sprachMund = true;
    } else if (sprachMund) {
      mundAuf.scale.setScalar(0.001); mundZu.scale.setScalar(1); brauen.position.y = 0; sprachMund = false;
    }
    extras?.(zeit, dt);
  };
  if (stab) { arme[1].rotation.set(-0.36, 0, 0.2); ellbogen[1].rotation.set(-1.12, 0, 0); stabHalten(stab, rumpf, arme[1], ellbogen[1], 0); }
  const sprechen = (an, zeit = performance.now() / 1000) => { sprichtSeit = an ? zeit : -1; };
  let angriff = -1, angriffDauer = 0.35, luftGewicht = 0, sprachMund = false;
  const angreifen = (dauer = 0.35) => { angriff = 0; angriffDauer = dauer; };
  return { gruppe: wurzel, animieren, kopf, sprechen, angreifen, ruhe, entsorgen };
}

// ---------- Der Torwächter der Quellen ----------

/** Großer Steinwächter mit Kapuze, leuchtenden Augen und schwebenden Runenringen. */
/**
 * Der Torwächter – und mit anderen Farben und Emblemen auch die Wächter der Inseln der Stimmen.
 * f: { stein, steinH, dunkel, glut, rune, emblem: "kristall" | "feder" | "sanduhr" | "waage" | "ringe" }
 */
export function torwaechterBauen(f = {}) {
  const wurzel = new THREE.Group();
  const schwebe = gruppe(wurzel);
  const t = new Teile();
  const stein = f.stein ?? "#5c5878", steinH = f.steinH ?? "#7a7698", dunkel = f.dunkel ?? "#3a364e";
  const glutF = f.glut ?? "#9af4ff", runeF = f.rune ?? "#58d8f0";
  // Robe aus Stein
  t.add(DREH([V(0, 2.3), V(0.42, 2.25), V(0.55, 1.9), V(0.62, 1.3), V(0.8, 0.6), V(0.98, 0.15), V(0.9, 0.05), V(0, 0.05)], 28, "wrobe"),
    stein, [0, 0, 0], [0, 0, 0], [1, 1, 0.82], { art: "stoff", verlauf: 0.35 });
  // Steinplatten auf der Brust
  for (let i = 0; i < 3; i++) t.add(KASTEN(), i === 1 ? steinH : dunkel, [0, 1.55 - i * 0.32, 0.47 - i * 0.03], [0.12, 0, 0], [0.5 - i * 0.04, 0.24, 0.08]);
  // Schultern
  for (const s of [-1, 1]) {
    t.add(KUGEL(), steinH, [s * 0.6, 2.05, 0], [0, 0, s * -0.3], [0.32, 0.22, 0.3]);
    t.add(KUGEL(), stein, [s * 0.75, 1.55, 0.1], [0, 0, 0], [0.18, 0.4, 0.18]);
    t.add(KUGEL(), steinH, [s * 0.8, 1.1, 0.2], [0, 0, 0], [0.17, 0.16, 0.17]);
  }
  // Kapuze
  t.add(geo("wkapuze", () => new THREE.SphereGeometry(1, 26, 16, Math.PI * 0.72, Math.PI * 1.56, 0, Math.PI * 0.75)),
    dunkel, [0, 2.5, 0], [0, 0, 0], [0.5, 0.58, 0.5], { art: "stoff" });
  t.add(KEGEL(), dunkel, [0, 2.75, -0.35], [-2.0, 0, 0], [0.2, 0.5, 0.2], { art: "stoff" });
  t.add(KUGEL(), "#08060e", [0, 2.45, 0.08], [0, 0, 0], [0.36, 0.4, 0.36]);
  t.in(schwebe);
  // Leuchtende Augen und Brustrune
  const glut = gruppe(schwebe);
  for (const s of [-1, 1]) t.add(KAPSEL(), glutF, [s * 0.13, 2.47, 0.4], [0, 0, Math.PI / 2 + s * 0.2], [0.04, 0.08, 0.03], { art: "leucht" });
  t.add(RING(0.12), runeF, [0, 1.55, 0.53], [0.12, 0, 0], [0.13, 0.13, 0.1], { art: "leucht" });
  t.add(geo("kristall", () => new THREE.OctahedronGeometry(1, 0)), glutF, [0, 1.55, 0.55], [0, 0, 0], [0.05, 0.08, 0.03], { art: "leucht" });
  t.in(glut);
  // Stab mit Kristall
  const stab = gruppe(schwebe, 0.95, 0, 0.3);
  t.add(ZYL(1, 1, 10), "#5a3c22", [0, 1.35, 0], [0, 0, 0], [0.06, 2.7, 0.06]);
  for (let i = 0; i < 3; i++) t.add(RING(0.3), "#8a8aa8", [0, 2.45 + i * 0.12, 0], [Math.PI / 2, 0, 0], [0.07, 0.07, 0.1], { art: "glanz" });
  t.add(RING(0.15), "#8a8aa8", [0, 2.85, 0], [0, 0, 0], [0.16, 0.2, 0.2], { art: "glanz" });
  t.in(stab);
  const kristall = gruppe(stab, 0, 2.85, 0);
  emblemBauen(t, f.emblem ?? "kristall", glutF, runeF);
  t.in(kristall);
  // Schwebende Runenringe
  const ringe = gruppe(wurzel, 0, 1.3, 0);
  const runen = [];
  for (let i = 0; i < 2; i++) {
    const r = gruppe(ringe);
    t.add(RING(0.02), runeF, [0, 0, 0], [Math.PI / 2, 0, 0], 1.25 + i * 0.25, { art: "leucht" });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      t.add(KASTEN(), glutF, [Math.cos(a) * (1.25 + i * 0.25), 0, Math.sin(a) * (1.25 + i * 0.25)], [0, -a, 0], [0.05, 0.14, 0.012], { art: "leucht" });
    }
    t.in(r);
    r.rotation.x = i ? 0.25 : -0.18;
    runen.push(r);
  }
  const animieren = (zeit) => {
    schwebe.position.y = Math.sin(zeit * 1.3) * 0.06;
    runen[0].rotation.y = zeit * 0.6;
    runen[1].rotation.y = -zeit * 0.45;
    ringe.position.y = 1.3 + Math.sin(zeit * 0.9) * 0.15;
    kristall.rotation.y = zeit * 1.2;
    glut.scale.setScalar(1 + Math.sin(zeit * 3) * 0.02);
  };
  figurVerschmelzen(wurzel);
  return { gruppe: wurzel, animieren, kopf: schwebe, sprechen: () => {} };
}

/** Das Zeichen oben auf dem Stab des Wächters (dreht sich langsam). */
function emblemBauen(t, art, glut, rune) {
  const L = { art: "leucht" };
  if (art === "feder") {
    // Große Schreibfeder des Kopisten
    t.add(KEGEL(10), "#f4f0e8", [0, 0.12, 0], [0, 0, 0.35], [0.1, 0.62, 0.03], { art: "glanz" });
    t.add(ZYL(1, 1, 8), "#c9a24e", [-0.05, -0.22, 0], [0, 0, 0.35], [0.02, 0.22, 0.02], { art: "glanz" });
    t.add(KUGEL(), glut, [-0.1, -0.36, 0], [0, 0, 0], [0.05, 0.05, 0.05], L);
  } else if (art === "sanduhr") {
    // Sanduhr des Vergessens
    t.add(KEGEL(12), glut, [0, 0.13, 0], [Math.PI, 0, 0], [0.14, 0.24, 0.14], L);
    t.add(KEGEL(12), glut, [0, -0.13, 0], [0, 0, 0], [0.14, 0.24, 0.14], L);
    for (const y of [-0.26, 0.26]) t.add(ZYL(1, 1, 14), "#8a6a3a", [0, y, 0], [0, 0, 0], [0.18, 0.04, 0.18], { art: "glanz" });
  } else if (art === "waage") {
    // Waage des Zauderers (schief!)
    t.add(KASTEN(), "#c9a24e", [0, 0.05, 0], [0, 0, 0.18], [0.62, 0.04, 0.04], { art: "glanz" });
    for (const s of [-1, 1]) {
      const y = 0.05 + s * -0.055 - 0.2;
      t.add(ZYL(1, 1, 6), "#c9a24e", [s * 0.29, y + 0.11, 0], [0, 0, 0], [0.008, 0.2, 0.008]);
      t.add(ZYL(1, 0.6, 14), glut, [s * 0.29, y, 0], [0, 0, 0], [0.13, 0.03, 0.13], L);
    }
    t.add(KUGEL(), rune, [0, 0.12, 0], [0, 0, 0], [0.05, 0.05, 0.05], L);
  } else if (art === "ringe") {
    // Schallringe des Endlosen Echos
    for (let i = 0; i < 3; i++) t.add(RING(0.04), i % 2 ? rune : glut, [0, 0, 0], [i * 0.9, i * 0.6, 0], 0.12 + i * 0.07, L);
    t.add(KUGEL(), glut, [0, 0, 0], [0, 0, 0], [0.07, 0.07, 0.07], L);
  } else {
    t.add(geo("kristall", () => new THREE.OctahedronGeometry(1, 0)), glut, [0, 0, 0], [0, 0, 0], [0.13, 0.24, 0.13], L);
  }
}

// Bausteine auch für Welt-Objekte (zusammengefügte Meshes mit Vertexfarben)
export { Teile, KUGEL, KUGEL_K, ZYL, KAPSEL, RING, KASTEN, KEGEL, DREH, V, gruppe };
