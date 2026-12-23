// Worterklärungen in Gesprächen: Schwierige Wörter der Geschichte (src/inhalte/wortschatz.js) werden
// in Dialogfenstern unterstrichen. Über dem Wort wird der Mauszeiger zur Lupe; ein Klick (oder Tippen)
// öffnet eine kleine Karte mit der Erklärung. Ein zweiter Klick, ein Klick daneben oder Esc schließt sie.
// In Aufgaben gibt es diese Hilfe nicht: Markiert wird nur Text in .rede (Sprechtext der Dialoge).
// Für die Rolle der schwierigen Wörter (Gelehrter im Dorf) zählt jedes Wort, sobald es in irgendeinem Fenster steht,
// auch in Aufgaben, Zielen und Beschreibungen. Anklicken muss man es nicht.

import { WORTSCHATZ } from "../inhalte/wortschatz.js";
import { woerterGefunden } from "../zustand.js";

const maskieren = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const gross = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/** Form → Eintrag (auch großgeschrieben am Satzanfang) */
const NACH_FORM = new Map();
for (const e of WORTSCHATZ) for (const f of e.formen) { NACH_FORM.set(f, e); if (!NACH_FORM.has(gross(f))) NACH_FORM.set(gross(f), e); }

const MUSTER = new RegExp(
  `(?<![\\p{L}\\p{N}-])(?:${[...NACH_FORM.keys()].sort((a, b) => b.length - a.length).map(maskieren).join("|")})(?![\\p{L}\\p{N}-])`,
  "gu",
);

// Nicht anfassen: Namen der Spielwelt, schon markierte Wörter, Eingaben
const AUSNAHMEN = "i, em, .weltwort, .erklaerwort, input, textarea, button";

let karte = null, aktivesWort = null;

/** Schließt die Erklärungskarte (auch von außen, z. B. wenn ein neues Fenster erscheint). */
export function worterklaerungSchliessen() {
  karte?.remove();
  karte = null;
  aktivesWort?.classList.remove("offen");
  aktivesWort?.setAttribute("aria-expanded", "false");
  aktivesWort = null;
}

function oeffnen(wortEl) {
  if (aktivesWort === wortEl) { worterklaerungSchliessen(); return; }
  worterklaerungSchliessen();
  const e = NACH_FORM.get(wortEl.textContent);
  if (!e) return;
  karte = document.createElement("div");
  karte.className = "wortkarte";
  karte.setAttribute("role", "tooltip");
  const kopf = document.createElement("div");
  kopf.className = "wortkarte-wort";
  kopf.textContent = `🔍 ${e.wort}`;
  const text = document.createElement("div");
  text.className = "wortkarte-text";
  text.textContent = e.erklaerung;
  karte.append(kopf, text);
  document.body.append(karte);
  aktivesWort = wortEl;
  wortEl.classList.add("offen");
  wortEl.setAttribute("aria-expanded", "true");
  // Unter dem Wort anzeigen; passt es nicht, darüber. Nie aus dem Bild ragen.
  const r = wortEl.getBoundingClientRect();
  const b = karte.offsetWidth, h = karte.offsetHeight;
  const links = Math.max(8, Math.min(window.innerWidth - b - 8, r.left + r.width / 2 - b / 2));
  const oben = r.bottom + 8 + h <= window.innerHeight - 8 ? r.bottom + 8 : Math.max(8, r.top - 8 - h);
  karte.style.left = `${links}px`;
  karte.style.top = `${oben}px`;
}

function textKnoten(k) {
  const text = k.data;
  MUSTER.lastIndex = 0;
  if (!MUSTER.test(text)) return;
  MUSTER.lastIndex = 0;
  const teile = document.createDocumentFragment();
  let pos = 0;
  for (const m of text.matchAll(MUSTER)) {
    if (m.index > pos) teile.append(text.slice(pos, m.index));
    const s = document.createElement("span");
    s.className = "erklaerwort";
    s.textContent = m[0];
    s.tabIndex = 0;
    s.setAttribute("role", "button");
    s.setAttribute("aria-expanded", "false");
    s.title = "Wort erklären";
    teile.append(s);
    pos = m.index + m[0].length;
  }
  if (pos < text.length) teile.append(text.slice(pos));
  k.replaceWith(teile);
}

// Zählt nicht als Begegnung: die Rolle selbst, der Titel, eigene Texte
const NICHT_SAMMELN = ".wortrolle, .titel-logo, .titelbild h1, textarea, input";

/** Trägt alle schwierigen Wörter, die in diesem Element zu lesen sind, in die Rolle des Gelehrten ein. */
export function woerterSammeln(element) {
  if (!element) return;
  const gaenger = document.createTreeWalker(element, NodeFilter.SHOW_TEXT), woerter = [];
  while (gaenger.nextNode()) {
    const k = gaenger.currentNode;
    if (k.parentElement?.closest(NICHT_SAMMELN)) continue;
    for (const m of k.data.matchAll(MUSTER)) woerter.push(NACH_FORM.get(m[0]).wort);
  }
  if (woerter.length) woerterGefunden(woerter);
}

/** Markiert schwierige Wörter in einem Sprechtext-Element (.rede). */
export function erklaerwoerterMarkieren(element) {
  if (!element) return;
  const gaenger = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest(AUSNAHMEN) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const knoten = [];
  while (gaenger.nextNode()) knoten.push(gaenger.currentNode);
  knoten.forEach(textKnoten);
}

// Klicks und Tasten für alle markierten Wörter (einmal für die ganze Seite)
document.addEventListener("click", (ev) => {
  const w = ev.target.closest?.(".erklaerwort");
  if (w) { ev.preventDefault(); ev.stopPropagation(); oeffnen(w); return; }
  if (karte && !ev.target.closest?.(".wortkarte")) worterklaerungSchliessen();
}, true);
document.addEventListener("keydown", (ev) => {
  const w = ev.target.closest?.(".erklaerwort");
  if (w && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); ev.stopPropagation(); oeffnen(w); return; }
  if (karte && ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); worterklaerungSchliessen(); }
}, true);
window.addEventListener("resize", worterklaerungSchliessen);
