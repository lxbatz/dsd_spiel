// Nebenquest-Bogen „Das Dorffest“ im Dorf der Ankömmlinge.
// Nach jedem geretteten Reich öffnet sich ein neues Kapitel. Die Aufgaben sind bewusst etwas
// leichter als in den Reichen (das Dorf ist zum Durchatmen da), folgen aber den Formaten
// der DSD-I-PRO-Prüfung (siehe docs/dsd_pruefung.md). Alle Texte sind eigene Texte.
//
//   Kapitel 1 (nach Lythara)      Aldric: Wie ich ankam           Hören Teil 4 · Schreiben: Erfahrungen berichten
//   Kapitel 2 (nach Aurelia)      Wilmas Ärger mit den Lieferanten Hören Teil 2 · Lesen Teil 1 · Schreiben: Anzeige
//   Kapitel 3 (nach Scriptoria)   Finn kommt aus Lumen zurück      Hören Teil 3 · Schreiben: Beitrag wie in der Prüfung
//   Kapitel 4 (nach Vocantia)     Lina kommt nach Hause            Lesen Teil 2 · ein schwieriges Gespräch
//   Kapitel 5 (nach Vocantia)     Finns Brief an Lina              Brief ordnen, Lücken · Hören Teil 5 · Schreiben: Einladung
//   Kapitel 6 (nach Schattenzahn) Das Dorffest                     Hören Teil 1 · Festrede und Tanz

const ALDRIC = { tonhoehe: 0.75, tempo: 0.82 };
const WILMA = { tonhoehe: 1.15, tempo: 0.86 };
const BORIN = { tonhoehe: 0.65, tempo: 0.9 };
const FINN = { tonhoehe: 1.3, tempo: 0.95 };
const LINA = { tonhoehe: 1.4, tempo: 0.95 };
const RADIO = { tonhoehe: 1.2, tempo: 0.92 };
const BRUNO = { tonhoehe: 0.8, tempo: 0.88 };
const OLE = { tonhoehe: 0.95, tempo: 0.92 };
const HILDE = { tonhoehe: 1.05, tempo: 0.85 };
const KIND = { tonhoehe: 1.6, tempo: 1.0 };
const GEIGER = { tonhoehe: 0.9, tempo: 0.95 };

// ---------- Kapitel 1: Aldric – Wie ich ankam ----------

export const ALDRIC_BERICHT = {
  sprecher: "Aldric erzählt: Wie ich ankam",
  teile: [
    { sprecher: "Aldric", stimme: ALDRIC, text: "Ich war achtzehn Jahre alt, als ich in dieses Dorf kam. Ich kam von weit her, aus dem Osten, hinter den großen Bergen. Meine Familie ist zu Hause geblieben. Ich hatte nur eine Tasche dabei. Und ich konnte nur drei Wörter in eurer Sprache: Danke, Brot und Wasser." },
    { sprecher: "Aldric", stimme: ALDRIC, text: "Eigentlich wollte ich Schmied werden. Aber der alte Schmied hatte schon zwei Lehrlinge. Er brauchte niemanden mehr. Zum Glück hat mich der Bäcker genommen. Er hieß Jorin, und er war ein sehr geduldiger Mann." },
    { sprecher: "Aldric", stimme: ALDRIC, text: "Die Arbeit in einer Bäckerei beginnt sehr früh. Um drei Uhr in der Nacht habe ich den Teig gemacht. Wenn das Dorf aufgewacht ist, war das Brot schon fertig. Am Anfang war ich immer müde. Aber nach ein paar Wochen war das ganz normal für mich." },
    { sprecher: "Aldric", stimme: ALDRIC, text: "Einen Sprachkurs gab es damals hier nicht. Ich habe die Sprache am Verkaufstisch gelernt. Jeden Morgen kamen die Kunden, und alle haben ein bisschen mit mir gesprochen. Die Kinder haben mich oft korrigiert. Dabei haben sie viel gelacht – und ich auch." },
    { sprecher: "Aldric", stimme: ALDRIC, text: "Das Schwerste war nicht die Grammatik. Das Schwerste waren die Witze. Die Leute haben Witze gemacht, und alle haben gelacht. Nur ich nicht, denn ich habe nichts verstanden. Da habe ich mich oft allein gefühlt." },
    { sprecher: "Aldric", stimme: ALDRIC, text: "Heute sage ich allen, die neu in unser Dorf kommen: Habt keine Angst vor Fehlern! Sprecht, auch wenn es noch nicht perfekt ist. Wer wartet, bis alles richtig ist, der wartet sein ganzes Leben." },
  ],
};

