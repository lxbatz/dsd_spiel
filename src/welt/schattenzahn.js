// Die finale Kampagne: Die Feste Schattenzahn (nur 3D)
// Morgrath lebt noch. Er hat sich in der Feste Schattenzahn vor einem aktiven Vulkan verschanzt.
// Vor dem Burgtor warten die vier Mentoren (Lyra, Orpheon, Lirien, Runa) am Lagerfeuer.
// Dann geht es immer tiefer hinab – jede Ebene ist ein Teil einer vollständigen DSD-I-PRO-Probeprüfung:
//   Dungeon des Hörens      → Hörverstehen (24 Punkte, bestanden ab 12)
//   Katakomben des Lesens   → Leseverstehen (24 Punkte, bestanden ab 12)
//   Grotte der Schreiber    → Schriftliche Kommunikation (Forumsbeitrag, die Lehrkraft bewertet)
//   Kaverne der Stimmen     → Mündliche Kommunikation (Gespräch + Präsentation), danach der Endkampf
// In jeder Ebene stellt sich Morgrath zum Kampf. Jede bestandene Prüfung treibt ihn tiefer hinab.
// Am Ende stürzt er in die Lava. Belohnung: das Sprachsiegel von Eldoria und der Titel „Meister der Vier Sprachkräfte“.

import { dialog, frage, el, zeigen, knopf, fokus, schliessen } from "../ui/fenster.js";
import { aufgabenFolge, pruefungsFolge, pruefungsAuswertung } from "../ui/aufgaben.js";
import { kampf } from "../ui/kampf.js";
import { tonSchalter } from "../ui/tonschalter.js";
import { belohnung } from "../ui/belohnung.js";
import { bild } from "../ui/bilder.js";
import { musik, stilleBeiHoertexten } from "../musik.js";
import { zustand, istErledigt, erledigen, speichern } from "../zustand.js";
import { HOEREN, HOEREN_HINWEIS } from "../inhalte/schattenzahn_hoeren.js";
import { LESEN, LESEN_HINWEIS } from "../inhalte/schattenzahn_lesen.js";
import { SCHREIBEN, SCHREIBEN_HINWEIS, SPRECHEN, SPRECHEN_HINWEIS, MORGRATH, MORGRATH_NAME, MORGRATH_WORTE } from "../inhalte/schattenzahn_finale.js";
import { RASTER, TORE, EBENEN_POS } from "./schattenzahn_layout.js";

export const TITEL_MEISTER = "Meister der Vier Sprachkräfte";
const BESTEHEN_AB = 0.5;        // Hören und Lesen: bestanden ab der Hälfte der Punkte (12 von 24)

const name = () => zustand.held?.name ?? "Held";
const LYRA = "Meisterin Lyra", ORPHEON = "Orpheon, der Glockenhüter", LIRIEN = "Lirien, Hüterin der Bücher", RUNA = "Großmutter Runa";

/** Die vier Prüfungsteile in der Reihenfolge der Ebenen */
const TEILE = [
  { id: "hoeren", flag: "schattenzahn_hoeren", name: "Hörverstehen", ort: "Dungeon des Hörens", splitter: "siegel_hoeren", dauer: "etwa 40 Minuten" },
  { id: "lesen", flag: "schattenzahn_lesen", name: "Leseverstehen", ort: "Katakomben des Lesens", splitter: "siegel_lesen", dauer: "etwa 60 Minuten" },
  { id: "schreiben", flag: "schattenzahn_schreiben", name: "Schriftliche Kommunikation", ort: "Grotte der Schreiber", splitter: "siegel_schreiben", dauer: "etwa 75 Minuten" },
  { id: "sprechen", flag: "schattenzahn_sprechen", name: "Mündliche Kommunikation", ort: "Kaverne der Stimmen", splitter: "siegel_sprechen", dauer: "etwa 20 Minuten, am besten zu zweit" },
];

