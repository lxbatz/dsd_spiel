// Die kleinen Gegner der Reiche: Hase, Ratte, Rabe, Schildkröte, Spinne, Schweigefuchs und Goblin.
//
// Modelliert in Blender (tools/blender/tiere.py): Jedes Tier ist ein einziges Netz mit Gelenken und kostet nur einen
// Zeichenaufruf. Hier stehen die Bewegungen. Jede Art läuft, holt aus, springt und verschwindet auf ihre eigene Weise –
// niemand stirbt: Der Hase hoppelt weg, die Schildkröte zieht sich zurück, der Goblin fällt auf den Po.
//
// tierBauen(art) liefert { gruppe, takt(dt, z), weiss(an), freigeben() }.
//   z = { zeit, tempo, wut, anlauf, sprung, treffer, tot }: tempo in Metern je Sekunde, alles andere 0..1.
// Besiegte Modelle kommen in ein Lager und werden für den nächsten Gegner wiederverwendet.

import * as THREE from "../../vendor/three.module.min.js";
import { TIERE, FLAECHEN } from "./tiere_daten.js";

// ---------- Material: Rauheit, Metall und Glut stehen je Ecke im Attribut „flaeche“ ----------

const FLAECHE = { fell: [0.92, 0, 0], haut: [0.62, 0, 0], horn: [0.42, 0, 0], auge: [0.12, 0, 0.12], glut: [0.2, 0, 0.75], eis: [0.12, 0, 0.35], metall: [0.35, 0.7, 0] };
const MATERIAL = new THREE.MeshStandardMaterial({ vertexColors: true });
MATERIAL.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace("void main() {", "attribute vec3 flaeche;\nvarying vec3 vFlaeche;\nvoid main() {\n  vFlaeche = flaeche;");
  s.fragmentShader = s.fragmentShader.replace("void main() {", "varying vec3 vFlaeche;\nvoid main() {")
    .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vFlaeche.x;")
    .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vFlaeche.y;")
    // Glühende Augen und ein heller Saum, damit sich die Tiere vom Boden abheben
    .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += diffuseColor.rgb * (vFlaeche.z * 1.3 + 0.3 * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0));");
};
const HELL = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
const TREFFERFORM = new THREE.SphereGeometry(0.62, 8, 6);
const UNSICHTBAR = new THREE.MeshBasicMaterial({ visible: false });

// ---------- Daten lesen (je Art einmal, alle Tiere einer Art teilen sich die Form) ----------

const formen = new Map();
const lesen = (b64, Typ) => { const roh = atob(b64), u8 = new Uint8Array(roh.length); for (let i = 0; i < roh.length; i++) u8[i] = roh.charCodeAt(i); return new Typ(u8.buffer); };

function form(art) {
  if (formen.has(art)) return formen.get(art);
  const d = TIERE[art], g = new THREE.BufferGeometry(), n = d.n;
  const pos = Float32Array.from(lesen(d.pos, Int16Array), (a, i) => (a / 32767) * d.s + d.m[i % 3]);
  const c = new THREE.Color(), roh = lesen(d.col, Uint8Array), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.setRGB(roh[i * 3] / 255, roh[i * 3 + 1] / 255, roh[i * 3 + 2] / 255, THREE.SRGBColorSpace).toArray(col, i * 3);
  const kn3 = lesen(d.kn, Uint8Array), ge3 = lesen(d.ge, Uint8Array), fl = lesen(d.fl, Uint8Array);
  const kn = new Uint8Array(n * 4), ge = new Uint8Array(n * 4), flaeche = new Uint8Array(n * 3);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 3; j++) { kn[i * 4 + j] = kn3[i * 3 + j]; ge[i * 4 + j] = ge3[i * 3 + j]; flaeche[i * 3 + j] = FLAECHE[FLAECHEN[fl[i]]][j] * 255; }
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(lesen(d.nor, Int8Array), 3, true));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setAttribute("skinIndex", new THREE.BufferAttribute(kn, 4));
  g.setAttribute("skinWeight", new THREE.BufferAttribute(ge, 4, true));
  g.setAttribute("flaeche", new THREE.BufferAttribute(flaeche, 3, true));
  g.setIndex(new THREE.BufferAttribute(lesen(d.idx, Uint16Array), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.4, 0), 1.8);   // großzügig für Sprünge und Flügel
  g.boundingBox = new THREE.Box3(new THREE.Vector3(-1.8, -1.4, -1.8), new THREE.Vector3(1.8, 2.2, 1.8));
  formen.set(art, g);
  return g;
}