export const KAPITEL1_HOEREN = [
  {
    typ: "block", hoertext: ALDRIC_BERICHT, nummer: 15,
    frage: "Lies zuerst die Aufgaben 15–20. Hör dann Aldrics Bericht. Wähle bei jeder Aufgabe die richtige Lösung. Du kannst so oft hören, wie du möchtest.",
    aufgaben: [
      { typ: "auswahl", mischen: false, frage: "Als Aldric ins Dorf kam,", optionen: ["war er mit seiner Familie unterwegs.", "konnte er die Sprache fast gar nicht.", "hatte er schon eine Arbeit."], richtig: 1 },
      { typ: "auswahl", mischen: false, frage: "Aldrics erste Arbeit war", optionen: ["in der Schmiede.", "in der Bäckerei.", "im Rathaus."], richtig: 1 },
      { typ: "auswahl", mischen: false, frage: "Am Anfang", optionen: ["hat Aldric gearbeitet, wenn die anderen noch schliefen.", "hat Aldric nur am Nachmittag gearbeitet.", "hat Aldric jeden Tag Brot gekauft."], richtig: 0 },
      { typ: "auswahl", mischen: false, frage: "Die Sprache hat Aldric", optionen: ["in einem Sprachkurs gelernt.", "aus Büchern gelernt.", "bei der Arbeit mit den Kunden gelernt."], richtig: 2 },
      { typ: "auswahl", mischen: false, frage: "Besonders schwer war für Aldric,", optionen: ["dass er die Witze nicht verstanden hat.", "dass die Kinder ihn nicht verstanden haben.", "die Grammatik."], richtig: 0 },
      { typ: "auswahl", mischen: false, frage: "Aldric rät neuen Leuten,", optionen: ["erst zu sprechen, wenn sie keine Fehler mehr machen.", "viel zu sprechen, auch mit Fehlern.", "zuerst einen Sprachkurs zu machen."], richtig: 1 },
    ],
    erklaerung: "15: „nur drei Wörter“ = fast keine Sprache. Die Familie ist zu Hause geblieben. 16: Er wollte Schmied werden, aber der Bäcker hat ihn genommen. 17: um drei Uhr in der Nacht = wenn die anderen schlafen. 18: am Verkaufstisch, mit den Kunden. Einen Sprachkurs gab es nicht. 19: Nicht die Grammatik, sondern die Witze. 20: „Habt keine Angst vor Fehlern!“",
  },
];

export const KAPITEL1_SCHREIBEN = [
  {
    typ: "freitext", id: "dorffest_ankunft",
    frage: "Schreib für das Dorfblatt deine Geschichte: Wie bist du an einem neuen Ort angekommen? Das kann eine neue Schule sein, ein Praktikum, eine neue Stadt oder ein neues Land. Berichte ausführlich.",
    minWoerter: 50,
    stichpunkte: "Wo und wann war das? · Was war am ersten Tag? · Was war schwer, was war schön? · Wer hat dir geholfen? · Wie ist es heute?\nRedemittel: Als ich … war, … · Am ersten Tag habe ich … · Zuerst … Dann … Danach … · Am Anfang war es schwer, weil … · Zum Glück hat mir … geholfen. · Heute …",
    muster: [
      { such: "als ich|vor \\w+ jahren|letztes jahr|im (sommer|winter|herbst|frühling)|mit \\w+ jahren", ok: "Du sagst, wann das war.", fehlt: "Sag, wann das war: Als ich … war, … / Vor zwei Jahren …" },
      { such: "\\b(habe|hab|hat|haben|bin|ist|sind|war|waren)\\b", ok: "Du erzählst in der Vergangenheit.", fehlt: "Erzähl in der Vergangenheit: Ich habe … gemacht. Ich bin … gefahren. Es war …" },
      { such: "zuerst|dann|danach|später|am ersten tag|am anfang", ok: "Du ordnest deine Geschichte (zuerst, dann …).", fehlt: "Ordne deine Geschichte: am Anfang, zuerst, dann, danach …" },
      { such: "\\b(weil|denn|deshalb|aber|obwohl)\\b", ok: "Du verbindest deine Sätze.", fehlt: "Verbinde Sätze mit weil, denn, aber oder deshalb." },
    ],
    checkliste: ["Ich sage, wo und wann das war.", "Ich erzähle mehrere Dinge mit Details.", "Ich sage, wie ich mich gefühlt habe."],
  },
];

// ---------- Kapitel 2: Wilmas Ärger mit den Lieferanten ----------

const nachricht = (nr, wer, stimme, text) => ({ sprecher: `Muschelfon – Nachricht ${nr}`, piep: true, teile: [{ sprecher: wer, stimme, text }] });