function ergebnisMerken(teil, daten) {
  const alt = zustand.pruefung[teil] ?? { versuche: 0 };
  zustand.pruefung[teil] = { ...alt, ...daten, versuche: (alt.versuche ?? 0) + 1, datum: new Date().toISOString() };
  speichern();
}

// ---------- Die Mentoren am Lagerfeuer ----------

async function lyra(welt) {
  const B = bild("npc_lyra");
  if (aufDerFlucht()) { await finaleDraussen(welt); return; }
  if (!istErledigt("schattenzahn_intro")) {
    await dialog(LYRA, [
      `${name()}! Gut, dass du da bist. Wir haben auf dich gewartet – alle vier.`,
      "Aldric hatte recht: Morgrath lebt. Als du die vier Reiche befreit hast, ist er hierher geflohen, in die Feste Schattenzahn. Er hat die vier Splitter des Sprachsiegels mitgenommen.",
      "Die Feste reicht tief in den Berg hinein, bis hinunter zur Lava. Jede Ebene ist eine Prüfung – so wie deine echte DSD-Prüfung: Hören, Lesen, Schreiben und Sprechen.",
      "Das hier ist eine Probeprüfung. Es gibt keine Hilfe, keine zweite Chance bei einer Aufgabe und keine Rückmeldung, bevor du fertig bist. Erst am Ende siehst du deine Punkte.",
      "Beim Hören und Lesen brauchst du mindestens die Hälfte der Punkte. Schreiben und Sprechen bewertet später deine Lehrkraft – gib dort dein Bestes.",
      "Nimm dir Zeit. Jede Prüfung dauert so lange wie in echt. Wenn du nicht bestehst, kannst du es noch einmal versuchen – Morgrath läuft uns nicht weg.",
    ], B);
    erledigen("schattenzahn_intro");
    welt.aktualisieren();
    await dialog("Burgtor", "Mit einem schweren Rasseln hebt sich das Fallgitter. Kalte, schwefelige Luft strömt aus der Tiefe herauf.");
    return;
  }
  if (istErledigt("schattenzahn_finale")) {
    await dialog(LYRA, [
      `${name()}, du hast es geschafft. Morgrath ist fort, und das Sprachsiegel leuchtet wieder.`,
      "Jetzt bist du bereit für deine echte Prüfung. Denk daran: Lies die Aufgaben genau, hör bis zum Ende zu, schreib ausführlich und sprich mutig. Wir glauben an dich!",
    ], B);
    return;
  }
  const naechster = TEILE.find((t) => !istErledigt(t.flag));
  await dialog(LYRA, `Dein nächster Weg führt ins ${naechster.ort}. Dort wartet die Probeprüfung ${naechster.name}. Du schaffst das!`, B);
}

const mentorTipp = (sprecher, bildKey, tipps, danach) => async (welt) => {
  const B = bild(bildKey);
  if (aufDerFlucht()) { await finaleDraussen(welt); return; }
  if (istErledigt("schattenzahn_finale")) { await dialog(sprecher, danach, B); return; }
  if (!istErledigt("schattenzahn_intro")) { await dialog(sprecher, "Sprich zuerst mit Lyra. Sie erklärt dir alles.", B); return; }
  await dialog(sprecher, tipps, B);
};

const orpheon = mentorTipp(ORPHEON, "npc_orpheon", [
  "Mein Rat für das Dungeon des Hörens: Lies vor jedem Text die Aufgabe. Dann weißt du, worauf du hören musst.",
  "Hör bis zum Ende! Oft ändert jemand seine Meinung oder korrigiert sich – die Lösung kommt zum Schluss. Und vergiss nicht: Die Meinungen im letzten Teil hörst du nur einmal.",
], "Die Glocken von Aurelia läuten für dich, bis hierher!");