// ---------- Bewegungen ----------

const { sin, cos, max, min, abs, PI } = Math;
const klemm = (x, a = 0, b = 1) => max(a, min(b, x));
const weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
const zur = (wert, ziel, k) => wert + (ziel - wert) * min(1, k);
const zittern = (t, st) => (st ? (sin(t * 83) + sin(t * 57 + 1)) * 0.5 * st : 0);
const SEITEN = [["_p", 1], ["_n", -1]];

/** Weghoppeln: umdrehen, ein paar Sätze, dabei kleiner werden. Liefert Höhe und Weg nach hinten. */
function flucht(k, tot, saetze = 2, weite = 2.4) {
  const dreh = weich(tot / 0.22), lauf = klemm((tot - 0.2) / 0.8);
  k.rotation.y = PI * dreh; k.position.z = -weite * lauf;
  k.position.y += abs(sin(lauf * PI * saetze)) * 0.4;
  k.scale.setScalar(1 - weich((tot - 0.7) / 0.3));
  return lauf;
}

/** Je Art: (g: Gelenke mit Ruhelage, k: Körpergruppe) → takt(dt, z, s); s = { gang, lauf } */
const BEWEGUNG = {
  hase(g, k) {
    let ohren = 0;
    return (dt, z, s) => {
      const { zeit, wut, anlauf, sprung, treffer, tot } = z;
      const h = s.gang * PI, satz = abs(sin(h)) * s.lauf, luft = max(satz, sin(sprung * PI)), kauern = (1 - satz) * s.lauf * 0.5 + anlauf;
      k.position.y = satz * 0.24 + sin(sprung * PI) * 0.45 - anlauf * 0.05; k.rotation.set(-cos(h) * 0.3 * s.lauf + anlauf * 0.1 - cos(sprung * PI) * 0.5 * (sprung > 0) - treffer * 0.35, 0, zittern(zeit, treffer * 0.15));
      const streck = tot ? abs(sin(klemm((tot - 0.2) / 0.8) * PI * 3)) : luft;
      g.rumpf.rotation.x = -kauern * 0.12; g.brust.rotation.x = kauern * 0.25 - streck * 0.2; g.kopf.rotation.x = -kauern * 0.2 + streck * 0.25 + (1 - wut) * max(0, sin(zeit * 0.9)) ** 8 * 0.5 - anlauf * 0.15;
      g.kopf.rotation.y = (1 - wut) * sin(zeit * 0.7) * 0.4 * (1 - s.lauf);
      ohren = zur(ohren, anlauf * 1.3 + streck * 0.9 + treffer - (1 - wut) * 0.1, dt * 12);
      for (const [n, r] of SEITEN) {
        g["ohr" + n].rotation.set(-ohren * 0.75 + sin(zeit * 2.3 + r) * 0.04, 0, r * (-0.05 + ohren * 0.1)); g["ohr2" + n].rotation.x = -ohren * 0.35 + (r > 0 ? 0.9 * (1 - wut) * (1 - streck) : 0);   // ein Schlappohr, das sich bei Wut aufstellt
        g["hbein" + n].rotation.x = streck * 1.05 - kauern * 0.25; g["hfuss" + n].rotation.x = streck * 0.7 + (n === "_p" ? max(0, sin(zeit * 22)) * 0.5 * wut * (1 - s.lauf) * (1 - anlauf) : 0);
        g["vbein" + n].rotation.x = -streck * 1.15 + kauern * 0.2;
      }
      g.schwanz.rotation.z = sin(zeit * 13) * 0.25 * (0.3 + wut);
      if (tot) flucht(k, tot, 3, 3);
      return sprung && sprung + dt * 3 >= 1;
    };
  },
  ratte(g, k) {
    return (dt, z, s) => {
      const { zeit, wut, anlauf, sprung, treffer, tot } = z, p = s.gang * PI * 2, luft = sin(sprung * PI);
      k.position.y = luft * 0.35 + abs(sin(p)) * 0.018 * s.lauf - anlauf * 0.02; k.rotation.set(-luft * 0.35 - treffer * 0.3, sin(p) * 0.08 * s.lauf, zittern(zeit, treffer * 0.2));
      const aufrecht = (1 - wut) * (1 - s.lauf) * weich(sin(zeit * 0.6) * 3);       // richtet sich schnuppernd auf
      g.rumpf.rotation.set(-aufrecht * 0.5 + anlauf * 0.12, sin(p) * 0.1 * s.lauf, 0); g.brust.rotation.set(-aufrecht * 0.35 - anlauf * 0.1, -sin(p) * 0.16 * s.lauf, 0);
      g.kopf.rotation.set(aufrecht * 0.6 + sin(zeit * 17) * 0.03 * (1 - wut) - luft * 0.3 - anlauf * 0.2, sin(zeit * 1.1) * 0.35 * (1 - wut), 0);
      g.kiefer.rotation.x = 0.08 + anlauf * 0.7 + luft * 0.8 + treffer * 0.6 + abs(sin(zeit * 11)) * 0.12 * wut;
      for (const [i, n] of ["schwanz1", "schwanz2", "schwanz3", "schwanz4"].entries()) g[n].rotation.set((i ? 0.12 : 0.05) * (anlauf * 2.2 + wut * 0.8), sin(zeit * (2 + s.lauf * 9) - i * 0.9) * (0.16 + s.lauf * 0.14 + i * 0.05), 0);
      for (const [n, r] of SEITEN) {
        const a = sin(p + (r > 0 ? 0 : PI));
        g["ohr" + n].rotation.set(-anlauf * 0.5 - luft * 0.6, r * sin(zeit * 3.1 + r) * 0.08, 0);
        g["vbein" + n].rotation.x = a * 0.75 * s.lauf - luft * 1.1 - aufrecht * 0.7 + (tot ? sin(zeit * 40 + r) * 0.8 : 0); g["hbein" + n].rotation.x = -a * 0.6 * s.lauf + luft * 0.9 + aufrecht * 0.45 + (tot ? sin(zeit * 40 - r) * 0.8 : 0);
      }
      if (tot) { flucht(k, tot, 1, 3.4); k.position.y *= 0.4; k.rotation.z = sin(tot * 34) * 0.12; }
      return sprung && sprung + dt * 3 >= 1;
    };
  },
  vogel(g, k) {
    let schlag = 0;
    return (dt, z, s) => {
      const { zeit, wut, anlauf, sprung, treffer, tot } = z, sturz = sprung ? sin(min(1, sprung * 1.4) * PI * 0.5) * (1 - weich((sprung - 0.7) / 0.3)) : 0;
      schlag += dt * (9 + s.lauf * 4 + anlauf * 14 + treffer * 16 + (tot ? 14 : 0)) * (1 - sturz * 0.9);
      const a = sin(schlag), b = sin(schlag - 0.9);
      k.position.y = -a * 0.045 + anlauf * 0.12; k.rotation.set(0.1 + s.lauf * 0.22 - anlauf * 0.75 + sturz * 0.7 + treffer * -0.6, tot * 9 * (tot < 0.4 ? 1 : 0), zittern(zeit, treffer * 0.5));
      for (const [n, r] of SEITEN) {
        g["fl" + n].rotation.set(0, r * (-sturz * 0.95 - (1 - a) * 0.08), r * ((0.18 + a * 0.62) * (1 - sturz) + sturz * 0.35 + anlauf * 0.25)); g["fl2" + n].rotation.set(0, r * (-sturz * 0.9), r * (b * 0.5 - 0.1) * (1 - sturz));
        g["fuss" + n].rotation.x = 0.9 - anlauf * 1.6 - (sprung ? 1.5 : 0);
      }
      g.kopf.rotation.set(-k.rotation.x * 0.6 + sin(zeit * 1.9) * 0.05, (1 - wut) * sin(zeit * 0.9) * 0.5, (1 - wut) * sin(zeit * 0.6) * 0.25);
      g.schnabel.rotation.x = anlauf * 0.55 + (sprung ? 0.5 : 0) + treffer * 0.5 + max(0, sin(zeit * 9)) * 0.3 * wut * max(0, sin(zeit * 1.6));
      g.schwanz.rotation.set(-0.1 + a * 0.08 + anlauf * 0.6 - sturz * 0.3, sin(zeit * 1.4) * 0.15, 0);
      if (tot) { const f = weich(tot); k.position.set(sin(tot * 6) * 0.5, f * 3.4, -f * 2.2); k.rotation.set(-0.5, PI * weich(tot / 0.4), 0.2); k.scale.setScalar(1 - weich((tot - 0.65) / 0.35)); }   // fliegt davon
      return false;
    };
  },
  schildkroete(g, k) {
    let ein = 0;
    return (dt, z, s) => {
      const { zeit, wut, anlauf, sprung, treffer, tot } = z, p = s.gang * PI * 2;
      ein = zur(ein, max(treffer > 0.25 ? 1 : 0, anlauf, sprung && sprung < 0.85 ? 1 : 0, tot ? 1 : 0), dt * (tot ? 9 : 14));
      const dreh = sprung ? sprung * PI * 4 : tot ? weich(tot) * PI * 7 : 0;      // greift als Kreisel an
      k.position.y = -ein * 0.1 + (sprung ? sin(sprung * PI) * 0.16 : 0) + abs(sin(p)) * 0.015 * s.lauf; k.rotation.set(anlauf * 0.1 - treffer * 0.12, dreh + zittern(zeit, anlauf * 0.12), sin(p) * 0.05 * s.lauf);
      g.panzer.scale.setScalar(1 + sin(zeit * 1.8) * 0.008); g.rumpf.rotation.y = sin(p) * 0.06 * s.lauf;
      g.hals.position.z = 0.32 - ein * 0.2; g.kopf.position.z = 0.15 - ein * 0.17; g.kopf.position.y = 0.07 - ein * 0.07; g.kopf.scale.setScalar(1 - ein * 0.18);
      g.hals.rotation.set(-wut * 0.12 + sin(zeit * 0.8) * 0.06 - (1 - ein) * s.lauf * 0.08, sin(zeit * 0.5) * 0.35 * (1 - wut) * (1 - ein), 0); g.kopf.rotation.set(sin(zeit * 1.1) * 0.06, sin(p) * 0.08 * s.lauf, 0);
      g.kiefer.rotation.x = 0.03 + max(0, sin(zeit * 5)) * 0.25 * wut + anlauf * 0.2;
      for (const [n, r] of SEITEN) {
        const a = p + (r > 0 ? 0 : PI), raus = 1 - ein * 0.45;
        g["vbein" + n].scale.setScalar(raus); g["hbein" + n].scale.setScalar(raus);
        g["vbein" + n].rotation.set(sin(a) * 0.5 * s.lauf, -r * ein * 0.9 + r * cos(a) * 0.25 * s.lauf, r * (max(0, cos(a)) * 0.25 * s.lauf + ein * 0.5)); g["hbein" + n].rotation.set(sin(a + PI) * 0.45 * s.lauf, r * ein * 0.9, r * (max(0, -cos(a)) * 0.2 * s.lauf + ein * 0.5));
      }
      g.schwanz.rotation.y = sin(zeit * 2.2) * 0.3;
      if (tot) k.scale.setScalar(1 - weich((tot - 0.55) / 0.45));
      return sprung && sprung + dt * 3 >= 1;
    };
  },
  spinne(g, k) {
    return (dt, z, s) => {
      const { zeit, wut, anlauf, sprung, treffer, tot } = z, luft = sin(sprung * PI), um = weich(tot / 0.4), rollen = weich((tot - 0.25) / 0.35);
      k.position.set(zittern(zeit, treffer * 0.05), luft * 0.5 - anlauf * 0.1 + sin(zeit * 2.4) * 0.012 + abs(sin(s.gang * PI * 4)) * 0.012 * s.lauf + um * 0.62 - rollen * 0.3, -anlauf * 0.16); k.rotation.set(anlauf * 0.12 - luft * 0.45 - treffer * 0.35, 0, um * PI);
      g.hinter.rotation.set(sin(zeit * 2.1) * 0.05 + anlauf * 0.45 - luft * 0.35, sin(s.gang * PI * 2) * 0.12 * s.lauf, 0);
      for (let i = 0; i < 4; i++) for (const [n, r] of SEITEN) {
        const ph = (s.gang * 1.3 + ((i + (r > 0 ? 0 : 1)) % 2) * 0.5) % 1, hub = ph > 0.5 ? sin((ph - 0.5) * 2 * PI) : 0, weg = ph > 0.5 ? (ph - 0.5) * 2 : 1 - ph * 2;   // Wechselgang: vier Beine am Boden
        const drohen = i === 0 ? (anlauf + wut * 0.25 * (0.6 + 0.4 * sin(zeit * 7 + r))) * (1 - s.lauf * 0.7) : 0;
        const b = g[`bein${i}${n}`], u = g[`knie${i}${n}`];
        b.rotation.set(0, r * -(weg - 0.5) * 0.55 * s.lauf + r * luft * (i < 2 ? 0.5 : -0.5), r * (hub * 0.3 * s.lauf + drohen * 0.6 + anlauf * 0.16 - luft * 0.2 + sin(zeit * 30 + i * 2) * 0.12 * (tot > 0) + rollen * 0.45 - treffer * 0.2));
        u.rotation.set(0, 0, r * (hub * 0.15 * s.lauf + drohen * 0.7 - anlauf * 0.2 + luft * 0.5 - rollen * 1.15));
      }
      for (const [n, r] of SEITEN) g["zange" + n].rotation.set(-anlauf * 0.9 - luft * 0.5 + sin(zeit * 9 + r) * 0.12 * wut, 0, r * (0.12 + sin(zeit * 6 + r) * 0.08 + anlauf * 0.35));
      k.scale.setScalar(1 - weich((tot - 0.7) / 0.3));
      return sprung && sprung + dt * 3 >= 1;
    };
  },
  eisfuchs(g, k) {
    return (dt, z, s) => {
      const { zeit, wut, anlauf, sprung, treffer, tot } = z, p = s.gang * PI * 2, luft = sin(sprung * PI), galopp = tot ? 1 : s.lauf, q = tot ? zeit * 22 : p;
      k.position.y = luft * 0.42 + abs(sin(q)) * 0.07 * galopp - anlauf * 0.03; k.rotation.set(sin(q + 0.6) * 0.09 * galopp - cos(sprung * PI) * 0.45 * (sprung > 0) - treffer * 0.3, 0, zittern(zeit, treffer * 0.18));
      g.rumpf.rotation.x = anlauf * -0.16 + sin(q) * 0.1 * galopp; g.brust.rotation.x = anlauf * 0.5 - sin(q) * 0.16 * galopp + sin(zeit * 2) * 0.012;
      g.kopf.rotation.set(-anlauf * 0.42 + wut * 0.12 + luft * 0.15 + sin(zeit * 1.3) * 0.04, sin(zeit * 0.8) * 0.45 * (1 - wut), sin(zeit * 0.55) * 0.14 * (1 - wut)); g.kiefer.rotation.x = 0.03 + anlauf * 0.55 + luft * 0.6 + treffer * 0.6;
      for (const [i, n] of ["schwanz1", "schwanz2", "schwanz3"].entries()) g[n].rotation.set(-0.18 * (1 - i) - anlauf * 0.3 + galopp * 0.12 - luft * 0.2, sin(zeit * (2.2 + wut * 2) - i * 0.8) * (0.2 + wut * 0.08), 0);
      for (const [n, r] of SEITEN) {
        const a = q + (r > 0 ? 0 : 0.7);
        g["ohr" + n].rotation.set(-anlauf * 0.9 - luft * 0.6 + (sin(zeit * 1.7 + r * 2) > 0.95 ? 0.3 : 0), 0, r * -(anlauf * 0.3));
        g["vbein" + n].rotation.x = sin(a) * 0.75 * galopp - anlauf * 0.75 - luft * 1.1; g["vfuss" + n].rotation.x = max(0, cos(a)) * 0.9 * galopp + anlauf * 0.6 + luft * 0.5;
        g["hbein" + n].rotation.x = sin(a + PI * 0.9) * 0.7 * galopp + luft * 1.0 - anlauf * 0.1; g["hfuss" + n].rotation.x = -max(0, cos(a + PI * 0.9)) * 0.7 * galopp + luft * 0.2;
      }
      if (tot) flucht(k, tot, 2, 3.4);
      return sprung && sprung + dt * 3 >= 1;
    };
  },
  goblin(g, k) {
    return (dt, z, s) => {
      const { zeit, wut, anlauf, sprung, treffer, tot } = z, p = s.gang * PI * 2, a = sin(p), luft = sin(sprung * PI), hieb = sprung ? weich(sprung * 1.5) : 0, po = weich(tot / 0.3);
      k.position.set(0, abs(cos(p)) * 0.045 * s.lauf + luft * 0.3 - anlauf * 0.05 - po * 0.27 + abs(sin(klemm((tot - 0.3) / 0.3) * PI)) * 0.1, -po * 0.25); k.rotation.set(-treffer * 0.25 - po * 0.3, 0, a * 0.05 * s.lauf + zittern(zeit, treffer * 0.12));
      g.becken.rotation.set(0, a * 0.12 * s.lauf, 0); g.rumpf.rotation.set(0.12 + s.lauf * 0.1 - anlauf * 0.35 + hieb * 0.5 + sin(zeit * 2.2) * 0.02, -a * 0.2 * s.lauf - anlauf * 0.5 + hieb * 0.6, 0);
      g.kopf.rotation.set(-g.rumpf.rotation.x * 0.7 + (tot ? sin(zeit * 9) * 0.08 : 0), sin(zeit * 0.9) * 0.4 * (1 - wut) - g.rumpf.rotation.y * 0.8, sin(zeit * 1.2) * 0.08 + (tot ? sin(zeit * 7) * 0.25 : 0)); g.kiefer.rotation.x = 0.04 + anlauf * 0.35 + luft * 0.4 + treffer * 0.4 + max(0, sin(zeit * 6)) * 0.2 * wut + po * 0.25;
      for (const [n, r] of SEITEN) {
        const b = a * r, keule = r > 0;
        g["ohr" + n].rotation.set(0, r * (anlauf * 0.4 + treffer * 0.5), r * (sin(zeit * 2.6 + r) * 0.06 + wut * 0.12 - po * 0.5 + b * 0.06 * s.lauf));
        g["bein" + n].rotation.set(b * 0.75 * s.lauf - luft * 0.7 - po * 1.35, 0, r * po * 0.25); g["knie" + n].rotation.x = max(0, -cos(p) * r) * 0.9 * s.lauf + luft * 0.9 + anlauf * 0.25 + po * 0.25;
        if (keule) { g["arm" + n].rotation.set(-b * 0.4 * s.lauf - anlauf * 2.5 - (sprung ? 2.5 - hieb * 2.3 : 0) + po * 0.5, 0, r * 0.1); g["ell" + n].rotation.set(-0.35 - anlauf * 0.7 + hieb * 0.2, 0, 0); }
        else { g["arm" + n].rotation.set(-b * 0.7 * s.lauf - anlauf * 0.7 + po * 0.6, 0, r * (0.1 + luft * 0.6)); g["ell" + n].rotation.set(-0.45 - s.lauf * 0.3 - wut * 0.35 * (0.6 + 0.4 * sin(zeit * 8)) + po * 0.4, 0, 0); }   // droht mit der Faust
      }
      k.scale.setScalar(1 - weich((tot - 0.75) / 0.25));
      return sprung && sprung + dt * 3 >= 1;
    };
  },
};
/** Strecke eines Schrittzyklus in Metern */
const SCHRITT = { hase: 1.15, ratte: 0.5, vogel: 1, schildkroete: 0.62, spinne: 0.62, eisfuchs: 1.05, goblin: 0.95 };

