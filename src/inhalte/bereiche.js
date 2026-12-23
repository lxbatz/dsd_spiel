// Übungsbereiche für das Training: Jeder Bereich gehört zu einem Teil der DSD-I-PRO-Prüfung (docs/dsd_pruefung.md).
// Über QUEST_BEREICH, TEIL_BEREICH und KAMPF_BEREICH wird jede schon gelöste Aufgabe einem Bereich zugeordnet.
// So zählen auch ältere Spielstände sofort mit, denn dort steht zu jeder Aufgabe nur die Quest.
//
// tipp: kurze Strategie in einfacher Sprache. Sie erscheint vor einer Runde zu einem Bereich, nach einem Fehler und im Bericht.

export const BEREICHE = {
  H1: { fertigkeit: "hoeren", name: "Kurze Gespräche verstehen", pruefung: "Hörverstehen, Teil 1",
    tipp: "Hör bis zum Ende zu. Oft ändern die Personen ihre Meinung oder ihren Plan. Es gilt, was am Ende gesagt wird." },
  H2: { fertigkeit: "hoeren", name: "Durchsagen und Nachrichten verstehen", pruefung: "Hörverstehen, Teil 2",
    tipp: "Lies zuerst die Aufgabe. Dann weißt du, worauf du hören musst: auf eine Uhrzeit, einen Ort oder eine Bitte." },
  H3: { fertigkeit: "hoeren", name: "Ein Interview verstehen", pruefung: "Hörverstehen, Teil 3",
    tipp: "Die Aussagen haben dieselbe Reihenfolge wie das Gespräch. Achte auf kleine Wörter wie „nicht“, „nur“, „fast“ und „noch“." },
  H4: { fertigkeit: "hoeren", name: "Einen Bericht verstehen", pruefung: "Hörverstehen, Teil 4",
    tipp: "Achte auf die Zeit: Was war früher, was ist heute? Die richtige Antwort sagt dasselbe mit anderen Wörtern." },
  H5: { fertigkeit: "hoeren", name: "Meinungen zuordnen", pruefung: "Hörverstehen, Teil 5",
    tipp: "Frag dich bei jeder Person: Was ist ihr wichtigster Punkt? Ein gleiches Wort allein ist noch keine richtige Lösung. In der Prüfung hörst du diese Texte nur einmal." },
  L1: { fertigkeit: "lesen", name: "Briefe und E-Mails ergänzen", pruefung: "Leseverstehen, Teil 1",
    tipp: "Lies zuerst den ganzen Brief. Prüf dann bei jeder Lücke: Brauche ich ein Verb oder ein Nomen? Passt der Sinn?" },
  L2: { fertigkeit: "lesen", name: "Abschnitte zuordnen", pruefung: "Leseverstehen, Teil 2",
    tipp: "Sag jeden Abschnitt in deinem Kopf mit einem kurzen Satz. Such dann die Aussage, die dasselbe bedeutet." },
  L3: { fertigkeit: "lesen", name: "Regeln und Hinweise verstehen", pruefung: "Leseverstehen, Teil 3",
    tipp: "Such zu jeder Aussage die genaue Stelle im Text. Achte auf „nur“, „alle“, „ohne“, „ab“ und „unter“." },
  L4: { fertigkeit: "lesen", name: "Informationen im Text finden", pruefung: "Leseverstehen, Teil 4",
    tipp: "Lies zuerst die Aufgabe und such dann die Stelle im Text. Falsche Antworten benutzen oft Wörter aus dem Text." },
  L5: { fertigkeit: "lesen", name: "Überschriften zuordnen", pruefung: "Leseverstehen, Teil 5",
    tipp: "Die Überschrift muss zum ganzen Text passen, nicht nur zu einem Wort. Ordne zuerst die sicheren Paare zu." },
  S1: { fertigkeit: "schreiben", name: "Eine Einleitung schreiben", pruefung: "Schriftliche Kommunikation, Einleitung",
    tipp: "Sag am Anfang: Wo hast du den Text gelesen? Was ist das Thema? Warum schreibst du?" },
  S2: { fertigkeit: "schreiben", name: "Einen Text wiedergeben", pruefung: "Schriftliche Kommunikation, Teilaufgabe 1",
    tipp: "Schreib über die Person mit „er“ oder „sie“ und benutze deine eigenen Wörter. „Er sagt, dass“ mit dem gleichen Satz ist noch keine eigene Wiedergabe." },
  S3: { fertigkeit: "schreiben", name: "Von Erfahrungen berichten", pruefung: "Schriftliche Kommunikation, Teilaufgabe 2",
    tipp: "Erzähl genau: Wann war das? Wo? Was hast du gemacht? Wie hast du dich gefühlt? Verbinde die Sätze mit „zuerst“, „dann“ und „am Ende“." },
  S4: { fertigkeit: "schreiben", name: "Die Meinung begründen", pruefung: "Schriftliche Kommunikation, Teilaufgabe 3",
    tipp: "Eine Meinung braucht einen echten Grund und ein Beispiel. „Weil ich das gut finde“ ist kein Grund." },
  S5: { fertigkeit: "schreiben", name: "Einen Schluss schreiben", pruefung: "Schriftliche Kommunikation, Schluss",
    tipp: "Sag am Ende noch einmal kurz deine Meinung. Sprich dann die Leser an und wähle einen Gruß, der zu ihnen passt." },
  M1: { fertigkeit: "sprechen", name: "Über sich sprechen", pruefung: "Mündliche Kommunikation, Teil 1",
    tipp: "Antworte nie nur mit einem Wort. Sag zwei oder drei Sätze und gib einen Grund oder ein Beispiel." },
  M2: { fertigkeit: "sprechen", name: "Nachfragen und reagieren", pruefung: "Mündliche Kommunikation, Teil 1",
    tipp: "Du darfst nachfragen! Bitte höflich um eine Wiederholung. Wenn dir ein Wort fehlt, beschreib die Sache mit anderen Wörtern." },
  M3: { fertigkeit: "sprechen", name: "Beschreiben und präsentieren", pruefung: "Mündliche Kommunikation, Teil 2",
    tipp: "Sag am Anfang, worüber du sprichst. Zeig dann die Reihenfolge mit „zuerst“, „danach“ und „zum Schluss“." },
  M4: { fertigkeit: "sprechen", name: "Im Gespräch die Meinung sagen", pruefung: "Mündliche Kommunikation",
    tipp: "Bleib höflich, auch wenn du anders denkst: „Das sehe ich anders, weil …“ Nenne immer einen Grund." },
};

