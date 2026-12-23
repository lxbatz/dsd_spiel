// Scriptoria – das Reich der Tausend Bücher (Reich des Lesens, nur 3D)
// Ein verwunschener Wald voller Bücherregale. Der Schwarze Nebel hat die große Bibliothek verschlungen
// und versperrt die Pfade. Jede gelöste Lese-Quest drängt ihn ein Stück zurück.
// Quest 1: Die verlorenen Wörter (Lesen Teil 1) bei Bote Fennick am Briefbaum.
// Quest 2: Der Lesekreis (Lesen Teil 2) bei Mara.
// Quest 3: Der Nachtpfad (Lesen Teil 3) bei Laternenwärterin Vesna: zwei Aushänge, dann die Laternenprobe.
// Quest 4: Das Lehrlingshaus (Lesen Teil 4) bei Ausbilder Corvin und Lehrling Ilka: zwei Informationstexte.
// Quest 5: Die Wegweiser (Lesen Teil 5) an der Kreuzung im Norden: Wegweiser und Kurstafel.
// Endkampf: der Bibliothekar der Schatten (ein Werwolf) vor dem Tor zur unterirdischen Bibliothek.
// Nach dem Sieg verwandelt er sich in Meister Ambros zurück; das Tor öffnet sich, Scriptoria ist gerettet.

import { dialog, frage } from "../ui/fenster.js";
import { aufgabenFolge } from "../ui/aufgaben.js";
import { questStarten } from "./quest.js";
import { kampf } from "../ui/kampf.js";
import { belohnung } from "../ui/belohnung.js";
import { bild } from "../ui/bilder.js";
import { zustand, istErledigt, erledigen } from "../zustand.js";
import { BRIEFE, LESEKREIS } from "../inhalte/scriptoria_q1_q2.js";
import { AUSHAENGE, LATERNENPROBE } from "../inhalte/scriptoria_q3.js";
import { BRETT, PRAKTIKUM } from "../inhalte/scriptoria_q4.js";
import { WEGWEISER, KURSE, BIBLIOTHEKAR } from "../inhalte/scriptoria_q5.js";
import { RASTER, PFADE } from "./scriptoria_layout.js";

const LIRIEN = "Lirien, Hüterin der Bücher";
const FENNICK = "Bote Fennick";
const MARA = "Mara vom Lesekreis";
const VESNA = "Laternenwärterin Vesna";
const CORVIN = "Ausbilder Corvin";
const ILKA = "Lehrling Ilka";
const AMBROS = "Meister Ambros";
const SCHILDER = [
  { id: "scriptoria_q5_w1", name: "Großer Wegweiser", aufgaben: WEGWEISER, untertitel: "Überschriften zuordnen · Wohin führt welcher Weg?" },
  { id: "scriptoria_q5_w2", name: "Tafel der Kurse", aufgaben: KURSE, untertitel: "Überschriften zuordnen · Kurse für Lehrlinge" },
];
const schilderFertig = (z = zustand) => SCHILDER.every((s) => z.erledigt[s.id]);
const aushaengeGelesen = (z = zustand) => AUSHAENGE.every((a) => z.erledigt[a.id]);

/** Welche Quest den Nebel auf einem Pfad vertreibt (Index wie in PFADE[].nebel) */
const NEBEL_WEICHT = ["scriptoria_q1", "scriptoria_q2", "scriptoria_q3", "scriptoria_q4", "scriptoria_q5"];