const lirien = mentorTipp(LIRIEN, "npc_lirien", [
  "In den Katakomben des Lesens gilt: Die Lösung steht fast nie wörtlich im Text. Suche dieselbe Bedeutung mit anderen Worten.",
  "Und hüte dich vor den kleinen Wörtern – „nur“, „alle“, „die meisten“, „noch nicht“. Morgrath liebt sie.",
], "Über Scriptoria scheint die Sonne – und jetzt auch über dir.");

const runa = mentorTipp(RUNA, "npc_runa", [
  "Für die Grotte der Schreiber: Plane, bevor du schreibst. Einleitung, Wiedergabe, Erfahrungen, Meinung, Schluss. Und lieber mutig und ausführlich als kurz und fehlerfrei.",
  "Und in der Kaverne der Stimmen: Antworte nie nur mit einem Satz. Erzähl, gib Beispiele, begründe. Wenn du eine Frage nicht verstehst – frag nach!",
], "Hörst du? Ganz Eldoria singt!");

// ---------- Morgrath: ein Bosskampf in fünf Phasen ----------
// Phase 1–4 sind die vier Prüfungsteile, Phase 5 ist der Endkampf. Jede Phase nimmt ihm ein Fünftel seiner Lebenskraft.
// Während einer Prüfung bleibt der Balken stehen (keine Rückmeldung wie in der echten Prüfung); erst nach dem Bestehen fällt er.

const LEBENSKRAFT = 1200, PHASEN = 5, PRO_PHASE = LEBENSKRAFT / PHASEN;
const lebenskraftVor = (phase) => LEBENSKRAFT - (phase - 1) * PRO_PHASE;     // Phase 1 → 1200, Phase 5 → 240

/** Taumelt Morgrath gerade (nach einer bestandenen Phase, bevor er in die Tiefe flieht)? Nur für die Darstellung. */
let taumelnd = null;

function bossKopf(phase, lp = lebenskraftVor(phase), lpText = lp) {
  const balken = el("div", { style: `width:${(lp / LEBENSKRAFT) * 100}%` });
  const kopf = el("div", { class: "kampf-kopf boss-phase" },
    el("img", { class: "portrait", src: bild("boss_morgrath"), alt: "" }),
    el("div", { style: "flex:1" },
      el("h2", {}, MORGRATH_NAME),
      el("div", { class: "fortschritt" }, `Bosskampf · Phase ${phase} von ${PHASEN}`),
      el("div", { class: "lp-balken" }, balken),
      el("div", { class: "fortschritt" }, `Lebenskraft: ${lpText} / ${LEBENSKRAFT}`)),
    tonSchalter());
  return { kopf, balken };
}

/** Nach einer bestandenen Phase: Der Balken fällt um ein Fünftel. */
function phaseGeschafft(phase) {
  return new Promise((weiter) => {
    const vorher = lebenskraftVor(phase), nachher = vorher - PRO_PHASE;
    const { kopf, balken } = bossKopf(phase, vorher, nachher);
    const k = knopf("Weiter ▸", weiter);
    zeigen(kopf,
      el("div", { class: "feedback gut" }, `Volltreffer! Morgrath verliert ${PRO_PHASE} Lebenskraft.`,
        phase < PHASEN - 1 ? " Er taumelt zurück und flieht tiefer in die Feste." : " Er wankt – jetzt kommt der letzte Kampf!"),
      el("div", { class: "knopfleiste" }, k));
    fokus(k);
    requestAnimationFrame(() => requestAnimationFrame(() => { balken.style.width = `${(nachher / LEBENSKRAFT) * 100}%`; }));
  });
}