const alle = (bereich, ids) => Object.fromEntries(ids.map((id) => [id, bereich]));

/** Quest → Bereich. Endkämpfe und Probeprüfungen mit gemischten Teilen stehen weiter unten. */
export const QUEST_BEREICH = {
  ...alle("H1", ["aurelia_q2_g1", "aurelia_q2_g2", "aurelia_q2_g3", "aurelia_q2_ohrenprobe", "aurelia_q4_w1", "aurelia_q4_abnahme", "dorffest_6_szenen"]),
  ...alle("H2", ["aurelia_q1_m1", "aurelia_q1_m2", "aurelia_q1_m3", "aurelia_q1_reisende", "aurelia_q3_p1", "aurelia_q3_p2", "aurelia_q3_p3", "aurelia_q3_notizbuch",
    "dorffest_2_muschel", "dorf_mimi_start", "dorf_mimi_aldric", "dorf_mimi_borin", "dorf_mimi_finn"]),
  ...alle("H3", ["aurelia_q4_w2", "dorffest_3_interview"]),
  ...alle("H4", ["aurelia_q4_w3", "dorffest_1_hoeren"]),
  ...alle("H5", ["aurelia_q5_s1", "aurelia_q5_s2", "dorffest_5_tratsch"]),
  ...alle("L1", ["scriptoria_q1", "dorffest_2_brief"]),
  ...alle("L2", ["scriptoria_q2", "dorffest_4_bericht"]),
  ...alle("L3", ["scriptoria_q3_a1", "scriptoria_q3_a2", "scriptoria_q3_probe"]),
  ...alle("L4", ["scriptoria_q4_t1", "scriptoria_q4_t2", "dorf_brett", "dorf_finn", "dorf_werkstatt"]),
  ...alle("L5", ["scriptoria_q5_w1", "scriptoria_q5_w2"]),
  ...alle("S1", ["lythara_tor1", "lythara_tor2", "lythara_tor3", "lythara_tor4", "lythara_tor5", "lythara_q1_boss"]),
  ...alle("S2", ["lythara_q2_s1", "lythara_q2_s2", "lythara_q2_s3", "lythara_q2_boss"]),
  ...alle("S3", ["lythara_q3_s1", "lythara_q3_s2", "lythara_q3_s3", "lythara_q3_boss"]),
  ...alle("S4", ["lythara_q4_s1", "lythara_q4_s2", "lythara_q4_s3", "lythara_q4_boss"]),
  ...alle("S5", ["lythara_q5_s1", "lythara_q5_s2", "lythara_q5_s3", "lythara_q5_boss", "dorffest_5_brief"]),
  ...alle("M1", ["dorf_heldenpass", "vocantia_q1"]),
  ...alle("M2", ["dorf_wilma", "dorf_markt", "vocantia_q2", "dorffest_4_gespraech"]),
  ...alle("M3", ["dorf_borin", "vocantia_q3", "vocantia_q5"]),
  ...alle("M4", ["vocantia_q4"]),
};