async function lirien() {
  const B = bild("npc_lirien");
  const name = zustand.held?.name ?? "Wanderer";
  if (!istErledigt("scriptoria_intro")) {
    await dialog(LIRIEN, [
      `Psst … leise, ${name}. Willkommen in Scriptoria, dem Reich der Tausend Bücher. Ich bin Lirien, die Hüterin der Bücher.`,
      "Früher stand hier die größte Bibliothek von Eldoria. Die Bäume waren unsere Regale, und das Licht der Pilze war unsere Lampe. Jeder konnte hier lesen und lernen.",
      "Dann kam der Schwarze Nebel. Er frisst Wörter und versteckt das Wissen. Die große Bibliothek liegt jetzt tief unter der Erde – und ein Schatten bewacht ihren Eingang.",
      "Der Nebel hat Angst vor Menschen, die genau lesen. Jedes Mal, wenn du einen Text wirklich verstehst, weicht er ein Stück zurück.",
      "Beginne im Westen beim Briefbaum. Bote Fennick hat ein Problem mit seinen Briefen. Bleib auf den Wegen: Durch das Dickicht kommt niemand hindurch.",
      "Ein Tipp für das ganze Reich: Lies zuerst die Aufgabe, dann den Text. Und achte auf Wörter wie „nur“, „alle“, „nicht“ und „noch“!",
    ], B);
    erledigen("scriptoria_intro");
    return;
  }
  if (istErledigt("scriptoria_finale")) {
    await dialog(LIRIEN, [
      `${name}, sieh dich um! Der Schwarze Nebel ist fort, und über Scriptoria scheint wieder die Sonne. Unten in der Tiefe brennen die Lampen der großen Bibliothek.`,
      "Und Ambros … unser alter Freund ist zurück. Du hast nicht nur Bücher gerettet, sondern auch einen Menschen. Danke!",
    ], B);
    return;
  }
  if (istErledigt("scriptoria_q5")) {
    await dialog(LIRIEN, [
      "Alle fünf Seiten leuchten! Der Nebel vor dem Tor ist verschwunden.",
      "Jetzt musst du hinab zur unterirdischen Bibliothek. Vor dem Tor wartet der Bibliothekar der Schatten. Vor langer Zeit war er unser Bibliothekar Ambros – bis er Morgraths Buch des Vergessens gelesen hat.",
      "Mit Gewalt besiegst du ihn nicht. Zeig ihm, dass du genau lesen kannst. Vielleicht erinnert er sich dann, wer er einmal war.",
    ], B);
    return;
  }
  if (istErledigt("scriptoria_q4")) {
    await dialog(LIRIEN, [
      "Vier Seiten leuchten! Der Nebel auf dem Pfad nach Norden ist verschwunden.",
      "Dort stehen die alten Wegweiser an der Kreuzung. Der Nebel hat die Schilder heruntergerissen, und niemand weiß mehr, wohin die Wege führen. Bring sie wieder in Ordnung!",
    ], B);
    return;
  }
  if (istErledigt("scriptoria_q3")) {
    await dialog(LIRIEN, [
      "Drei Seiten leuchten! Der Nachtpfad ist wieder sicher, und der Nebel vor dem Lehrlingshaus im Nordosten ist fort.",
      "Morgen kommen neue Lehrlinge, aber Ausbilder Corvin hat ein Problem: Der Nebel hat seine Informationen durcheinandergebracht. Geh zu ihm ins Lehrlingshaus.",
    ], B);
    return;
  }
  if (istErledigt("scriptoria_q2")) {
    await dialog(LIRIEN, [
      "Spürst du es? Der Nebel im Osten ist verschwunden. Zwei Seiten des Großen Buches leuchten wieder.",
      "Geh nach Osten zum Nachtpfad. Laternenwärterin Vesna passt dort auf die Besucher auf – aber seit der Nebel die Aushänge verwischt hat, liest niemand mehr die Regeln.",
    ], B);
    return;
  }
  if (istErledigt("scriptoria_q1")) {
    await dialog(LIRIEN, "Der Nebel im Nordwesten weicht! Dort sitzt Mara mit ihrem Lesekreis. Sie braucht jemanden, der genau liest.", B);
    return;
  }
  await dialog(LIRIEN, "Geh nach Westen zum Briefbaum. Bote Fennick wartet dort auf dich.", B);
}

// ---------- Quest 1: Die verlorenen Wörter ----------

async function fennick() {
  const B = bild("npc_fennick");
  if (!istErledigt("scriptoria_intro")) {
    await dialog(FENNICK, "Briefe, Briefe, überall Briefe … Sprich zuerst mit Lirien am Großen Lesebaum.", B);
    return;
  }
  if (!istErledigt("scriptoria_q1_start")) {
    await dialog(FENNICK, [
      "Oh, endlich jemand! Ich bin Fennick, der Bote von Scriptoria. Ich bringe die Briefe zwischen den Bäumen hin und her.",
      "Aber heute Nacht ist der Schwarze Nebel über meinen Briefbaum gezogen. Er hat Wörter aus den Briefen gestohlen! Jetzt sind überall Lücken.",
      "Die Wörter liegen noch unter dem Baum – aber auch ein paar falsche, die nicht hineinpassen. Hilfst du mir, die Briefe zu reparieren?",
      "Lies jeden Brief zuerst ganz. Achte dann auf die Wörter vor und nach der Lücke. Und am Ende brauche ich für jeden Brief eine passende Betreffzeile.",
    ], B);
    erledigen("scriptoria_q1_start");
    return;
  }
  if (istErledigt("scriptoria_q1")) {
    await dialog(FENNICK, "Alle Briefe sind wieder ganz und unterwegs! Und schau: Der Nebel im Nordwesten zieht sich zurück.", B);
    return;
  }
  await dialog(FENNICK, "Die Briefe hängen am Briefbaum, gleich hier neben mir.", B);
}