export const MUSCHELFON = [
  {
    typ: "auswahl",
    hoertext: nachricht(1, "Bruno, der Imker", BRUNO, "Hallo Wilma, hier ist Bruno, der Imker. Du hast für das Fest zwanzig Gläser Honig bestellt. Leider hat es in diesem Sommer sehr viel geregnet, und meine Bienen waren nicht oft draußen. Ich kann dir nur zwölf Gläser bringen. Die anderen acht bekommst du im Herbst. Ruf mich bitte zurück und sag mir, ob das für dich in Ordnung ist. Danke!"),
    frage: "6  Was soll Wilma tun?",
    optionen: ["Bruno zurückrufen.", "im Herbst zwanzig Gläser abholen.", "acht Gläser bezahlen."],
    richtig: 0, mischen: false,
    erklaerung: "„Ruf mich bitte zurück.“ Die Zahlen (zwanzig, acht) sind Lockwörter.",
  },
  {
    typ: "auswahl",
    hoertext: nachricht(2, "Ole vom Hof am See", OLE, "Guten Tag, Frau Wilma, hier spricht Ole vom Hof am See. Sie wollten am Freitag die Kartoffeln und die Tomaten abholen. Am Freitag bin ich aber leider nicht da, ich muss zum Markt nach Aurelia. Können Sie vielleicht schon am Donnerstag kommen? Oder ich bringe Ihnen alles am Samstag früh direkt zum Markt. Schreiben Sie mir einfach kurz, was Ihnen lieber ist."),
    frage: "7  Ole möchte, dass Wilma",
    optionen: ["am Freitag zu ihm kommt.", "ihm eine Antwort schickt.", "mit ihm nach Aurelia fährt."],
    richtig: 1, mischen: false,
    erklaerung: "„Schreiben Sie mir einfach kurz“ = eine Antwort schicken. Am Freitag ist Ole gerade nicht da.",
  },
  {
    typ: "auswahl",
    hoertext: nachricht(3, "Tante Hilde", HILDE, "Wilma, mein Schatz, hier ist Tante Hilde. Ich backe für das Fest drei Kuchen, das weißt du ja. Aber stell dir vor: Mein Ofen ist kaputt! Borin repariert ihn, aber erst nächste Woche. Darf ich vielleicht in deiner Küche backen? Ich bringe alles mit: Mehl, Eier und Butter. Du musst gar nichts kaufen."),
    frage: "8  Was möchte Tante Hilde?",
    optionen: ["in Wilmas Küche backen.", "dass Wilma Mehl und Eier kauft.", "dass Borin heute noch kommt."],
    richtig: 0, mischen: false,
    erklaerung: "„Darf ich in deiner Küche backen?“ Wilma muss nichts kaufen, und Borin kommt erst nächste Woche.",
  },
  {
    typ: "auswahl",
    hoertext: { sprecher: "Muschelfon – Ansage der Mühle", gong: true, teile: [{ sprecher: "Ansage", stimme: RADIO, text: "Hier ist die Mühle am Fluss. Leider können wir gerade nicht mit Ihnen sprechen. Unsere Mühle ist vom ersten bis zum zehnten des Monats wegen Reparaturen geschlossen. Mehl bekommen Sie in dieser Zeit beim Bäcker im Nachbardorf. Ab dem elften sind wir wieder für Sie da. Vielen Dank!" }] },
    frage: "9  Was erfährt Wilma?",
    optionen: ["Die Mühle verkauft jetzt auch Brot.", "Die Mühle ist eine Zeit lang zu.", "Die Mühle hat neue Öffnungszeiten."],
    richtig: 1, mischen: false,
    erklaerung: "„vom ersten bis zum zehnten geschlossen“ = eine Zeit lang zu. Brot verkauft der Bäcker, nicht die Mühle.",
  },
];

export const MUEHLE_BRIEF = [
  {
    typ: "block",
    frage: "Wilma hat einen Brief vom Müller bekommen. Es fehlen Wörter. Setze die richtigen Wörter ein. Einige Wörter bleiben übrig. Wähle dann die passende Betreffzeile.",
    aufgaben: [
      {
        typ: "luecke", frage: "Ergänze die Lücken 1–4.", auswahl: true,
        text: "Sehr geehrte Frau Wilma,\nvielen Dank für Ihre Bestellung für das Dorffest. Leider (0) ist unsere Mühle bis zum zehnten geschlossen.\n"
          + "Die zwei Säcke Mehl können wir Ihnen deshalb erst am elften (1) {liefern}. Wenn Sie das Mehl früher (2) {brauchen}, (3) {empfehle} ich Ihnen den Bäcker im Nachbardorf.\n"
          + "Als kleine Entschuldigung (4) {schenken} wir Ihnen einen Sack Haferflocken für Ihren Marktstand.\n"
          + "Mit freundlichen Grüßen\nGerold, Müller",
        ablenker: ["vergessen", "schließen", "reparieren", "wohnen"],
      },
      { typ: "auswahl", frage: "Welche Betreffzeile passt am besten zum Brief?", optionen: ["Ihre Bestellung von Mehl", "Einladung zum Dorffest", "Neue Preise für Mehl"], richtig: 0, mischen: false },
    ],
    erklaerung: "1 liefern · 2 brauchen · 3 empfehle · 4 schenken. Betreff: Es geht um Wilmas Bestellung. „Dorffest“ und „Mehl“ stehen auch in den falschen Betreffzeilen – das sind Lockwörter.",
  },
];

export const KAETZCHEN_KARTE = {
  titel: "Wilmas Zettel: Mimis Kätzchen",
  text:
`3 Kätzchen: eins orange, eins weiß, eins grau
10 Wochen alt, gesund
spielen gern, sind lieb, mögen Kinder
nur in gute Hände, kostenlos

Kontakt: Wilma am Marktstand
Montag bis Samstag, 8 bis 13 Uhr`,
  quelle: "Händlerin Wilma",
};

