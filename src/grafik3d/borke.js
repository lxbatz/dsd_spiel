// Borke für Baumstämme: eine gemalte, nahtlose Textur mit Furchen, Platten und Rissen (wird beim ersten Gebrauch berechnet).
// Sie ist fast weiß und wird mit der Farbe des Stamms multipliziert, eine Textur reicht deshalb für alle Baumarten.
// Auf der Grafikstufe „Hoch“ entsteht daraus zusätzlich das Relief (oberflaechen.js, Art „borke“).

import * as THREE from "../../vendor/three.module.min.js";
import { hash } from "../grafik16/pinsel.js";
import { textur } from "./texturen.js";
import { mitRelief } from "./oberflaechen.js";

const W = 256, H = 512;

const kurve = (t) => t * t * (3 - 2 * t);
/** Weiches Rauschen, in beiden Richtungen nahtlos (nx, ny: Zellen je Kachel) */
function rauschen(u, v, nx, ny, s) {
  const x = u * nx, y = v * ny, x0 = Math.floor(x), y0 = Math.floor(y), fx = kurve(x - x0), fy = kurve(y - y0);
  const w = (i, j) => hash(((i % nx) + nx) % nx, ((j % ny) + ny) % ny, s);
  const a = w(x0, y0), b = w(x0 + 1, y0), c = w(x0, y0 + 1), d = w(x0 + 1, y0 + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** Helligkeit der Borke an einer Stelle: 0 = tief in der Furche, 1 = oben auf der Rippe */
function borke(u, v) {
  // Furchen laufen von unten nach oben und schlängeln sich, benachbarte Rippen laufen hin und wieder zusammen
  const schlange = (rauschen(u, v, 3, 3, 3) - 0.5) * 0.2 + (rauschen(u, v, 7, 7, 5) - 0.5) * 0.1 + (rauschen(u, v, 20, 26, 6) - 0.5) * 0.022;
  const furche = (zahl, versatz, breite) => {
    const f = (u + schlange + versatz) * zahl, q = f - Math.floor(f);
    return kurve(Math.min(1, Math.min(q, 1 - q) / breite));
  };
  const tief = furche(6, 0, 0.16 + rauschen(u, v, 6, 6, 7) * 0.22);
  // Dazwischen feinere Furchen, die stellenweise auslaufen
  const fein = 1 - (1 - furche(13, 0.03, 0.3)) * 0.55 * rauschen(u, v, 7, 5, 8);
  // Querrisse nur hier und da, weich und verschieden tief
  const nr = ((Math.floor((u + schlange) * 6) % 6) + 6) % 6, p = v * (4 + (nr % 3)) + hash(nr, 1, 9) + (rauschen(u, v, 10, 6, 11) - 0.5) * 0.9, r = p - Math.floor(p);
  const quer = 1 - (1 - kurve(Math.min(1, Math.min(r, 1 - r) / 0.1))) * 0.6 * kurve(rauschen(u, v, 5, 6, 12));
  // Fasern, Flecken und Körnung
  const faser = 0.74 + 0.26 * rauschen(u + schlange * 0.6, v, 56, 14, 13);
  return tief * fein * quer * faser * (0.8 + 0.2 * rauschen(u, v, 4, 6, 15)) + (rauschen(u, v, 90, 120, 17) - 0.5) * 0.08;
}

let _textur = null;
export function borkenTextur() {
  if (_textur) return _textur;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d"), bild = g.createImageData(W, H), d = bild.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = Math.max(0, Math.min(1, borke(x / W, y / H))), i = (y * W + x) * 4;
    const hell = 0.4 + 0.6 * h;
    d[i] = 255 * hell; d[i + 1] = 255 * hell * (0.965 + 0.035 * h); d[i + 2] = 255 * hell * (0.92 + 0.08 * h); d[i + 3] = 255;
  }
  g.putImageData(bild, 0, 0);
  _textur = textur(mitRelief(c, "borke"), { wiederholen: true });
  _textur.anisotropy = 2;                        // Stämme stehen aufrecht, feinere Filterung bringt nichts und kostet Zeit
  return _textur;
}

/** Material mit Borke. farbe: Farbe des Stamms, oder vertexColors für zusammengefasste Teile */
export function borkenMaterial({ farbe = "#ffffff", vertexColors = false, textur: mitTextur = true } = {}) {
  const m = new THREE.MeshStandardMaterial({ map: mitTextur ? borkenTextur() : null, vertexColors, roughness: 0.92 });
  m.color.set(farbe).multiplyScalar(1.45);       // Ausgleich: Die Furchen machen den Stamm im Mittel dunkler
  return m;
}

/** Borke in natürlicher Größe um einen Stamm legen (Umfang und Höhe in Metern; kleine Bäume haben feinere Borke) */
export function borkeAnlegen(geometrie, radius, hoehe) {
  const breite = Math.min(2.4, 0.7 + radius * 0.75), uv = geometrie.attributes.uv;
  const u = Math.max(1, Math.round((2 * Math.PI * radius) / breite)), v = hoehe / (breite * 2.3);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  return geometrie;
}

/** Knorriger Stamm (Radius und Höhe 1): Die Rinde wölbt sich in Wülsten vor, die zu den Wurzeln hin stärker werden. */
export function knorrigerStamm(oben = 0.82, wuelste = 7, seg = 28) {
  const g = new THREE.CylinderGeometry(oben, 1, 1, seg, 8, true), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x), unten = 0.5 - y;
    const k = 1 + Math.sin(a * wuelste + Math.sin(y * 9) * 0.5) * (0.025 + 0.05 * unten ** 3) + Math.sin(a * 3 + y * 5) * 0.035 + 0.16 * Math.max(0, unten - 0.86) / 0.14;
    pos.setXYZ(i, x * k, y, z * k);
  }
  g.computeVertexNormals();
  // Naht: erste und letzte Spalte teilen sich die Richtung des Lichts
  const n = g.attributes.normal, spalten = seg + 1;
  for (let r = 0; r <= 8; r++) {
    const a = r * spalten, b = a + seg, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}