async function briefbaum(welt) {
  if (!istErledigt("scriptoria_q1_start")) {
    await dialog("Briefbaum", "An den Ästen hängen Briefe in kleinen Umschlägen. Manche flattern im Wind. Sprich zuerst mit Bote Fennick.");
    return;
  }
  if (istErledigt("scriptoria_q1")) {
    const nochmal = await frage("Briefbaum", "Die Briefe sind repariert. Möchtest du noch einmal üben?", ["Ja, noch einmal", "Nein"]);
    if (nochmal === 0) await aufgabenFolge({ id: "scriptoria_q1", titel: "Die verlorenen Wörter", untertitel: "Briefe ergänzen · Lesen Teil 1", aufgaben: BRIEFE });
    return;
  }
  const geschafft = await questStarten({
    sprecher: "Briefbaum",
    frageText: "Drei Briefe hängen am Baum. In jedem fehlen vier Wörter. Unter dem Baum liegen die Wörter – und ein paar falsche. Möchtest du die Briefe reparieren?",
    ja: "Ja, Briefe reparieren",
    spaeter: "Die Briefe flattern weiter im Wind.",
    folge: { id: "scriptoria_q1", titel: "Die verlorenen Wörter", untertitel: "Briefe ergänzen und Betreff wählen · wie DSD Lesen Teil 1", aufgaben: BRIEFE },
  });
  if (!geschafft) return;
  erledigen("scriptoria_q1");
  welt.aktualisieren();
  await dialog(FENNICK, [
    "Wunderbar! Jedes Wort sitzt an seinem Platz.",
    "Sieh nur – eine Seite leuchtet zwischen den Briefen auf! Und der Nebel im Nordwesten weicht zurück.",
  ], bild("npc_fennick"));
  await belohnung({ xp: 150, grund: "Quest abgeschlossen: Die verlorenen Wörter", gegenstaende: ["seite_briefe"], fanfare: true });
}

// ---------- Quest 2: Der Lesekreis ----------

async function mara(welt) {
  const B = bild("npc_mara");
  if (!istErledigt("scriptoria_q2_start")) {
    await dialog(MARA, [
      "Willkommen im Lesekreis! Ich bin Mara. Hier lesen wir jeden Donnerstag zusammen – na ja, wir haben es getan, bevor der Nebel kam.",
      "Letzte Woche hatten wir den Tag „Berufe rund ums Buch“. Die Besucher haben ins Gästebuch geschrieben, was sie erlebt haben.",
      "Aber der Nebel hat die Seiten durcheinandergewirbelt! Ich weiß nicht mehr, welcher Bericht zu welchem Erlebnis gehört.",
      "Ein Tipp: Die Situationen sind mit anderen Worten beschrieben als die Berichte. Und Vorsicht – manche Berichte passen fast, aber nicht ganz!",
    ], B);
    erledigen("scriptoria_q2_start");
  }
  if (istErledigt("scriptoria_q2")) {
    const nochmal = await frage(MARA, "Das Gästebuch ist wieder in Ordnung. Möchtest du noch einmal üben?", ["Ja, noch einmal", "Nein"], B);
    if (nochmal === 0) await aufgabenFolge({ id: "scriptoria_q2", titel: "Der Lesekreis", untertitel: "Berichte zuordnen · Lesen Teil 2", aufgaben: LESEKREIS });
    return;
  }
  const geschafft = await questStarten({
    sprecher: MARA, bild: B,
    frageText: "Hier ist das Gästebuch. Ordnest du die Berichte den Situationen zu?",
    ja: "Ja, ich lese genau",
    spaeter: "Kein Problem, das Gästebuch läuft nicht weg.",
    folge: { id: "scriptoria_q2", titel: "Der Lesekreis", untertitel: "Berichte zuordnen · wie DSD Lesen Teil 2", aufgaben: LESEKREIS },
  });
  if (!geschafft) return;
  erledigen("scriptoria_q2");
  welt.aktualisieren();
  await dialog(MARA, [
    "Genau so war es! Du liest wie eine echte Bibliothekarin – oder ein echter Bibliothekar.",
    "Hörst du das Rascheln? Eine leuchtende Seite fliegt aus dem Gästebuch. Und im Osten wird der Nebel dünner.",
  ], B);
  await belohnung({ xp: 150, grund: "Quest abgeschlossen: Der Lesekreis", gegenstaende: ["seite_berichte"], fanfare: true });
}