function morgrathAktion(t) {
  return async (welt) => {
    const B = bild("boss_morgrath");
    const worte = MORGRATH_WORTE[t.id];
    const i = TEILE.indexOf(t), phase = i + 1;
    if (i > 0 && !istErledigt(TEILE[i - 1].flag)) return;
    // In der Kaverne: nach der mündlichen Prüfung folgt sofort der Endkampf
    if (t.id === "sprechen" && istErledigt(t.flag)) { await endkampf(welt); return; }
    musik("kampf_morgrath");
    await dialog(MORGRATH_NAME, worte.vorher, B);
    const bereit = await frage(MORGRATH_NAME, `Bosskampf, Phase ${phase} von ${PHASEN}: Probeprüfung ${t.name} – ${t.dauer}. Bist du bereit?`, ["Ja, ich stelle mich der Prüfung!", "Noch nicht."], B);
    if (bereit !== 0) { musik("schattenzahn"); return; }
    const kopf = () => bossKopf(phase).kopf;

    if (t.id === "hoeren" || t.id === "lesen") {
      stilleBeiHoertexten(t.id === "hoeren");
      const e = await pruefungsFolge({
        id: `schattenzahn_${t.id}`, titel: `Probeprüfung ${t.name}`, untertitel: t.ort,
        aufgaben: t.id === "hoeren" ? HOEREN : LESEN, bestehenAb: BESTEHEN_AB,
        hinweis: t.id === "hoeren" ? HOEREN_HINWEIS : LESEN_HINWEIS, kopf,
      });
      stilleBeiHoertexten(false);
      if (e.abgebrochen) { musik("schattenzahn"); await dialog(MORGRATH_NAME, "„Du gibst schon auf? Wie erbärmlich. Komm wieder, wenn du Mut hast!“", B); return; }
      ergebnisMerken(t.id, { punkte: e.punkte, max: e.max, bestanden: e.bestanden, teile: e.teile });
      await pruefungsAuswertung(`Probeprüfung ${t.name}`, e);
      if (!e.bestanden) { musik("schattenzahn"); await dialog(MORGRATH_NAME, worte.niederlage, B); return; }
    } else {
      const e = await aufgabenFolge({
        id: `schattenzahn_${t.id}`, titel: `Probeprüfung ${t.name}`, untertitel: `${t.ort} · ${t.id === "schreiben" ? SCHREIBEN_HINWEIS : SPRECHEN_HINWEIS}`,
        aufgaben: t.id === "schreiben" ? SCHREIBEN : SPRECHEN, kopf,
      });
      if (e.abgebrochen) { musik("schattenzahn"); await dialog(MORGRATH_NAME, worte.niederlage, B); return; }
      ergebnisMerken(t.id, { abgegeben: true, bestanden: true });
    }

    // Morgrath taumelt zurück, der Balken fällt
    taumelnd = t.id;
    erledigen(t.flag);
    welt.aktualisieren();
    await phaseGeschafft(phase);
    if (t.id === "sprechen") {
      taumelnd = null;
      await belohnung({ xp: 250, grund: `Probeprüfung bestanden: ${t.name}`, gegenstaende: [t.splitter], fanfare: true });
      await dialog(MORGRATH_NAME, "„Du sprichst … zu laut. VIEL zu laut! Genug geredet – jetzt KÄMPFE!“", B);
      await endkampf(welt);
      return;
    }
    await dialog(MORGRATH_NAME, worte.sieg, B);
    // … und flieht in die Tiefe
    taumelnd = null;
    welt.aktualisieren();
    musik("schattenzahn");
    await belohnung({ xp: 250, grund: `Probeprüfung bestanden: ${t.name}`, gegenstaende: [t.splitter], fanfare: true });
    await dialog("Fallgitter", `Hinter dir rasselt es: Das Fallgitter zum ${TEILE[i + 1].ort} hebt sich. Der Weg führt noch tiefer hinab.`);
  };
}

