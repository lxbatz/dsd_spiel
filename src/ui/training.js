// Training: Anselms Übungsbuch. Übt gezielt die Bereiche, die noch nicht sicher sitzen (Lernstand: ui/lernstand.js).
// Auswahl: zuerst Bereiche „im Nebel“, dann Bereiche mit einem Fehler in letzter Zeit, zum Schluss lange nicht Geübtes.
// Nach einem Fehler kommt am Ende eine andere Aufgabe aus demselben Bereich dazu. Der Vorrat besteht aus
// inhalte/training.js und passenden Aufgaben aus geschafften Quests.
// Ergebnisse stehen in zustand.statistik.training (auch für das Lehrerzimmer).

import { el, zeigen, knopf, fokus, beimSchliessen } from "./fenster.js";
import { aufgabenFolge } from "./aufgaben.js";
import { hoerenStoppen } from "./hoeren.js";
import { aufgabenSammeln, bereicheAuswerten, imNebel, fehlenBisKlar, nebelBereiche } from "./lernstand.js";
import { zustand, trainingsrunde, trainingMerken, xpGeben, speichern, istErledigt } from "../zustand.js";
import { FERTIGKEITEN } from "../inhalte/quests.js";
import { BEREICHE, QUEST_BEREICH } from "../inhalte/bereiche.js";
import { TRAINING } from "../inhalte/training.js";
import { mischen } from "../hilfen.js";
import { ton } from "../ton.js";
import * as dorf from "../inhalte/dorf.js";
import * as neben from "../inhalte/dorf_neben.js";
import * as fest from "../inhalte/dorffest.js";
import { TORE } from "../inhalte/lythara_q1.js";
import { INSELN } from "../inhalte/lythara_inseln.js";
import { MUSCHELN } from "../inhalte/aurelia_q1.js";
import { GESPRAECHE, OHRENPROBE } from "../inhalte/aurelia_q2.js";
import { PERLEN } from "../inhalte/aurelia_q3.js";
import { WERKBANK } from "../inhalte/aurelia_q4.js";
import { LATERNENPROBE } from "../inhalte/scriptoria_q3.js";
import { QUESTS as VOCANTIA } from "../inhalte/vocantia.js";

const RUNDE = 8;            // Aufgaben in einer gemischten Runde
const RUNDE_BEREICH = 4;    // Aufgaben, wenn man einen einzelnen Bereich übt
const NACHSCHUB = 3;        // höchstens so viele Zusatzaufgaben
const XP_RICHTIG = 2, XP_TAG = 30;
const EINSTIEG = ["L4", "M1", "H1", "S3", "L3", "M2", "H2", "S4"]; // bunt gemischt, solange es noch keinen Lernstand gibt

// Aufgaben aus diesen Quests kommen dazu, sobald die Quest geschafft ist (Lösungswege ohne Zusammenhang bleiben draußen)
const nachId = (liste) => Object.fromEntries(liste.map((x) => [x.id, x.aufgaben]));
const QUEST_AUFGABEN = {
  dorf_wilma: dorf.FRAGEN_STELLEN, dorf_borin: dorf.PERSONEN_BESCHREIBEN, dorf_brett: dorf.AUSHANG,
  dorf_finn: neben.FINN_AUFGABEN, dorf_markt: neben.MARKT_AUFGABEN, dorf_werkstatt: neben.WERKSTATT_AUFGABEN,
  dorffest_2_muschel: fest.MUSCHELFON, dorffest_6_szenen: fest.KAPITEL6_SZENEN,
  ...Object.fromEntries(Object.entries(TORE).map(([id, tor]) => [`lythara_${id}`, tor.aufgaben])),
  ...nachId(INSELN.flatMap((i) => i.stationen)),
  ...nachId(MUSCHELN), ...nachId(GESPRAECHE), aurelia_q2_ohrenprobe: OHRENPROBE, ...nachId(PERLEN), aurelia_q4_w1: WERKBANK,
  scriptoria_q3_probe: LATERNENPROBE,
  ...nachId(VOCANTIA),
};
const GEEIGNET = new Set(["auswahl", "luecke", "ordnen", "zuordnen", "richtigfalsch"]);
/** Passt die Aufgabe ohne ihre Quest? Hören braucht einen Hörtext, Lesen einen Text oder eine Lücken-/Zuordnungsaufgabe. */
function geeignet(a, bereich) {
  if (typeof a === "function" || !GEEIGNET.has(a.typ) || a.hoertext?.pruefung || a.hoertext?.maxHoeren) return false;
  if (bereich[0] === "H") return Boolean(a.hoertext);
  if (bereich[0] === "L") return Boolean(a.lesetext) || a.typ === "luecke" || a.typ === "zuordnen";
  return !a.hoertext;
}