// ---------- Quest 3: Der Nachtpfad ----------

async function vesna(welt) {
  const B = bild("npc_vesna");
  if (!istErledigt("scriptoria_q2")) {
    await dialog(VESNA, "Psst. Hier beginnt der Nachtpfad. Ohne Laterne geht hier niemand weiter.", B);
    return;
  }
  if (!istErledigt("scriptoria_q3_start")) {
    await dialog(VESNA, [
      "Ah, ein Licht im Nebel! Ich bin Vesna, die Laternenwärterin. Ich passe auf, dass niemand auf dem Nachtpfad verloren geht.",
      "Gestern haben sich wieder drei Besucher verlaufen, und ein Lehrling hat im Archiv Tee über ein altes Buch geschüttet. Warum? Niemand liest die Aushänge genau!",
      "Hier am Pfad hängen die Regeln für Besucher, und dort hinten die Tafel mit den Hinweisen für die Lehrlinge im Archiv. Lies beide und sag mir, was stimmt und was nicht.",
      "Aber Vorsicht: Die Sätze stehen nie genau so im Text. Achte auf kleine Wörter wie „unter“, „nur“, „auch“ und „nicht“ – sie ändern alles!",
    ], B);
    erledigen("scriptoria_q3_start");
    return;
  }
  if (istErledigt("scriptoria_q3")) {
    await dialog(VESNA, "Der Pfad ist sicher, und meine Laternen leuchten. Danke – du liest so genau wie eine Eule sieht!", B);
    return;
  }
  if (!aushaengeGelesen()) {
    const offen = AUSHAENGE.filter((a) => !istErledigt(a.id)).map((a) => a.name);
    await dialog(VESNA, `Lies zuerst noch: ${offen.join(" und ")}.`, B);
    return;
  }
  const geschafft = await questStarten({
    sprecher: VESNA, bild: B,
    frageText: "Du hast beide Aushänge gelesen. Jetzt die Laternenprobe: Ich prüfe, ob du die kleinen Wörter wirklich verstanden hast. Bereit?",
    ja: "Ja, Laternenprobe!",
    spaeter: "Gut. Die Laterne wartet auf dich.",
    folge: { id: "scriptoria_q3_probe", titel: "Der Nachtpfad", untertitel: "Die Laternenprobe · Signalwörter genau lesen", aufgaben: LATERNENPROBE },
  });
  if (!geschafft) return;
  erledigen("scriptoria_q3_probe");
  erledigen("scriptoria_q3");
  welt.aktualisieren();
  await dialog(VESNA, [
    "Bestanden! Hier, nimm diese Laterne – sie leuchtet nur für Menschen, die genau lesen.",
    "Schau: Zwischen den Regeln leuchtet eine Seite auf. Und der Nebel vor dem Lehrlingshaus im Nordosten zieht sich zurück!",
  ], B);
  await belohnung({ xp: 150, grund: "Quest abgeschlossen: Der Nachtpfad", gegenstaende: ["seite_regeln"], fanfare: true });
}

function aushangAktion(a) {
  return async () => {
    if (!istErledigt("scriptoria_q3_start")) {
      await dialog(a.name, "Die Schrift ist vom Nebel verwischt. Vielleicht kann dir die Laternenwärterin helfen.");
      return;
    }
    if (istErledigt(a.id)) {
      const nochmal = await frage(a.name, "Diesen Aushang hast du schon genau gelesen. Möchtest du noch einmal üben?", ["Ja, noch einmal", "Nein"]);
      if (nochmal === 0) await aufgabenFolge({ id: a.id, titel: a.name, untertitel: "Regeln lesen · Richtig oder falsch?", aufgaben: a.aufgaben });
      return;
    }
    const geschafft = await questStarten({
      sprecher: a.name,
      frageText: "Vesnas Laterne macht die verwischte Schrift wieder lesbar. Möchtest du den Aushang jetzt genau lesen?",
      ja: "Ja, genau lesen",
      spaeter: "Der Aushang wartet.",
      folge: { id: a.id, titel: a.name, untertitel: "Regeln lesen · Richtig oder falsch? · wie DSD Lesen Teil 3", aufgaben: a.aufgaben },
    });
    if (!geschafft) return;
    erledigen(a.id);
    await belohnung({ xp: 25, grund: `${a.name}: genau gelesen!`, fanfare: true });
  };
}

// ---------- Quest 4: Das Lehrlingshaus ----------

