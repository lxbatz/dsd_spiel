// Das Textfenster entrollt sich beim Öffnen wie ein Pergament (nur 3D-Version, geladen in main3d.js).
//
// Kurz (gut eine Viertelsekunde) und nur beim Öffnen, nicht beim Weiterblättern. Knöpfe und Tasten gehen sofort.
// Animiert werden nur Ausschnitt und Lage – das rechnet die Grafikkarte, auch alte Schul-PCs schaffen das.
// Ausschalten: Menü → „Fenster entrollen“. Wer am Gerät „Bewegung reduzieren“ eingestellt hat, sieht nie eine Animation.

import { beimOeffnen } from "./fenster.js";

const SCHLUESSEL = "eldoria-entrollen";
const DAUER = 280;
const wenigBewegung = matchMedia("(prefers-reduced-motion: reduce)");
const overlay = document.getElementById("overlay"), fenster = document.getElementById("fenster");

export function entrollenAn() {
  try { return localStorage.getItem(SCHLUESSEL) !== "0"; } catch { return true; }
}
export function entrollenSetzen(an) {
  try { if (an) localStorage.removeItem(SCHLUESSEL); else localStorage.setItem(SCHLUESSEL, "0"); } catch { /* egal */ }
}

const stab = document.createElement("div");
stab.id = "pergamentstab";
stab.hidden = true;
overlay.after(stab);

let laufend = [];
function beenden() {
  for (const a of laufend) a.cancel();
  laufend = [];
  stab.hidden = true;
}

function entrollen() {
  beenden();
  if (!fenster.animate || !entrollenAn() || wenigBewegung.matches || overlay.hidden || overlay.classList.contains("titelseite")) return;
  const r = fenster.getBoundingClientRect(), hoehe = stab.offsetHeight || 26;
  if (r.height < 60) return;
  const takt = { duration: DAUER, easing: "cubic-bezier(.3, .7, .3, 1)" };
  // Seitlich etwas Luft im Ausschnitt, damit der Schatten des Rahmens nicht abgeschnitten wirkt
  const f = fenster.animate([{ clipPath: "inset(0 -40px 100% -40px)" }, { clipPath: "inset(0 -40px 0 -40px)" }], takt);
  stab.hidden = false;
  Object.assign(stab.style, { left: `${r.left - 8}px`, top: `${r.top - hoehe / 2}px`, width: `${r.width + 16}px` });
  const s = stab.animate([{ transform: "translateY(0)", opacity: 1 }, { opacity: 1, offset: 0.8 }, { transform: `translateY(${r.height}px)`, opacity: 0 }], takt);
  laufend = [f, s];
  s.onfinish = beenden;
}

// Erst nach dem Aufbau starten: Dann steht fest, ob es ein Gespräch, ein Fenster oder die Titelseite ist.
beimOeffnen(() => queueMicrotask(entrollen));