export const KAPITEL2_ANZEIGE = [
  {
    typ: "freitext", id: "dorffest_anzeige", lesetext: KAETZCHEN_KARTE,
    frage: "Mimis drei Kätzchen sind jetzt groß genug. Sie suchen ein neues Zuhause. Schreib mit Wilmas Zettel eine Anzeige für das Dorfblatt. Schreib ganze Sätze.",
    minWoerter: 30,
    stichpunkte: "Überschrift: Kätzchen suchen ein Zuhause! · Wir haben … · Sie sind … Wochen alt. · Ein Kätzchen ist …, eins ist … · Sie spielen gern und … · Die Kätzchen sind kostenlos. · Melden Sie sich bei … / Kommen Sie … von … bis … Uhr zu …",
    muster: [
      { such: "suchen|zuhause|zu verschenken|abzugeben", ok: "Deine Anzeige sagt, worum es geht.", fehlt: "Schreib eine Überschrift, z. B.: Kätzchen suchen ein Zuhause!" },
      { such: "wochen alt|\\b10\\b|zehn", ok: "Du sagst, wie alt die Kätzchen sind.", fehlt: "Sag, wie alt die Kätzchen sind." },
      { such: "orange|weiß|weiss|grau", ok: "Du beschreibst die Kätzchen.", fehlt: "Beschreib die Kätzchen (Farbe, was sie gern machen)." },
      { such: "melden|kontakt|kommen sie|komm|fragen sie|bei wilma|am marktstand", ok: "Man weiß, wo man sich melden kann.", fehlt: "Sag, wo man sich melden kann (bei Wilma am Marktstand)." },
      { such: "\\buhr\\b|montag|samstag", ok: "Du nennst die Zeiten.", fehlt: "Sag, wann man kommen kann (Tage und Uhrzeit)." },
    ],
    checkliste: ["Meine Anzeige hat eine Überschrift.", "Ich beschreibe die Kätzchen.", "Ich sage, wo und wann man sich melden kann."],
  },
];

// ---------- Kapitel 3: Finn kommt aus Lumen zurück ----------

export const FINN_INTERVIEW = {
  sprecher: "Radio Muschelwelle: Ein Schmied in der Buchhandlung",
  teile: [
    { sprecher: "Moderatorin", stimme: RADIO, text: "Hallo, liebe Hörerinnen und Hörer von Radio Muschelwelle! Heute ist Finn bei uns, aus dem Dorf der Ankömmlinge. Er ist eigentlich Lehrling in einer Schmiede, aber er hat gerade ein Praktikum in einer Buchhandlung gemacht. Finn, wie bist du auf diese Idee gekommen?" },
    { sprecher: "Finn", stimme: FINN, text: "Ich lese schon immer sehr gern. Meine Tante Rosa hat eine Buchhandlung in Lumen. Ich habe ihr geschrieben und gefragt, ob ich zwei Wochen bei ihr arbeiten darf. Am Anfang hatte ich Angst, mit meinem Meister darüber zu sprechen. Aber als ich ihn dann gefragt habe, hat er sofort Ja gesagt." },
    { sprecher: "Moderatorin", stimme: RADIO, text: "Und was hast du in der Buchhandlung gemacht?" },
    { sprecher: "Finn", stimme: FINN, text: "Ich dachte, ich kann den ganzen Tag lesen. Haha, nein! Ich habe Kisten ausgepackt, Bücher sortiert und die Regale geputzt. Zum Lesen hatte ich nur in der Mittagspause Zeit." },
    { sprecher: "Moderatorin", stimme: RADIO, text: "Hattest du auch mit Kunden zu tun?" },
    { sprecher: "Finn", stimme: FINN, text: "In der ersten Woche noch nicht, da war ich nur im Lager. In der zweiten Woche durfte ich an die Kasse. Einmal hat eine Frau ein Buch für ihren Sohn gesucht. Ich habe ihr mein Lieblingsbuch gezeigt – und sie hat es gekauft!" },
    { sprecher: "Moderatorin", stimme: RADIO, text: "Toll! War auch etwas schwierig?" },
    { sprecher: "Finn", stimme: FINN, text: "Ja, die Kasse. Ich habe mich oft verrechnet. Am zweiten Abend hat ein Euro gefehlt. Aber meine Tante war nicht böse. Sie hat gesagt: Das passiert allen am Anfang." },
    { sprecher: "Moderatorin", stimme: RADIO, text: "Und wie geht es jetzt weiter?" },
    { sprecher: "Finn", stimme: FINN, text: "Das weiß ich noch nicht. Die Arbeit mit Büchern macht mir mehr Spaß als die Arbeit am Feuer. Aber ich möchte meinen Meister nicht allein lassen. Darüber muss ich noch nachdenken." },
    { sprecher: "Moderatorin", stimme: RADIO, text: "Vielen Dank, Finn, und viel Glück!" },
  ],
};

export const KAPITEL3_INTERVIEW = [
  {
    typ: "richtigfalsch", hoertext: FINN_INTERVIEW,
    frage: "Lies zuerst die Sätze 10–14. Hör dann das Interview. Richtig oder falsch?",
    aussagen: [
      ["10  Finns Meister wollte das Praktikum zuerst nicht erlauben.", false],
      ["11  In der Buchhandlung hatte Finn viel Zeit zum Lesen.", false],
      ["12  In der ersten Woche hat Finn noch keine Kunden bedient.", true],
      ["13  Finn hat einer Kundin geholfen, ein Buch auszuwählen.", true],
      ["14  Finn weiß schon, dass er Buchhändler wird.", false],
    ],
    erklaerung: "10: Finn hatte Angst, aber Borin hat sofort Ja gesagt. 11: Lesen nur in der Mittagspause. 12: In der ersten Woche war er im Lager. 13: Er hat sein Lieblingsbuch gezeigt, die Frau hat es gekauft. 14: „Das weiß ich noch nicht.“",
  },
];