async function corvin(welt) {
  const B = bild("npc_corvin");
  if (!istErledigt("scriptoria_q3")) {
    await dialog(CORVIN, "Ich bin Corvin, der Ausbilder. Wie bist du denn durch den Nebel gekommen?", B);
    return;
  }
  if (!istErledigt("scriptoria_q4_start")) {
    await dialog(CORVIN, [
      "Willkommen im Lehrlingshaus! Ich bin Corvin. Seit dreißig Jahren bilde ich hier die Lehrlinge der Bibliothek aus.",
      "Morgen kommen die Neuen. Für sie habe ich die wichtigsten Informationen ans Schwarze Brett gehängt. Aber der Nebel flüstert ihnen falsche Dinge ins Ohr: „Ihr müsst drei Jahre hier wohnen!“, „Ihr dürft nicht kochen!“ …",
      "Lies meinen Text genau und finde heraus, was wirklich stimmt. Und dann hilf bitte Ilka – sie fängt nächste Woche ein Praktikum in der Buchbinderei an und versteht ihre Unterlagen nicht.",
      "Ein Tipp: Lies zuerst die Aufgaben. Dann suchst du im Text die passende Stelle. Und Vorsicht bei Wörtern wie „alle“, „die meisten“, „erst“ und „nur“!",
    ], B);
    erledigen("scriptoria_q4_start");
    return;
  }
  if (istErledigt("scriptoria_q4")) {
    await dialog(CORVIN, "Die neuen Lehrlinge sind da – und keiner glaubt mehr dem Nebel. Wenn du willst, bekommst du bei uns jederzeit einen Ausbildungsplatz!", B);
    return;
  }
  if (!istErledigt("scriptoria_q4_t1") || !istErledigt("scriptoria_q4_t2")) {
    await dialog(CORVIN, !istErledigt("scriptoria_q4_t1") ? "Lies zuerst meinen Text am Schwarzen Brett, gleich neben der Tür." : "Hilf jetzt noch Ilka mit ihren Praktikumsunterlagen. Sie sitzt hinten bei den Regalen.", B);
    return;
  }
  erledigen("scriptoria_q4");
  welt.aktualisieren();
  await dialog(CORVIN, [
    "Ilka strahlt, und meine Lehrlinge wissen Bescheid. Du liest Informationstexte wie ein alter Bibliothekar – nur schneller!",
    "Hier – diese Seite ist aus dem Schwarzen Brett gefallen. Sie leuchtet! Und hörst du das? Der Nebel auf dem Weg nach Norden zieht sich zurück.",
  ], B);
  await belohnung({ xp: 150, grund: "Quest abgeschlossen: Das Lehrlingshaus", gegenstaende: ["seite_hinweise"], fanfare: true });
}

/** Station mit einem Informationstext (wiederholbar) */
function textStation({ id, name, sprecher, bildKey, vorher, einleitung, titel, aufgaben, danach }) {
  return async () => {
    const B = bildKey ? bild(bildKey) : undefined;
    if (!istErledigt("scriptoria_q4_start")) {
      await dialog(sprecher, vorher, B);
      return;
    }
    if (istErledigt(id)) {
      const nochmal = await frage(sprecher, `${danach}\n\nMöchtest du den Text noch einmal üben?`, ["Ja, noch einmal", "Nein"], B);
      if (nochmal === 0) await aufgabenFolge({ id, titel, untertitel: "Informationstext · Aufgaben 15–20", aufgaben });
      return;
    }
    const geschafft = await questStarten({
      sprecher, bild: B, frageText: einleitung, ja: "Ja, ich lese genau", spaeter: "Gut, dann später.",
      folge: { id, titel, untertitel: "Informationstext · Aufgaben 15–20 · wie DSD Lesen Teil 4", aufgaben },
    });
    if (!geschafft) return;
    erledigen(id);
    await dialog(sprecher, danach, B);
    await belohnung({ xp: 25, grund: `${name}: Text verstanden!`, fanfare: true });
  };
}

const brett = textStation({
  id: "scriptoria_q4_t1", name: "Schwarzes Brett", sprecher: "Schwarzes Brett",
  vorher: "Ein langer Text für neue Lehrlinge. Sprich zuerst mit Ausbilder Corvin.",
  einleitung: "„Willkommen im Lehrlingshaus“ – ein langer Text mit Informationen für neue Lehrlinge. Darunter sechs Fragen der Neuen. Möchtest du sie beantworten?",
  titel: "Willkommen im Lehrlingshaus",
  aufgaben: BRETT,
  danach: "Jetzt wissen die neuen Lehrlinge Bescheid: wo sie wohnen, wann sie essen und wer ihnen hilft.",
});

