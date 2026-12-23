// Speicher sparen: Ein verlassenes Reich wieder freigeben (vor allem auf iPads, die sonst bei wenig Speicher die Seite neu laden).
//
// Alle Zustände stehen im Spielstand. Ein freigegebenes Reich wird beim nächsten Besuch neu gebaut – so wie nach dem Laden der Seite.

import { istTouch } from "./qualitaet.js";

/** So viele Reiche bleiben im Speicher: das aktuelle und das letzte. Auf PCs mit genug Arbeitsspeicher alle. */
export const REICHE_BEHALTEN = istTouch() || (navigator.deviceMemory ?? 8) <= 4 ? 2 : Infinity;

/** Sammelt Formen, Materialien, Bilder und Skelette einer Szene. */
function bestand(szene, ziel = new Set()) {
  const material = (m) => {
    if (!m || ziel.has(m)) return;
    ziel.add(m);
    for (const w of Object.values(m)) if (w?.isTexture) ziel.add(w);
    for (const u of Object.values(m.uniforms ?? {})) if (u?.value?.isTexture) ziel.add(u.value);
  };
  for (const t of [szene.background, szene.environment]) if (t?.isTexture) ziel.add(t);
  szene.traverse((o) => {
    if (o.geometry) ziel.add(o.geometry);
    for (const m of [].concat(o.material ?? [])) material(m);
    material(o.customDepthMaterial);
    if (o.skeleton) ziel.add(o.skeleton);
    if (o.isLight || o.isInstancedMesh) ziel.add(o);
  });
  return ziel;
}

/** Gibt eine Karte frei. Was andere geladene Szenen mitbenutzen (Figuren, gemeinsame Muster), bleibt unberührt. */
export function karteFreigeben(karte, andereSzenen) {
  for (const g of karte.action?.gegner ?? []) g.modell.freigeben();   // Tiere zurück ins Lager
  const bleibt = new Set();
  for (const s of andereSzenen) bestand(s, bleibt);
  for (const d of bestand(karte.szene)) if (!bleibt.has(d)) d.dispose?.();
  karte.effekte.entsorgen();
  karte.bau.entsorgen?.();
}