export const FINN_BEITRAG = {
  titel: "Dorfblatt: Muss man den Beruf seines Meisters übernehmen?",
  text:
`Hallo zusammen!

Ich bin Finn, 15 Jahre alt, und mache eine Ausbildung in der Schmiede von Borin. Seine Tochter lebt weit weg in Vocantia, und Borin hofft, dass ich die Schmiede später einmal übernehme.

Aber ich habe gerade ein Praktikum in einer Buchhandlung gemacht. Dort habe ich gemerkt: Bücher sind meine große Leidenschaft.

Viele Leute im Dorf sagen: „Wer bei einem Meister lernt, muss später auch seinen Betrieb weiterführen. Das ist Tradition.“ Ich sehe das anders. Jeder Mensch sollte selbst entscheiden, welchen Beruf er lernt. Nur wer seine Arbeit liebt, macht sie auch gut.

Wie ist das bei euch? Übernehmen die Kinder den Betrieb der Familie? Und was denkt ihr: Muss man das?

Euer Finn`,
  quelle: "Finn im Dorfblatt",
};

export const KAPITEL3_BEITRAG = [
  {
    typ: "freitext", id: "dorffest_beitrag", lesetext: FINN_BEITRAG,
    frage: "Schreib eine Antwort für das Dorfblatt – so wie in der Prüfung:\n1. Gib mit eigenen Worten wieder, was Finn schreibt.\n2. Berichte: Wie ist das in deiner Familie oder in deinem Land? Arbeiten die Kinder im Betrieb der Eltern?\n3. Sag deine Meinung: Muss man den Betrieb der Familie oder des Meisters übernehmen? Begründe deine Meinung.",
    minWoerter: 80,
    stichpunkte: "Einleitung: Hallo Finn, … / Liebe Leserinnen und Leser, … · Ich habe deinen Beitrag im Dorfblatt gelesen.\nWiedergabe: Finn schreibt, dass … · Er meint, … · Viele Leute im Dorf denken, …\nErfahrungen: Bei uns … · In meiner Familie … · Mein Onkel hat … · Ich kenne jemanden, der …\nMeinung: Meiner Meinung nach … · Ich finde (nicht), dass … , weil … · Einerseits …, andererseits …\nSchluss: Ich hoffe, … · Viele Grüße, …",
    muster: [
      { such: "hallo|liebe|lieber", ok: "Du sprichst die Leser an.", fehlt: "Beginne mit einer Anrede (Hallo Finn, … / Liebe Leserinnen und Leser, …)." },
      { such: "finn (schreibt|meint|findet|sagt|erzählt|berichtet|denkt|glaubt)|in seinem (beitrag|text)|\\ber (schreibt|meint|findet)", ok: "Du gibst wieder, was Finn schreibt.", fehlt: "Gib wieder, was Finn schreibt: Finn schreibt, dass …" },
      { such: "bei uns|in meiner familie|in meinem land|meine eltern|mein vater|meine mutter|mein onkel|meine tante|ich kenne", ok: "Du berichtest von eigenen Erfahrungen.", fehlt: "Berichte von deinen Erfahrungen: Bei uns … / In meiner Familie …" },
      { such: "meiner meinung nach|ich finde|ich denke|ich glaube|ich bin der meinung|ich bin (dafür|dagegen)", ok: "Du sagst deine Meinung.", fehlt: "Sag deine Meinung: Meiner Meinung nach … / Ich finde, …" },
      { such: "\\b(weil|denn|deshalb|darum|deswegen)\\b", ok: "Du begründest.", fehlt: "Begründe deine Meinung mit weil, denn oder deshalb." },
      { such: "grüße|grüßen|bis bald|tschüss", ok: "Dein Beitrag hat einen Gruß am Ende.", fehlt: "Schreib am Ende einen Gruß (Viele Grüße …)." },
    ],
    checkliste: [
      "Ich habe eine Anrede und sage, worauf ich antworte.",
      "Ich gebe Finns Beitrag mit eigenen Worten wieder.",
      "Ich berichte ausführlich von Erfahrungen (Familie, Land, Bekannte).",
      "Ich sage meine Meinung und begründe sie.",
    ],
  },
];

// ---------- Kapitel 4: Lina kommt nach Hause ----------

export const LINA_FRAGE = "Lina hat für die Berufsschule einen Bericht über ihr erstes Lehrjahr geschrieben. Ihr Vater hat viele Fragen. "
  + "Lies die Fragen 6–9 und die Abschnitte A–G. In welchem Abschnitt findet Borin die Antwort? Drei Abschnitte bleiben übrig.";