const ilka = textStation({
  id: "scriptoria_q4_t2", name: "Ilkas Praktikumsunterlagen", sprecher: ILKA, bildKey: "npc_ilka",
  vorher: "Hallo! Ich bin Ilka. Nächste Woche fange ich ein Praktikum an … Hast du schon mit Ausbilder Corvin gesprochen? Er steht direkt vor dem Lehrlingshaus, gleich neben dem Schwarzen Brett – nur ein paar Schritte von hier nach Norden.",
  einleitung: "Hallo! Ich bin Ilka. Nächste Woche fange ich mein Praktikum in der Buchbinderei an. Aber die Unterlagen sind so lang! Muss ich eine Schürze kaufen? Bekomme ich danach sofort eine Stelle? Hilfst du mir?",
  titel: "Ihr Praktikum in der Buchbinderei",
  aufgaben: PRAKTIKUM,
  danach: "Danke! Jetzt weiß ich alles: alte Kleidung anziehen, am Freitag früher Schluss – und am Ende darf ich mein eigenes Buch behalten!",
});

// ---------- Quest 5: Die Wegweiser ----------

function schildAktion(sch) {
  return async (welt) => {
    if (!istErledigt("scriptoria_q4")) {
      await dialog(sch.name, "Die Schilder liegen im Moos. Die Schrift ist kaum zu erkennen.");
      return;
    }
    if (istErledigt(sch.id)) {
      const nochmal = await frage(sch.name, "Die Schilder hängen wieder richtig. Möchtest du noch einmal üben?", ["Ja, noch einmal", "Nein"]);
      if (nochmal === 0) await aufgabenFolge({ id: sch.id, titel: sch.name, untertitel: sch.untertitel, aufgaben: sch.aufgaben });
      return;
    }
    const geschafft = await questStarten({
      sprecher: sch.name,
      frageText: sch.id === "scriptoria_q5_w1"
        ? "Der Nebel hat die Schilder vom Wegweiser gerissen. Unter jedem Pfeil steht noch ein kurzer Text. Welches Schild gehört wohin? Aber Vorsicht: Im Moos liegen auch Schilder von anderen Wegweisern!"
        : "Die Tafel mit den Kursen für Lehrlinge ist umgefallen. Die Überschriften liegen durcheinander – und es sind mehr Überschriften als Kurse. Hängst du sie richtig auf?",
      ja: "Ja, Schilder ordnen",
      spaeter: "Die Schilder bleiben im Moos liegen.",
      folge: { id: sch.id, titel: sch.name, untertitel: `${sch.untertitel} · wie DSD Lesen Teil 5`, aufgaben: sch.aufgaben },
    });
    if (!geschafft) return;
    erledigen(sch.id);
    await belohnung({ xp: 25, grund: `${sch.name}: alles richtig zugeordnet!`, fanfare: true });
    if (!schilderFertig()) return;
    erledigen("scriptoria_q5");
    welt.aktualisieren();
    await dialog("Die Wegweiser", [
      "Knarrend drehen sich die Wegweiser. Alle Pfeile zeigen jetzt nach Norden – zum Tor im Hügel.",
      "Aus dem Holz löst sich eine leuchtende Seite. Der letzte Nebel vor dem Tor zieht sich zurück … und aus der Tiefe hörst du ein lautes Knurren.",
    ]);
    await belohnung({ xp: 150, grund: "Quest abgeschlossen: Die Wegweiser", gegenstaende: ["seite_wege"], fanfare: true });
  };
}

// ---------- Endkampf: Der Bibliothekar der Schatten ----------