/** Kurze Kennung einer Aufgabe, damit das Training sich merken kann, was schon dran war. */
function kennung(a) {
  const text = [a.frage, a.text, a.optionen?.[0], a.teile?.[0], a.aussagen?.[0]?.[0], a.paare?.[0]?.[0], a.aufgaben?.[0]?.frage].join("|");
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = (h * 33 + text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** Aufgaben zu einem Bereich, die passendste zuerst: neue Trainingsaufgaben, Aufgaben aus Quests, dann die am längsten nicht geübten. */
function vorratZu(bereich) {
  const zuletzt = new Map();
  let n = 0;
  for (const r of zustand.statistik.training.runden) for (const a of r.aufgaben) zuletzt.set(a.k, ++n);
  const quests = Object.entries(QUEST_AUFGABEN).filter(([id]) => QUEST_BEREICH[id] === bereich && istErledigt(id))
    .flatMap(([, liste]) => liste).filter((a) => geeignet(a, bereich)).map((a) => ({ ...a, bereich }));
  const rang = (a, quest) => (zuletzt.has(kennung(a)) ? 1 + zuletzt.get(kennung(a)) : quest ? 1 : 0);
  return mischen([
    ...TRAINING.filter((a) => a.bereich === bereich).map((a) => ({ a, rang: rang(a, false) })),
    ...quests.map((a) => ({ a, rang: rang(a, true) })),
    // Kopie des Hörtexts: So beginnt „1× gehört“ in jeder Runde wieder von vorn
  ]).sort((x, y) => x.rang - y.rang).map(({ a }) => (a.hoertext ? { ...a, hoertext: { ...a.hoertext } } : a));
}

const auswertung = () => bereicheAuswerten(aufgabenSammeln(zustand.statistik));

/** Was heute dran ist: [{ id, grund: "nebel"|"fehler"|"auffrischen"|"einstieg", anzahl }] */
export function trainingsplan() {
  const stand = auswertung();
  if (!Object.keys(stand).length) return EINSTIEG.map((id) => ({ id, grund: "einstieg", anzahl: 1 }));
  const plan = [];
  let frei = RUNDE;
  const dazu = (id, grund, anzahl) => { const k = Math.min(anzahl, frei); if (k > 0) { plan.push({ id, grund, anzahl: k }); frei -= k; } };
  nebelBereiche(stand).slice(0, 3).forEach((id) => dazu(id, "nebel", 2));
  const alt = (a, b) => String(stand[a].datum ?? "").localeCompare(String(stand[b].datum ?? ""));
  const rest = Object.keys(stand).filter((id) => !imNebel(stand[id].letzte));
  const fehler = rest.filter((id) => stand[id].letzte.includes(false)).sort((a, b) => alt(b, a));
  const sitzt = rest.filter((id) => !stand[id].letzte.includes(false)).sort(alt);
  // Mindestens ein Bereich zum Auffrischen, damit Gelerntes nicht verschwindet
  fehler.slice(0, Math.max(0, frei - (sitzt.length ? 1 : 0))).forEach((id) => dazu(id, "fehler", 1));
  sitzt.forEach((id) => dazu(id, "auffrischen", 1));
  // Am Anfang kennt man erst wenige Bereiche: dann bis zu drei Aufgaben je Bereich
  for (let k = 0; k < 2; k++) for (const p of plan) if (frei > 0 && p.anzahl < 3) { p.anzahl++; frei--; }
  return plan;
}

/** Aufgaben zum Plan, reihum gemischt: Gleiche Bereiche stehen nicht direkt hintereinander, wenn es anders geht. */
function aufgabenZu(plan) {
  const stapel = plan.map((p) => vorratZu(p.id).slice(0, p.anzahl));
  const liste = [];
  for (let k = 0; stapel.some((s) => s.length > k); k++) liste.push(...stapel.filter((s) => s.length > k).map((s) => s[k]));
  return liste;
}

/** Lerntipp zu einem Bereich */
const tippElement = (id) => el("div", { class: "tr-tipp" }, el("b", {}, `💡 ${BEREICHE[id].name}: `), BEREICHE[id].tipp);

// ---------- Runde ----------

let laufend = null; // { runde, vorher }

/** XP einmal je Runde: 2 XP für jede Aufgabe im ersten Versuch, höchstens 30 am Tag. */
function abrechnen() {
  const l = laufend;
  laufend = null;
  if (!l?.runde) return { xp: 0, ergebnis: null };
  const t = zustand.statistik.training;
  const tag = new Date().toLocaleDateString("sv-SE");
  if (t.xpTag?.tag !== tag) t.xpTag = { tag, xp: 0 };
  const verdient = l.runde.aufgaben.filter((a) => a.ok).length * XP_RICHTIG;
  const xp = Math.max(0, Math.min(verdient, XP_TAG - t.xpTag.xp));
  t.xpTag.xp += xp;
  const ergebnis = xp ? xpGeben(xp, "Training") : null;
  speichern();
  return { xp, ergebnis, gedeckelt: xp < verdient };
}
// Fenster mitten in der Runde geschlossen (Esc): Das Geübte zählt trotzdem
beimSchliessen(() => { if (laufend) { hoerenStoppen(); abrechnen(); } });

/** Startet eine Runde. ziel: Kennung eines Bereichs oder null (gemischt). zurueck(): was danach kommt. */
async function trainingStarten(ziel, zurueck) {
  const plan = ziel ? [{ id: ziel, grund: "bereich", anzahl: RUNDE_BEREICH }] : trainingsplan();
  const aufgaben = aufgabenZu(plan);
  const benutzt = new Set(aufgaben.map(kennung));
  let nachgelegt = 0;
  const meine = laufend = { runde: null, vorher: auswertung() };
  const e = await aufgabenFolge({
    titel: "🎯 Training",
    untertitel: ziel ? BEREICHE[ziel].name : "Anselms Übungsbuch",
    aufgaben,
    kopf: ziel ? () => (meine.runde ? null : tippElement(ziel)) : null,
    training: {
      bereich: (a) => (ziel ? null : BEREICHE[a.bereich].name),
      tipp: (a) => BEREICHE[a.bereich].tipp,
      nachschub(a) {
        if (nachgelegt >= NACHSCHUB) return null;
        const neu = vorratZu(a.bereich).find((x) => !benutzt.has(kennung(x)));
        if (!neu) return null;
        nachgelegt++;
        benutzt.add(kennung(neu));
        return neu;
      },
      gemerkt(p, a) {
        if (p.wiederholung || laufend !== meine) return;
        meine.runde ??= trainingsrunde(ziel ?? null);
        trainingMerken(meine.runde, { k: kennung(a), bereich: a.bereich, ok: p.ersterVersuch });
      },
    },
  });
  if (laufend !== meine) return;
  if (!meine.runde) { laufend = null; zurueck(); return; }
  berichtZeigen(meine, Boolean(e.abgebrochen), ziel, zurueck);
}

const letzteZeichen = (letzte) => el("span", { class: "tr-letzte", role: "img", "aria-label": `Zuletzt: ${letzte.map((x) => (x ? "richtig" : "falsch")).join(", ")}` },
  letzte.map((x) => el("i", { class: x ? "ok" : "nein", "aria-hidden": "true" }, x ? "✓" : "✗")));

const nochRichtige = (letzte) => { const n = fehlenBisKlar(letzte); return n === 1 ? "noch 1 richtige Aufgabe" : `noch ${n} richtige Aufgaben in Folge`; };

const zeile = (id, art, letzte, urteil, ...rest) => el("div", { class: `tr-zeile ${art}` },
  el("span", { class: "tr-name" }, el("small", {}, FERTIGKEITEN[BEREICHE[id].fertigkeit].name), BEREICHE[id].name),
  letzte ? letzteZeichen(letzte) : null,
  el("span", { class: "tr-urteil" }, urteil), rest);

function berichtZeigen(l, abgebrochen, ziel, zurueck) {
  const { runde, vorher } = l;
  const { xp, ergebnis, gedeckelt } = abrechnen();
  const nachher = auswertung();
  const jetzt = bereicheAuswerten(runde.aufgaben);
  const richtig = runde.aufgaben.filter((a) => a.ok).length;
  const ids = Object.keys(jetzt);
  const war = (id) => Boolean(vorher[id] && imNebel(vorher[id].letzte));
  const ist = (id) => imNebel(nachher[id].letzte);
  const klar = ids.filter((id) => war(id) && !ist(id));
  const falsch = ids.filter((id) => jetzt[id].richtig < jetzt[id].gesamt);
  const urteil = (id) => klar.includes(id) ? ["gut", "🎉 Der Nebel ist weg!"]
    : ist(id) ? ["offen", `🌫️ ${nochRichtige(nachher[id].letzte)}`]
    : falsch.includes(id) ? ["offen", "↻ kommt bald wieder"] : ["gut", nachher[id].letzte.length >= 3 && nachher[id].letzte.slice(-3).every(Boolean) ? "✓ Das kannst du." : "✓ richtig"];
  ton(ergebnis?.aufgestiegen || klar.length ? "richtig" : "zauber");

  const weiter = knopf(ziel ? "Noch einmal üben ▸" : "Nächste Runde ▸", () => trainingStarten(ziel, zurueck));
  zeigen(
    el("h2", {}, abgebrochen ? "🎯 Training beendet" : "🎯 Training geschafft!"),
    el("p", {}, el("b", {}, `${richtig} von ${runde.aufgaben.length}`), " Aufgaben waren beim ersten Versuch richtig.",
      xp ? [" ", el("b", { class: "tr-xp" }, `+${xp} XP`)] : null),
    gedeckelt ? el("p", { class: "untertitel" }, `Im Training gibt es höchstens ${XP_TAG} XP am Tag. Üben kannst du trotzdem weiter.`) : null,
    ergebnis?.aufgestiegen ? el("div", { class: "feedback gut" }, `⭐ Neue Stufe! Du bist jetzt Stufe ${ergebnis.stufe.stufe}: ${ergebnis.stufe.titel}`) : null,
    el("div", { class: "tr-liste" }, ids.map((id) => { const [art, text] = urteil(id); return zeile(id, art, nachher[id].letzte, text); })),
    falsch.length ? el("h3", {}, "Tipps für das nächste Mal") : null,
    falsch.map(tippElement),
    el("div", { class: "knopfleiste" }, knopf("Zum Übungsbuch", zurueck, "knopf zweitrangig"), weiter),
  );
  fokus(weiter);
}

// ---------- Übungsbuch ----------

const GRUND = { nebel: "🌫️ im Nebel", fehler: "Fehler in letzter Zeit", auffrischen: "zum Auffrischen", einstieg: "zum Kennenlernen" };

/** Kurzer Text für andere Fenster, z. B. „2 Bereiche liegen im Nebel“ (oder null). */
export function nebelHinweis() {
  const n = nebelBereiche(auswertung()).length;
  return n ? `🌫️ ${n === 1 ? "Ein Bereich liegt" : `${n} Bereiche liegen`} noch im Nebel.` : null;
}

/** Zeigt Anselms Übungsbuch. zurueck(): was der Knopf „Zurück“ macht. */
export function uebungsbuchZeigen(zurueck) {
  const wieder = () => uebungsbuchZeigen(zurueck);
  const ueben = (ziel) => trainingStarten(ziel, wieder);
  const stand = auswertung();
  const plan = trainingsplan();
  const nebel = nebelBereiche(stand);
  const einstieg = plan[0]?.grund === "einstieg";
  const runden = zustand.statistik.training.runden.filter((r) => r.aufgaben.length).slice(-5).reverse();
  const andere = Object.keys(BEREICHE).filter((id) => stand[id] && !nebel.includes(id));
  const start = knopf("🎯 Training starten", () => ueben(null));

  zeigen(
    el("h2", {}, "📖 Anselms Übungsbuch"),
    el("p", { class: "untertitel" }, einstieg
      ? "Das Buch ist noch leer. Löse acht kurze Aufgaben, dann weiß Anselm, was du üben solltest."
      : "Anselm schreibt auf, was dir noch schwerfällt. Er sucht dir passende Aufgaben aus. Nach einem Fehler bekommst du am Ende noch eine ähnliche Aufgabe."),
    el("h3", {}, "Deine nächste Runde"),
    el("ul", { class: "tr-plan" }, plan.map((p) => el("li", { class: p.grund },
      el("span", { class: "tr-name" }, el("small", {}, FERTIGKEITEN[BEREICHE[p.id].fertigkeit].name), BEREICHE[p.id].name, p.anzahl > 1 ? ` (${p.anzahl}×)` : ""),
      el("small", { class: "tr-grund" }, GRUND[p.grund])))),
    el("div", { class: "knopfleiste" }, zurueck ? knopf("Zurück", zurueck, "knopf zweitrangig") : null, start),
    nebel.length ? el("h3", {}, "🌫️ Hier liegt noch Nebel") : null,
    nebel.length ? el("p", {}, "Das klappt noch nicht sicher. Drei richtige Aufgaben in Folge vertreiben den Nebel.") : null,
    nebel.length ? el("div", { class: "tr-liste" }, nebel.map((id) => zeile(id, "offen", stand[id].letzte, nochRichtige(stand[id].letzte),
      knopf("Üben", () => ueben(id), "knopf zweitrangig tr-ueben")))) : null,
    !nebel.length && !einstieg ? el("p", {}, "☀️ Klare Sicht: Im Moment liegt nichts im Nebel. Im Training frischst du auf, was du schon kannst.") : null,
    andere.length ? el("details", { class: "tr-andere" }, el("summary", {}, "Etwas anderes üben"),
      el("div", { class: "tr-liste" }, andere.map((id) => zeile(id, "gut", stand[id].letzte, BEREICHE[id].pruefung,
        knopf("Üben", () => ueben(id), "knopf zweitrangig tr-ueben"))))) : null,
    runden.length ? el("h3", {}, "Deine letzten Runden") : null,
    runden.length ? el("ul", { class: "tr-runden" }, runden.map((r) => el("li", {},
      new Date(r.datum).toLocaleDateString("de-DE"), " · ", r.ziel ? BEREICHE[r.ziel]?.name : "gemischt", " · ",
      `${r.aufgaben.filter((a) => a.ok).length} von ${r.aufgaben.length} richtig`))) : null,
  );
  fokus(start);
}