async function endkampf(welt) {
  const B = bild("boss_morgrath");
  const sieg = await kampf({ ...MORGRATH, bild: B, quest: "schattenzahn_boss", musik: "kampf_morgrath",
    lpVoll: LEBENSKRAFT, phase: `Bosskampf · Phase ${PHASEN} von ${PHASEN}: der letzte Kampf` }, MORGRATH.fragen);
  if (!sieg) { musik("schattenzahn"); return; }
  erledigen("schattenzahn_boss");
  welt.aktualisieren();
  await belohnung({ xp: 300, grund: "Endkampf gewonnen: Morgrath, der Verschleierer" });
  await siegelUndBeben(welt);
}

/** Zwischensequenz in der Kaverne: Die Splitter vereinen sich zum Sprachsiegel, dann bebt der Berg. */
async function siegelUndBeben(welt) {
  await dialog("Die Kaverne der Stimmen", "Die Lava beruhigt sich. Wo Morgrath versunken ist, steigen vier helle Lichter auf – die Splitter des Sprachsiegels.");
  schliessen();
  musik("sprachsiegel");
  await welt.szene?.("siegel");
  await dialog("Das Sprachsiegel", [
    "Die vier Splitter drehen sich umeinander … und verschmelzen mit einem hellen Klang zu einem einzigen, leuchtenden Siegel.",
    "Es schwebt zu dir herüber. Du nimmst es in die Hand. Es ist warm und summt leise.",
  ]);
  await belohnung({ grund: "Das Sprachsiegel von Eldoria ist wieder ganz!", gegenstaende: ["sprachsiegel_eldoria"] });
  erledigen("schattenzahn_flucht");
  welt.aktualisieren();
  schliessen();
  musik("kampf_morgrath");
  await welt.szene?.("beben");
  await dialog("Die Kaverne der Stimmen", [
    "Ein Donnern geht durch den Berg! Steine fallen von der Decke, und der Lavasee brodelt.",
    "Ohne Morgrath hält die Feste Schattenzahn nicht mehr. Sie stürzt ein!",
    "Lauf! Zurück nach oben, durch alle Ebenen – hinaus zu den Mentoren!",
  ]);
}

const aufDerFlucht = () => istErledigt("schattenzahn_flucht") && !istErledigt("schattenzahn_finale");

/** Draußen vor der Feste: Die Mentoren warten, die Feste zerfällt, der Vulkan erlischt, der Himmel wird blau. */
async function finaleDraussen(welt) {
  const L = bild("npc_lyra");
  await dialog(LYRA, `${name()}! Da bist du ja! Schnell, komm zu uns – weg von den Mauern!`, L);
  schliessen();
  await welt.laufen?.(HELD_DRAUSSEN[0], HELD_DRAUSSEN[1]);
  welt.blicken?.(HELD_DRAUSSEN[0], V.y0 - 12);
  await dialog(LYRA, [
    `Du hast es geschafft, ${name()}! Du hast Hören, Lesen, Schreiben und Sprechen gemeistert – eine ganze Probeprüfung.`,
    "Morgrath ist besiegt, und du hast das Sprachsiegel zurückgebracht!",
  ], L);
  await dialog(ORPHEON, "Hör nur, wie die Mauern ächzen. Ohne Morgrath hält diese Feste nicht mehr lange.", bild("npc_orpheon"));
  await dialog(LIRIEN, "Morgrath hat sie aus verdrehten Wörtern gebaut. Jetzt sind die Wörter wieder klar – und die Steine verlieren ihren Halt.", bild("npc_lirien"));
  await dialog(RUNA, "Seht doch – sie fällt!", bild("npc_runa"));
  schliessen();
  await welt.szene?.("einsturz");
  erledigen("schattenzahn_finale");
  welt.aktualisieren();
  musik("schattenzahn_sieg");
  await dialog(LYRA, [
    "Die Feste Schattenzahn ist zu Staub zerfallen. Der Vulkan schläft, und der Himmel über Eldoria ist wieder blau.",
    "Sogar die Goblins haben ihre Speere weggelegt. Sie müssen Morgrath nicht mehr dienen.",
    `${name()}, von heute an trägst du einen neuen Titel: ${TITEL_MEISTER}.`,
  ], L);
  await belohnung({ xp: 500, grund: `Eldoria ist gerettet! Neuer Titel: ${TITEL_MEISTER}`, fanfare: true });
  await dialog("Portal", "Das Portal am Rand des Vorhofs leuchtet in der Sonne. Es führt zurück ins Dorf der Ankömmlinge – Aldric wartet sicher schon.");
}