export const KAPITEL4_BERICHT = [
  {
    typ: "zuordnen",
    frage: LINA_FRAGE,
    beispiel: ["0  Wann fängt Lina morgens an?",
      "Wir fangen um sieben Uhr an und hören um vier Uhr auf. Am Samstag ist die Schmiede zu – außer wenn ein Pferd ein neues Hufeisen braucht."],
    paare: [
      ["6  Wo schläft Lina in Vocantia?",
        "Ich wohne nicht bei Torvald, sondern in einem kleinen Raum über der Bäckerei. Er ist eng, aber am Morgen riecht es wunderbar nach frischem Brot."],
      ["7  Versteht sich Lina gut mit den anderen in der Schmiede?",
        "Wir sind zu dritt: Torvald, ein Geselle und ich. Der Geselle hat am Anfang nicht geglaubt, dass ein Mädchen Schmiedin werden kann. Heute sind wir gute Freunde."],
      ["8  Ist die Arbeit für Lina nicht gefährlich?",
        "Ohne Lederschürze, Brille und Handschuhe darf niemand an die Esse. Torvald kontrolliert das jeden Morgen ganz genau."],
      ["9  Was möchte Lina nach der Ausbildung machen?",
        "Wenn ich mit der Lehre fertig bin, möchte ich nach Hause zurück. Mein Traum ist, eines Tages die Schmiede meines Vaters zu führen."],
    ],
    ablenker: [
      "Im ersten Lehrjahr bekomme ich 300 Euro im Monat. Davon bezahle ich die Miete für mein Zimmer. Für Ausflüge bleibt nicht viel übrig.",
      "Einmal im Monat sind wir eine Woche in der Berufsschule im Tal. Dort lernen wir Metallkunde und Rechnen. Am liebsten zeichne ich Pläne.",
      "Mein erstes eigenes Stück war ein Kerzenhalter. Er war ein bisschen krumm, aber Torvald hat ihn trotzdem ins Fenster gestellt.",
    ],
    erklaerung: "6: „in einem kleinen Raum über der Bäckerei“ (Achtung: „Zimmer“ steht auch im Abschnitt über das Geld – Lockwort!). 7: Geselle und Lina sind heute gute Freunde. 8: Schutzkleidung, Torvald kontrolliert. 9: zurück nach Hause, die Schmiede führen.",
  },
];

export const KAPITEL4_GESPRAECH = [
  {
    typ: "auswahl",
    frage: "Lina möchte ihrem Vater ihren Wunsch sagen. Welcher Satz ist höflich und klar?",
    optionen: ["Papa, ich würde später gern die Schmiede übernehmen.", "Gib mir die Schmiede, sofort!", "Vielleicht … Schmiede … ich weiß nicht … egal."],
    richtig: 0,
    erklaerung: "Einen Wunsch höflich sagen: Ich würde gern … · Ich möchte gern … · Ich hätte gern …",
  },
  {
    typ: "luecke",
    frage: "Lina übt, was sie sagen will. Wähle die passenden Wörter.",
    text: "Papa, ich {möchte} dir etwas sagen. Ich habe lange darüber {nachgedacht}. {Wenn} ich mit der Lehre fertig bin, komme ich zurück.",
    auswahl: true,
    ablenker: ["möchten", "nachdenken", "Ob"],
  },
  {
    typ: "ordnen",
    frage: "Lina erklärt, warum sie nie geschrieben hat. Bau den Satz.",
    teile: ["Ich", "habe", "nicht", "geschrieben,", "weil", "ich", "im Eis", "war."],
    loesungen: ["Ich habe nicht geschrieben, weil ich im Eis war."],
    erklaerung: "Im Nebensatz mit „weil“ steht das Verb am Ende: …, weil ich im Eis war.",
  },
  {
    typ: "auswahl",
    frage: "Borin sagt: „Aber ich habe Finn die Schmiede versprochen!“ Was kann Lina gut antworten?",
    optionen: [
      "Das verstehe ich. Lass uns zusammen mit Finn sprechen.",
      "Finn ist mir egal.",
      "Dann gehe ich eben für immer nach Vocantia!",
    ],
    richtig: 0,
    erklaerung: "Auf einen Einwand reagieren: Das verstehe ich, aber … · Lass uns zusammen eine Lösung finden.",
  },
];

// ---------- Kapitel 5: Finns Brief an Lina ----------

export const KAPITEL5_BRIEF = [
  {
    typ: "ordnen",
    frage: "Finns Brief an Lina ist ganz durcheinander. Bring die Teile in die richtige Reihenfolge.",
    teile: ["Liebe Lina,", "ich muss dir etwas sagen.", "Seit du wieder im Dorf bist, bin ich sehr glücklich.", "Möchtest du auf dem Dorffest mit mir tanzen?", "Ich freue mich auf deine Antwort!", "Dein Finn"],
    erklaerung: "Ein Brief hat eine Ordnung: Anrede → Einleitung → was man sagen will → Frage/Bitte → Schluss → Gruß und Name.",
  },
  {
    typ: "luecke",
    frage: "Finn schreibt noch einen zweiten Teil. Wähle die richtigen Wörter.",
    text: "Am Samstag {findet} das Dorffest statt. Ich {würde} sehr gern mit dir tanzen. Ich tanze nicht gut, aber ich {übe} jeden Abend mit Mimi. Bitte {antworte} mir bald!",
    auswahl: true,
    ablenker: ["stattfindet", "wurde", "üben", "antwortest"],
    erklaerung: "„stattfinden“ ist trennbar: Das Fest findet … statt. · „würde“ (mit Umlaut) für einen Wunsch. · Bitte antworte! (Imperativ)",
  },
  {
    typ: "auswahl",
    frage: "Finn fragt dich: „Wie soll ich den Brief beenden?“ Was passt zu einem Brief an eine Freundin?",
    optionen: ["Liebe Grüße, dein Finn", "Mit freundlichen Grüßen, Ihr Finn", "Hochachtungsvoll, Finn, Lehrling"],
    richtig: 0,
    erklaerung: "An Freunde schreibt man „du“: Liebe Grüße, dein … · „Mit freundlichen Grüßen“ und „Ihr“ passen zu einem offiziellen Brief.",
  },
];