async function bibliothekar(welt) {
  if (istErledigt("scriptoria_boss")) {
    await dialog(AMBROS, [
      "Ach, meine Brille ist noch immer zerbrochen … aber ich sehe klarer als seit Jahren.",
      "Das Buch des Vergessens habe ich verbrannt. Wer liest, soll verstehen – nicht vergessen. Geh nur durch das Tor, die große Bibliothek gehört jetzt wieder allen.",
    ], bild("npc_ambros"));
    return;
  }
  const B = bild("boss_bibliothekar");
  const D = BIBLIOTHEKAR.name;
  if (!istErledigt("scriptoria_q5")) {
    await dialog(D, "„GRRR … Noch bist du nicht bereit. Hol zuerst alle fünf Seiten!“", B);
    return;
  }
  const bereit = await frage(D, "„Du willst zur großen Bibliothek? Dann lies! Jede Antwort muss sitzen. Bist du bereit?“", ["Ja, ich bin bereit!", "Noch nicht."], B);
  if (bereit !== 0) return;
  const sieg = await kampf({ ...BIBLIOTHEKAR, bild: B, quest: "scriptoria_boss" }, BIBLIOTHEKAR.fragen);
  if (!sieg) return;
  erledigen("scriptoria_boss");
  welt.aktualisieren();
  await belohnung({ xp: 200, grund: "Bosskampf gewonnen: Der Bibliothekar der Schatten" });
  await dialog(AMBROS, [
    "Wie lange war ich ein Schatten? … Das Buch des Vergessens hat mir eingeflüstert, dass niemand mehr richtig liest. Ich habe es geglaubt – und bin selbst zum Ungeheuer geworden.",
    "Aber du hast jeden Text verstanden, bis zum letzten kleinen Wort. Danke.",
    "Komm, das Tor öffnet sich!",
  ], bild("npc_ambros"));
  erledigen("scriptoria_finale");
  welt.aktualisieren();
  await dialog(LIRIEN, [
    "Das steinerne Tor schwingt auf. Warmes Licht fällt aus der Tiefe – Tausende Bücher, Regale bis zur Decke, Lampen, die wieder brennen.",
    "Die fünf leuchtenden Seiten fliegen aus deiner Tasche und setzen sich in das Große Buch von Scriptoria. Der Schwarze Nebel ist fort.",
    "Und dann geschieht etwas, das es in Scriptoria seit Jahren nicht gab: Die Sonne geht auf. Goldenes Licht fällt durch das Blätterdach, das Moos leuchtet grün, und die ersten Schmetterlinge tanzen über die Lichtungen.",
    `Lirien legt dir eine grüne Brosche in die Hand: „Für dich, ${zustand.held?.name ?? "Leserin oder Leser"}. Scriptoria ist gerettet!“`,
  ], bild("npc_lirien"));
  await belohnung({ xp: 250, grund: "Scriptoria ist gerettet!", gegenstaende: ["smaragd_abzeichen"], fanfare: true });
}

async function tor() {
  if (istErledigt("scriptoria_finale")) {
    await dialog("Die große Bibliothek", "Das Tor steht offen. Unten warten Tausende Bücher auf dich – und auf alle, die genau lesen wollen.");
    return;
  }
  await dialog("Tor", "Ein steinernes Tor im Hügel, überwachsen von Wurzeln. Davor hält jemand Wache …");
}

// ---------- Nebel, Platzhalter, Portal ----------

function nebelAktion(i) {
  return async () => {
    const vorher = ["Hilf zuerst Bote Fennick am Briefbaum.", "Hilf zuerst Mara im Lesekreis.", "Lies zuerst den Aushang am Nachtpfad.", "Hilf zuerst im Lehrlingshaus.", "Entschlüssle zuerst die Wegweiser."][i];
    await dialog("Schwarzer Nebel", `Dichter, schwarzer Nebel versperrt den Weg. Er flüstert unverständliche Wörter. ${vorher}`);
  };
}


async function heimweg(welt) {
  const antwort = await frage("Portal", "Das Portal schimmert grün zwischen den Wurzeln. Möchtest du ins Dorf der Ankömmlinge zurückkehren?", ["Ja, ins Dorf", "Nein, ich bleibe"]);
  if (antwort === 0) welt.reisen("dorf", "vonLythara");
}