// ---------- Tore und Portale ----------

function torAktion(i) {
  return async () => {
    if (i === 1) {
      await dialog("Burgtor", "Ein riesiges Fallgitter aus schwarzem Eisen. Dahinter führt eine Treppe in die Tiefe. Sprich zuerst mit den Mentoren am Lagerfeuer.");
      return;
    }
    await dialog("Fallgitter", `Das Fallgitter ist verschlossen. Morgrath steht davor – besiege ihn zuerst in der Probeprüfung ${TEILE[i - 2].name}.`);
  };
}

async function heimweg(welt) {
  const fertig = istErledigt("schattenzahn_finale");
  const antwort = fertig
    ? await frage("Portal", "Das Portal leuchtet hell in der Sonne. Es führt ins Dorf der Ankömmlinge. Möchtest du nach Hause?", ["Ja, nach Hause", "Noch nicht"])
    : await frage("Portal", "Das Portal flackert rot im Ascheregen. Möchtest du ins Dorf der Ankömmlinge zurückkehren?", ["Ja, ins Dorf", "Nein, ich bleibe"]);
  if (antwort === 0) welt.reisen("dorf", "vonLythara");
}

const V = EBENEN_POS[0], K = EBENEN_POS[4];
/** Hier steht die Spielfigur, wenn die Feste einstürzt (zwischen den Mentoren, Blick zur Burg) */
const HELD_DRAUSSEN = [20, V.y0 + 8];
/** Auf der Flucht warten die Mentoren vor dem Tor statt am Lagerfeuer */
const AM_TOR = { lyra: 17, orpheon: 22, lirien: 15, runa: 24 };
const MORGRATH_ORT = { hoeren: [19, EBENEN_POS[1].y0 + 1], lesen: [19, EBENEN_POS[2].y0 + 1], schreiben: [19, EBENEN_POS[3].y0 + 1], sprechen: [19, K.y0 + 6] };

