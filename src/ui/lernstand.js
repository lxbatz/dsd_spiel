// Lernstand je Übungsbereich (inhalte/bereiche.js), Grundlage für das Training.
// Gezählt wird, was in Quests, Endkämpfen, Probeprüfungen und im Training im ersten Versuch richtig war.
// Alles steht schon in zustand.statistik, deshalb haben auch ältere Spielstände sofort einen Lernstand.
//
// Ein Bereich liegt „im Nebel“, wenn von den jüngsten fünf Aufgaben weniger als 70 % richtig waren (ab zwei Aufgaben).
// Drei richtige in Folge vertreiben den Nebel immer: Es zählt, was man jetzt kann, nicht der Anfang.

import { BEREICHE, bereichVon } from "../inhalte/bereiche.js";

const JUENGSTE = 5;
const OHNE_WERTUNG = new Set(["freitext", "sprechen"]);   // zählen immer als geschafft und sagen nichts über Fehler
/** Lange Aufgaben mit vielen Teilen (z. B. ein Interview mit fünf Aussagen): 80 % im ersten Versuch reichen. */
const fastAlles = (p) => p.max >= 4 && p.punkte / p.max >= 0.8;

/** Alle gewerteten Aufgaben, älteste zuerst: [{ datum, bereich, ok }] */
export function aufgabenSammeln(statistik) {
  const liste = [];
  const dazu = (datum, bereich, ok) => { if (BEREICHE[bereich]) liste.push({ datum, bereich, ok: Boolean(ok) }); };
  for (const [id, q] of Object.entries(statistik?.quests ?? {})) {
    const laeufe = [q.erster, q.letzter].filter(Boolean);
    if (laeufe.length === 2 && laeufe[0].datum === laeufe[1].datum) laeufe.pop();
    for (const lauf of laeufe) for (const a of lauf.aufgaben ?? []) {
      if (a.wiederholung || OHNE_WERTUNG.has(a.typ)) continue;
      dazu(lauf.datum, bereichVon(id, a), a.ersterVersuch || fastAlles(a.teilpunkte ?? a));
    }
  }
  for (const k of statistik?.kaempfe ?? []) {
    for (const f of k.fragen ?? []) if (!OHNE_WERTUNG.has(f.typ)) dazu(k.datum, bereichVon(k.quest, f), f.ok);
  }
  for (const r of statistik?.training?.runden ?? []) for (const a of r.aufgaben) dazu(r.datum, a.bereich, a.ok);
  return liste.sort((a, b) => String(a.datum ?? "").localeCompare(String(b.datum ?? "")));
}

/** Je Bereich: { H1: { richtig, gesamt, letzte: [true, false], datum } } */
export function bereicheAuswerten(aufgaben) {
  const erg = {};
  for (const a of aufgaben) {
    const b = erg[a.bereich] ??= { richtig: 0, gesamt: 0, letzte: [], datum: null };
    b.gesamt++;
    if (a.ok) b.richtig++;
    b.letzte = [...b.letzte, a.ok].slice(-JUENGSTE);
    b.datum = a.datum;
  }
  return erg;
}

export function imNebel(letzte) {
  if (letzte.length < 2) return false;
  if (letzte.length >= 3 && letzte.slice(-3).every(Boolean)) return false;
  return letzte.filter(Boolean).length / letzte.length < 0.7;
}

/** Wie viele richtige Aufgaben in Folge noch fehlen, bis der Nebel weg ist. */
export function fehlenBisKlar(letzte) {
  let n = 0;
  for (let l = letzte; imNebel(l); l = [...l, true].slice(-JUENGSTE)) n++;
  return n;
}

const quote = (b) => b.letzte.filter(Boolean).length / b.letzte.length;

/** Kennungen aller Bereiche im Nebel, schwächster zuerst. */
export function nebelBereiche(auswertung) {
  return Object.entries(auswertung).filter(([, b]) => imNebel(b.letzte))
    .sort(([, a], [, b]) => quote(a) - quote(b) || a.richtig / a.gesamt - b.richtig / b.gesamt).map(([id]) => id);
}