const M = { a: { tonhoehe: 1.15, tempo: 0.86 }, b: { tonhoehe: 0.8, tempo: 0.88 }, c: { tonhoehe: 1.05, tempo: 0.85 }, d: { tonhoehe: 0.75, tempo: 0.82 }, e: { tonhoehe: 0.95, tempo: 0.92 } };

export const TRATSCH = {
  sprecher: "Am Brunnen: Passen Finn und Lina zusammen?",
  pruefung: true, maxHoeren: 2,
  teile: [
    { sprecher: "Nummer 0 (Ole)", stimme: M.e, text: "Nummer 0. Finn und Lina? Die kennen sich doch, seit sie Kinder waren! Schon damals haben sie jeden Tag zusammen am Fluss gespielt." },
    { sprecher: "Nummer 21 (Wilma)", stimme: M.a, text: "Nummer 21. Ich finde, die beiden passen wunderbar zusammen. Lina ist mutig und laut, Finn ist ruhig und denkt viel nach. So können sie einander helfen." },
    { sprecher: "Nummer 22 (Bruno)", stimme: M.b, text: "Nummer 22. Ach, junge Liebe! Dazu sage ich gar nichts. Das ist ihre Sache, nicht unsere. Die Leute im Dorf sollten lieber über das Wetter reden." },
    { sprecher: "Nummer 23 (Tante Hilde)", stimme: M.c, text: "Nummer 23. Na ja, ich weiß nicht. Lina geht nach dem Fest wieder nach Vocantia, noch zwei Jahre lang. Und Finn bleibt hier. Eine Liebe über so viele Berge – das ist nicht leicht." },
    { sprecher: "Nummer 24 (Aldric)", stimme: M.d, text: "Nummer 24. Als ich jung war, habe ich meiner Frau Marta auch einen Brief geschrieben. Ich habe drei Tage dafür gebraucht! Ein Brief zeigt, dass man es ernst meint. Das gefällt mir." },
  ],
};

export const KAPITEL5_TRATSCH = [
  {
    typ: "zuordnen", hoertext: TRATSCH,
    frage: "Am Brunnen reden die Leute über Finn und Lina. Lies zuerst die Aussagen. Hör dann die Meinungen 21–24. Welche Aussage passt? Vier Aussagen bleiben übrig. (In der Prüfung hörst du die Meinungen nur einmal. Hier darfst du zweimal hören.)",
    beispiel: ["0 – Ole", "Die beiden kennen sich schon lange."],
    paare: [
      ["21 – Wilma", "Die beiden sind verschieden, und das ist gut."],
      ["22 – Bruno", "Das Dorf sollte sich nicht einmischen."],
      ["23 – Tante Hilde", "Die große Entfernung ist ein Problem."],
      ["24 – Aldric", "Einen Brief zu schreiben ist ein gutes Zeichen."],
    ],
    ablenker: [
      "Finn sollte lieber mit Lina sprechen als schreiben.",
      "Lina sollte für immer im Dorf bleiben.",
      "Die beiden sind noch zu jung für die Liebe.",
      "Finn und Lina sollten zusammen nach Vocantia gehen.",
    ],
    erklaerung: "21: mutig und laut ↔ ruhig = verschieden, sie helfen einander. 22: „Das ist ihre Sache, nicht unsere.“ 23: Vocantia ist weit weg, „über so viele Berge“. 24: „Ein Brief zeigt, dass man es ernst meint.“ Die übrigen Aussagen nehmen nur Wörter auf (Brief, Vocantia, junge Liebe).",
  },
];