export default {
  id: "schattenzahn",
  name: "Die Feste Schattenzahn",
  get musik() { return zustand.erledigt.schattenzahn_finale ? "schattenzahn_sieg" : zustand.erledigt.schattenzahn_flucht ? "kampf_morgrath" : "schattenzahn"; },
  nur3d: true,
  nur3dZiel: ["dorf", "vonLythara"],
  raster: RASTER,
  spawns: {
    start: [20, V.y1 - 2],
    eingang: [20, V.y1 - 2],
    tor: [20, V.y0 + 3],
    hoeren: [20, EBENEN_POS[1].y1 - 1],
    lesen: [20, EBENEN_POS[2].y1 - 1],
    schreiben: [20, EBENEN_POS[3].y1 - 1],
    sprechen: [20, K.y1 - 1],
  },
  objekte: [
    { id: "portal_schattenzahn", art: "portal", name: "Portal ins Dorf", x: 19, y: V.y1, breite: 2, aktion: heimweg, hinweis: "Portal benutzen", aktiv: () => true },
    ...[["lyra", LYRA, lyra, 16, V.y1 - 6], ["orpheon", ORPHEON, orpheon, 23, V.y1 - 6], ["lirien", LIRIEN, lirien, 16, V.y1 - 3], ["runa", RUNA, runa, 23, V.y1 - 3]]
      .flatMap(([id, nameM, aktion, x, y]) => [
        { id: `sz_${id}`, art: "npc", name: nameM, bild: `npc_${id}`, x, y, aktion,
          marker: id === "lyra" ? (z) => !z.erledigt.schattenzahn_intro : undefined, sichtbar: (z) => !z.erledigt.schattenzahn_flucht },
        // Nach dem Endkampf stehen sie vor dem Tor und schauen zur Burg
        { id: `sz_${id}_tor`, art: "npc", name: nameM, bild: `npc_${id}`, x: AM_TOR[id], y: V.y0 + 7, drehung: Math.PI, aktion,
          sichtbar: (z) => Boolean(z.erledigt.schattenzahn_flucht) },
      ]),
    ...TORE.map((t, i) => t && ({
      id: `sz_tor${i}`, art: "tor", name: i === 1 ? "Burgtor" : `Fallgitter zum ${TEILE[i - 1].ort}`, bild: "fallgitter", x: t.x, y: t.y, breite: 2,
      aktion: torAktion(i), hinweis: i === 1 ? "Das Burgtor untersuchen" : "Das Fallgitter untersuchen",
      offen: (z) => Boolean(i === 1 ? z.erledigt.schattenzahn_intro : z.erledigt[TEILE[i - 2].flag]),
      // Das Burgtor stürzt am Ende mit der Feste ein
      sichtbar: i === 1 ? (z) => !z.erledigt.schattenzahn_finale : undefined,
    })).filter(Boolean),
    { id: "sz_truemmer", art: "deko", name: "Schuttberg", bild: "truemmer", x: TORE[1].x, y: TORE[1].y, breite: 2, hinweis: "Den Schuttberg untersuchen",
      aktion: async () => dialog("Schuttberg", "Hier stand einmal das Burgtor der Feste Schattenzahn. Jetzt ist nur noch ein Berg aus Steinen und Staub übrig. Zwischen den Steinen wächst schon das erste Gras."),
      sichtbar: (z) => Boolean(z.erledigt.schattenzahn_finale) },
    ...TEILE.map((t, i) => ({
      id: `sz_morgrath_${t.id}`, art: "npc", name: MORGRATH_NAME, bild: "morgrath", x: MORGRATH_ORT[t.id][0], y: MORGRATH_ORT[t.id][1], breite: 2, hoehe: 2,
      aktion: morgrathAktion(t), hinweis: t.id === "sprechen" ? "Morgrath herausfordern" : `Probeprüfung ${t.name} beginnen`,
      // In den oberen Ebenen verschwindet er nach der bestandenen Prüfung in die Tiefe; in der Kaverne stürzt er in die Lava
      // Nach jeder bestandenen Phase taumelt er zurück; dann flieht er (löst sich auf). In der Kaverne stürzt er am Ende in die Lava.
      sichtbar: (z) => t.id === "sprechen" || !z.erledigt[t.flag] || taumelnd === t.id,
      leuchtet: (z) => (t.id === "sprechen" && z.erledigt.schattenzahn_boss ? "gefallen" : taumelnd === t.id ? "taumeln" : false),
      // Nach dem Sturz in die Lava kann man ihn nicht mehr ansprechen (und nicht mehr anstoßen)
      offen: (z) => t.id === "sprechen" && Boolean(z.erledigt.schattenzahn_boss),
      marker: (z) => Boolean(z.erledigt.schattenzahn_intro) && (i === 0 || Boolean(z.erledigt[TEILE[i - 1].flag])) && !z.erledigt[t.flag]
        || (t.id === "sprechen" && Boolean(z.erledigt[t.flag]) && !z.erledigt.schattenzahn_boss),
    })),
  ],
  // Wer auf der Flucht den Vorhof erreicht, trifft die Mentoren – und die Feste stürzt ein
  ausloeser: [
    { wenn: (z, tx, ty) => Boolean(z.erledigt.schattenzahn_flucht) && !z.erledigt.schattenzahn_finale && ty >= V.y0 + 1 && ty <= V.y0 + 11, aktion: finaleDraussen },
  ],
};