/** Probeprüfungen: „Teil 1 – …“ bis „Teil 5 – …“ */
const TEIL_BEREICH = { schattenzahn_hoeren: "H", schattenzahn_lesen: "L" };

/** Endkämpfe mit Fragen aus mehreren Teilen: Anfang der Frage → Bereich (nicht eindeutige Fragen zählen nicht) */
const KAMPF_BEREICH = {
  aurelia_q5_boss: { "„Wann fährt die Fähre": "H2", "„Wann fängt der Azubi": "H1", "„Was soll Mira tun": "H2", "„Was ist NOCH NICHT": "H1", "„Welche Aussage passt": "H5" },
  scriptoria_boss: { "„Wer darf durch das Tor": "L3", "„Füll die Lücken": "L1", "„Richtig oder falsch": "L3", "„Wie lange waren": "L2", "„Welche Überschrift": "L5",
    "„Im Text steht": "L3", "„‚Das Lesecafé": "L3", "„Welche Betreffzeile": "L1" },
  vocantia_boss: { "„Was sagst du, wenn du meine": "M2", "„Wie machst du eine kurze": "M1", "„Was gehört an den Anfang": "M3", "„Du brauchst einen Moment": "M2" },
  schattenzahn_boss: { "„Wann beginnt Tom": "H2", "„Was soll der Kollege": "H1", "„Im Text steht": "L3", "„Richtig oder falsch": "L3", "„Welcher Satz gibt": "S2",
    "„Was fehlt dieser Meinung": "S4", "„Verbinde die Gedanken": "S4", "„Du verstehst eine Frage": "M2" },
};

/** Bereich zu einem Eintrag der Statistik: quest = Quest-ID, a = { frage, teil? }. Liefert null, wenn nichts passt. */
export function bereichVon(quest, a) {
  if (QUEST_BEREICH[quest]) return QUEST_BEREICH[quest];
  if (TEIL_BEREICH[quest]) {
    const nr = String(a?.teil ?? "").match(/^Teil ([1-5])/)?.[1];
    return nr ? TEIL_BEREICH[quest] + nr : null;
  }
  const anfaenge = KAMPF_BEREICH[quest];
  return anfaenge ? Object.entries(anfaenge).find(([t]) => String(a?.frage ?? "").startsWith(t))?.[1] ?? null : null;
}