export const KAPITEL5_EINLADUNG = [
  {
    typ: "freitext", id: "dorffest_einladung", lesetext: "aushang_fest",
    frage: "Lina sagt: „Lade auch deine Freunde zum Fest ein!“ Schreib eine Einladung an eine Freundin oder einen Freund. Die Informationen stehen auf dem Aushang am Schwarzen Brett.",
    minWoerter: 40,
    stichpunkte: "Liebe … / Lieber … · Am Samstag ist bei uns … · Es beginnt um … Uhr auf … · Wenn es regnet, … · Es gibt … · Ich würde mich freuen, wenn du … · Hast du Lust? Schreib mir bitte bis … · Liebe Grüße, …",
    muster: [
      { such: "liebe|lieber|hallo", ok: "Deine Einladung hat eine Anrede.", fehlt: "Beginne mit einer Anrede (Liebe … / Lieber …)." },
      { such: "samstag|\\buhr\\b", ok: "Du sagst, wann das Fest ist.", fehlt: "Sag, wann das Fest ist (Tag und Uhrzeit)." },
      { such: "marktplatz|brunnen|dorfplatz|platz|rathaus|im dorf|bei uns", ok: "Du sagst, wo das Fest ist.", fehlt: "Sag, wo das Fest ist." },
      { such: "lust|kommst du|möchtest du|würde mich freuen|freue mich|komm", ok: "Du lädst wirklich ein.", fehlt: "Lade ein: Hast du Lust? / Ich würde mich freuen, wenn du kommst." },
      { such: "grüße|bis bald|bis samstag|tschüss", ok: "Deine Einladung hat einen Gruß.", fehlt: "Schreib am Ende einen Gruß und deinen Namen." },
    ],
    checkliste: ["Ich sage, wann und wo das Fest ist.", "Ich sage, was es dort gibt.", "Ich bitte um eine Antwort."],
  },
];

// ---------- Kapitel 6: Das Dorffest (Hören Teil 1: kurze Szenen) ----------

const szene = (nr, ort, teile) => ({ sprecher: `Szene ${nr}: ${ort}`, teile: teile.map(([sprecher, stimme, text]) => ({ sprecher, stimme, text })) });

export const KAPITEL6_SZENEN = [
  {
    typ: "auswahl",
    hoertext: szene(1, "an Wilmas Kuchenstand", [
      ["Kunde", OLE, "Guten Tag! Zwei Stück Apfelkuchen, bitte."],
      ["Wilma", WILMA, "Oh, der Apfelkuchen ist leider schon weg. Ich habe nur noch Käsekuchen."],
      ["Kunde", OLE, "Hm, Käsekuchen … nein, dann nehme ich lieber zwei Becher Apfelsaft."],
    ]),
    frage: "1  Was kauft der Kunde?",
    optionen: ["Apfelkuchen", "Käsekuchen", "Apfelsaft"],
    richtig: 2, mischen: false,
    erklaerung: "Die Lösung kommt am Ende: „dann nehme ich lieber zwei Becher Apfelsaft.“",
  },
  {
    typ: "auswahl",
    hoertext: szene(2, "vor der Schmiede", [
      ["Lina", LINA, "Papa, soll ich die Bänke in den Garten tragen?"],
      ["Borin", BORIN, "Nein, die Bänke bleiben hier auf dem Platz. Bring bitte die Lampen zum Rathaus."],
    ]),
    frage: "2  Was soll Lina tun?",
    optionen: ["die Bänke in den Garten tragen", "die Lampen zum Rathaus bringen", "auf dem Platz warten"],
    richtig: 1, mischen: false,
    erklaerung: "Borin korrigiert: Die Bänke bleiben, Lina soll die Lampen zum Rathaus bringen.",
  },
  {
    typ: "auswahl",
    hoertext: szene(3, "bei den Musikern", [
      ["Aldric", ALDRIC, "Die Musik fängt um drei Uhr an, richtig?"],
      ["Geiger", GEIGER, "Eigentlich ja. Aber unsere Flötistin ist noch nicht da. Wir spielen erst um vier. Und um fünf gibt es ja das Essen."],
    ]),
    frage: "3  Wann beginnt die Musik?",
    optionen: ["um vier Uhr", "um drei Uhr", "um fünf Uhr"],
    richtig: 0, mischen: false,
    erklaerung: "„Eigentlich“ um drei, aber sie spielen „erst um vier“. Um fünf gibt es Essen.",
  },
  {
    typ: "auswahl",
    hoertext: szene(4, "am Honigtisch", [
      ["Bruno", BRUNO, "Finn, hast du die Honiggläser schon auf den Tisch gestellt?"],
      ["Finn", FINN, "Die Gläser ja. Aber die Schilder mit den Preisen habe ich noch nicht geschrieben. Das mache ich gleich."],
    ]),
    frage: "4  Finn hat noch nicht …",
    optionen: ["die Gläser auf den Tisch gestellt.", "die Preisschilder geschrieben.", "den Tisch geputzt."],
    richtig: 1, mischen: false,
    erklaerung: "Achtung, Verneinung in der Aufgabe! Die Gläser stehen schon da, die Preisschilder fehlen noch.",
  },
  {
    typ: "auswahl",
    hoertext: szene(5, "auf dem Festplatz", [
      ["Kind", KIND, "Ich finde meine Mama nicht mehr!"],
      ["Tante Hilde", HILDE, "Keine Angst, mein Kleiner. Wir gehen nicht nach Hause, wir gehen zusammen zum Brunnen. Dort ist der Treffpunkt. Aldric ruft deine Mama gleich aus."],
    ]),
    frage: "5  Was machen Tante Hilde und das Kind?",
    optionen: ["Sie gehen nach Hause.", "Sie rufen die Mama an.", "Sie gehen zum Brunnen."],
    richtig: 2, mischen: false,
    erklaerung: "„Wir gehen zusammen zum Brunnen. Dort ist der Treffpunkt.“",
  },
];