// ---------- Bauen und wiederverwenden ----------

const lager = new Map();

/** Baut ein Tier oder holt ein freigegebenes aus dem Lager. */
export function tierBauen(art) {
  const frei = lager.get(art);
  if (frei?.length) return frei.pop();
  const d = TIERE[art], gruppe = new THREE.Group(), koerper = new THREE.Group(), g = {};
  gruppe.add(koerper);
  for (const [name, eltern, x, y, z] of d.gelenke) {
    const b = (g[name] = new THREE.Bone()), e = eltern && d.gelenke.find((q) => q[0] === eltern);
    b.position.set(x - (e?.[2] ?? 0), y - (e?.[3] ?? 0), z - (e?.[4] ?? 0));
    (eltern ? g[eltern] : koerper).add(b);
  }
  const netz = new THREE.SkinnedMesh(form(art), MATERIAL);
  netz.castShadow = netz.receiveShadow = true;
  netz.userData.figur = true;
  netz.raycast = () => {};   // Klicks prüfen nur die einfache Trefferkugel
  gruppe.add(netz);
  gruppe.updateMatrixWorld(true);
  netz.bind(new THREE.Skeleton(Object.values(g)), new THREE.Matrix4());
  const treffer = new THREE.Mesh(TREFFERFORM, UNSICHTBAR);
  treffer.position.y = art === "vogel" ? 0.05 : art === "goblin" ? 0.6 : 0.4;
  gruppe.add(treffer);
  const bewegen = BEWEGUNG[art](g, koerper), s = { gang: Math.random(), lauf: 0 };
  const m = {
    gruppe,
    takt(dt, z) {
      s.lauf = zur(s.lauf, klemm(z.tempo / 1.1), dt * 9); s.gang += (z.tempo * dt) / SCHRITT[art];
      koerper.scale.setScalar(1); koerper.position.set(0, 0, 0);
      return bewegen(dt, z, s) ? "aufprall" : null;
    },
    /** Aufblitzen bei einem Treffer */
    weiss(an) { netz.material = an ? HELL : MATERIAL; },
    freigeben() {
      m.weiss(false); gruppe.removeFromParent();
      if (!lager.has(art)) lager.set(art, []);
      if (!lager.get(art).includes(m)) lager.get(art).push(m);
    },
  };
  return m;
}