export default {
  id: "scriptoria",
  name: "Scriptoria – Das Reich der Tausend Bücher",
  musik: "scriptoria",
  nur3d: true,
  nur3dZiel: ["dorf", "vonLythara"],
  raster: RASTER,
  spawns: {
    start: [22, 39],
    eingang: [22, 39],
    mitte: [22, 25],
    west: [7, 27],
    nordwest: [7, 9],
    ost: [36, 26],
    nordost: [36, 12],
    nord: [22, 11],
    tiefe: [22, 5],
  },
  objekte: [
    { id: "portal_scriptoria", art: "portal", name: "Portal ins Dorf", x: 21, y: 42, breite: 2, aktion: heimweg, hinweis: "Portal benutzen", aktiv: () => true },
    { id: "lirien", art: "npc", name: LIRIEN, bild: "npc_lirien", x: 22, y: 24, aktion: lirien,
      marker: (z) => !z.erledigt.scriptoria_intro },
    { id: "fennick", art: "npc", name: FENNICK, bild: "npc_fennick", x: 8, y: 26, aktion: fennick,
      marker: (z) => Boolean(z.erledigt.scriptoria_intro) && !z.erledigt.scriptoria_q1_start },
    { id: "briefbaum", art: "objekt", name: "Briefbaum", bild: "briefbaum", x: 6, y: 27, aktion: briefbaum, hinweis: "Die Briefe ansehen",
      leuchtet: (z) => Boolean(z.erledigt.scriptoria_q1),
      marker: (z) => Boolean(z.erledigt.scriptoria_q1_start) && !z.erledigt.scriptoria_q1 },
    { id: "mara", art: "npc", name: MARA, bild: "npc_mara", x: 9, y: 13, aktion: mara,
      marker: (z) => Boolean(z.erledigt.scriptoria_q1) && !z.erledigt.scriptoria_q2 },
    { id: "lesekreis", art: "objekt", name: "Gästebuch des Lesekreises", bild: "lesepult", x: 6, y: 13, aktion: mara, hinweis: "Das Gästebuch lesen" },
    { id: "vesna", art: "npc", name: VESNA, bild: "npc_vesna", x: 35, y: 25, aktion: vesna,
      marker: (z) => Boolean(z.erledigt.scriptoria_q2) && (!z.erledigt.scriptoria_q3_start || (aushaengeGelesen(z) && !z.erledigt.scriptoria_q3)) },
    ...AUSHAENGE.map((a, i) => ({
      id: a.id, art: "objekt", name: a.name, bild: "aushang", x: i ? 38 : 37, y: i ? 30 : 27,
      aktion: aushangAktion(a), hinweis: `${a.name} lesen`,
      marker: (z) => Boolean(z.erledigt.scriptoria_q3_start) && !z.erledigt[a.id],
    })),
    { id: "lehrlingshaus", art: "objekt", name: "Lehrlingshaus", bild: "baumhaus", x: 32, y: 6, breite: 3, hoehe: 2 },
    { id: "corvin", art: "npc", name: CORVIN, bild: "npc_corvin", x: 35, y: 8, aktion: corvin,
      marker: (z) => Boolean(z.erledigt.scriptoria_q3) && (!z.erledigt.scriptoria_q4_start || (Boolean(z.erledigt.scriptoria_q4_t1 && z.erledigt.scriptoria_q4_t2) && !z.erledigt.scriptoria_q4)) },
    { id: "schwarzes_brett", art: "objekt", name: "Schwarzes Brett", bild: "aushang", x: 37, y: 8, aktion: brett, hinweis: "Das Schwarze Brett lesen",
      marker: (z) => Boolean(z.erledigt.scriptoria_q4_start) && !z.erledigt.scriptoria_q4_t1 },
    { id: "ilka", art: "npc", name: ILKA, bild: "npc_ilka", x: 38, y: 13, aktion: ilka,
      marker: (z) => Boolean(z.erledigt.scriptoria_q4_start) && !z.erledigt.scriptoria_q4_t2 },
    ...SCHILDER.map((sch, i) => ({
      id: sch.id, art: "objekt", name: sch.name, bild: i ? "aushang" : "wegweiser", x: i ? 25 : 19, y: 9,
      aktion: schildAktion(sch), hinweis: `${sch.name} ansehen`,
      marker: (z) => Boolean(z.erledigt.scriptoria_q4) && !z.erledigt[sch.id],
    })),
    { id: "tiefe_tor", art: "objekt", name: "Tor zur unterirdischen Bibliothek", bild: "steintor", x: 21, y: 1, breite: 3,
      aktion: tor, hinweis: "Das Tor untersuchen", leuchtet: (z) => Boolean(z.erledigt.scriptoria_finale) },
    { id: "bibliothekar", art: "npc", name: "Der Bibliothekar der Schatten", bild: "bibliothekar", x: 21, y: 3, breite: 3,
      aktion: bibliothekar, hinweis: "Den Bibliothekar ansprechen",
      leuchtet: (z) => Boolean(z.erledigt.scriptoria_boss),
      marker: (z) => Boolean(z.erledigt.scriptoria_q5) && !z.erledigt.scriptoria_boss },
    ...PFADE.filter((p) => p.tor).map((p) => ({
      id: `nebel_${p.nebel}`, art: "nebel", name: "Schwarzer Nebel", bild: "nebel",
      x: p.tor[0], y: p.tor[1], breite: p.tor[2], hoehe: p.tor[3],
      aktion: nebelAktion(p.nebel), hinweis: "Den Nebel untersuchen",
      offen: (z) => Boolean(z.erledigt[NEBEL_WEICHT[p.nebel]]),
    })),
  ],
};
