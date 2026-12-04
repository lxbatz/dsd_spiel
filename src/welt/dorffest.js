// Handlungsbogen „Das Dorffest“: was die Figuren in jedem Schritt sagen und tun.
// Kapitel und Freischaltung stehen in dorffest_kapitel.js, die Aufgaben in inhalte/dorffest.js.

import { dialog } from "../ui/fenster.js";
import { questStarten } from "./quest.js";
import { belohnung } from "../ui/belohnung.js";
import { bild } from "../ui/bilder.js";
import { zustand, erledigen } from "../zustand.js";
import { festSchritt } from "./dorffest_kapitel.js";
import {
  KAPITEL1_HOEREN, KAPITEL1_SCHREIBEN, MUSCHELFON, MUEHLE_BRIEF, KAPITEL2_ANZEIGE,
  KAPITEL3_INTERVIEW, KAPITEL3_BEITRAG, KAPITEL4_BERICHT, KAPITEL4_GESPRAECH,
  KAPITEL5_BRIEF, KAPITEL5_TRATSCH, KAPITEL5_EINLADUNG, KAPITEL6_SZENEN,
} from "../inhalte/dorffest.js";

const P = {
  aldric: ["Ratsältester Aldric", "npc_aldric"],
  wilma: ["Händlerin Wilma", "npc_wilma"],
  borin: ["Schmied Borin", "npc_borin"],
  finn: ["Finn", "npc_finn"],
  lina: ["Lina", "npc_lina"],
};
const sagt = (wer, text) => dialog(P[wer][0], text, bild(P[wer][1]));
const name = () => zustand.held?.name ?? "du";

/** Startet eine Aufgabenfolge mit Frage vorher („Später“ ist immer möglich). */
function aufgaben(wer, frageText, ja, id, titel, untertitel, liste, sprecher) {
  const [S, B] = sprecher ?? [P[wer][0], bild(P[wer][1])];
  return questStarten({
    sprecher: S, bild: B, frageText, ja,
    spaeter: "Kein Problem. Komm einfach wieder, wenn du Zeit hast.",
    folge: { id, titel: `Dorffest: ${titel}`, untertitel, aufgaben: liste },
  });
}

async function kapitelFertig(id, titel, extra = {}) {
  erledigen(id);
  await belohnung({ xp: 50, grund: `Dorffest: ${titel}`, fanfare: true, ...extra });
}

const SCHRITTE = {
  // ---------- Kapitel 1: Aldric – Wie ich ankam ----------
  async dorffest_1_hoeren() {
    await sagt("aldric", [
      "Weißt du noch, der Aushang am Schwarzen Brett? Das große Fest! Wegen Morgrath haben wir es immer wieder verschoben.",
      "Jetzt planen wir es wirklich. Wir feiern, wenn alle Reiche gerettet sind. Und für das Fest machen wir ein Dorfblatt, eine kleine Zeitung.",
      "Das Thema ist: „Wie ich ankam“. Denn fast alle hier sind einmal neu angekommen. Auch ich. Soll ich dir meine Geschichte erzählen?",
    ]);
    if (!await aufgaben("aldric", "Hörst du mir zu? Danach stelle ich dir ein paar Fragen – wie in deiner Prüfung beim Hören, Teil 4.",
      "Ja, erzähl!", "dorffest_1_hoeren", "Wie ich ankam", "Hören: Aldrics Bericht", KAPITEL1_HOEREN)) return false;
    erledigen("dorffest_1_hoeren");
    await belohnung({ xp: 30, grund: "Dorffest: Aldrics Geschichte gehört" });
    await sagt("aldric", "Ja, so war das. Und weißt du was? Ich mache heute noch Fehler – und ich bin Ratsältester!");
    return true;
  },
  async dorffest_1_text() {
    if (!await aufgaben("aldric", `Jetzt bist du dran, ${name()}. Du bist auch neu angekommen – hier bei uns. Und vielleicht auch an einem anderen Ort: in einer neuen Schule, bei einem Praktikum, in einem neuen Land. Schreibst du deine Geschichte für das Dorfblatt?`,
      "Ja, ich schreibe!", "dorffest_1_text", "Wie ich ankam", "Schreiben: von eigenen Erfahrungen berichten", KAPITEL1_SCHREIBEN)) return false;
    erledigen("dorffest_1_text");
    await sagt("aldric", [
      "Was für eine schöne Geschichte! Die kommt auf die erste Seite des Dorfblatts.",
      "In der Prüfung sollst du auch von Erfahrungen berichten – ausführlich, mit Details. Genau das hast du gemacht.",
    ]);
    await kapitelFertig("dorffest_1", "Kapitel 1 abgeschlossen (Wie ich ankam)", { hilfsmittel: { feder: 1 } });
    return true;
  },

  // ---------- Kapitel 2: Wilmas Ärger mit den Lieferanten ----------
  async dorffest_2_muschel() {
    await sagt("wilma", [
      `${name()}! Gut, dass du da bist. Für das Fest mache ich den großen Marktstand: Kuchen, Honig, Gemüse, alles!`,
      "Seit Aurelia gerettet ist, habe ich sogar ein Muschelfon. Aber jetzt sind da vier Nachrichten drauf, und alle sprechen so schnell …",
    ]);
    if (!await aufgaben("wilma", "Hörst du die Nachrichten für mich ab? Bei jeder Nachricht gibt es eine Frage – wie in der Prüfung, Hören Teil 2.",
      "Ja, ich höre sie ab!", "dorffest_2_muschel", "Wilmas Muschelfon", "Hören: Nachrichten und Ansagen", MUSCHELFON)) return false;
    erledigen("dorffest_2_muschel");
    await belohnung({ xp: 30, grund: "Dorffest: Wilmas Nachrichten abgehört" });
    await sagt("wilma", [
      "Nur zwölf Gläser Honig? Na gut, ich rufe Bruno gleich zurück. Ole schreibe ich, und Tante Hilde darf natürlich in meiner Küche backen.",
      "Aber die Mühle ist zu! Und mein Mehl? Oh nein … Warte, da ist ja noch ein Brief vom Müller.",
    ]);
    return true;
  },
  async dorffest_2_brief() {
    if (!await aufgaben("wilma", "Mimis Kätzchen haben mit dem Brief gespielt. Jetzt fehlen ein paar Wörter! Hilfst du mir beim Lesen?",
      "Ja, ich lese den Brief.", "dorffest_2_brief", "Der Brief vom Müller", "Lesen: Brief mit Wortliste und Betreff", MUEHLE_BRIEF)) return false;
    erledigen("dorffest_2_brief");
    await belohnung({ xp: 30, grund: "Dorffest: Brief vom Müller gelesen" });
    await sagt("wilma", [
      "Das Mehl kommt am elften, und Haferflocken bekomme ich geschenkt! Dann backe ich eben Haferkekse. Die Leute werden sie lieben.",
      "Ach, und noch etwas: Mimis drei Kätzchen sind jetzt groß. Sie brauchen ein neues Zuhause. Schreibst du eine Anzeige für das Dorfblatt?",
      "Geh zum Korb am Zaun hinter meinem Garten. Da siehst du die Kleinen, und mein Zettel liegt auch dort.",
    ]);
    return true;
  },
  async dorffest_2_anzeige() {
    await dialog("Alter Korb", [
      "Im Korb spielen drei kleine Kätzchen: ein oranges, ein weißes und ein graues. Mimi schaut ihnen stolz zu.",
      "Neben dem Korb liegt Wilmas Zettel mit Informationen über die Kätzchen.",
    ]);
    if (!await aufgaben(null, "Möchtest du jetzt die Anzeige schreiben?", "Ja, ich schreibe die Anzeige!",
      "dorffest_2_anzeige", "Kätzchen suchen ein Zuhause", "Schreiben: eine Anzeige", KAPITEL2_ANZEIGE, ["Alter Korb", undefined])) return false;
    erledigen("dorffest_2_anzeige");
    await dialog("Alter Korb", "Du bringst Wilma die Anzeige. Sie hängt sie sofort ans Schwarze Brett. Schon am Abend kommen drei Familien, die ein Kätzchen möchten!");
    await sagt("wilma", "Alle drei haben ein gutes Zuhause! Danke! Für das Fest bist du jetzt mein wichtigster Helfer.");
    await kapitelFertig("dorffest_2", "Kapitel 2 abgeschlossen (Wilmas Ärger mit den Lieferanten)", { hilfsmittel: { heiltrank: 1, lupe: 1 } });
    return true;
  },

  // ---------- Kapitel 3: Finn kommt aus Lumen zurück ----------
  async dorffest_3_interview() {
    await sagt("finn", [
      `${name()}! Ich bin zurück aus Lumen! Das Praktikum bei Tante Rosa war toll.`,
      "Und stell dir vor: Ich war im Radio! Radio Muschelwelle aus Aurelia hat mich interviewt. Wilma hat es auf ihrem Muschelfon gespeichert.",
    ]);
    if (!await aufgaben("finn", "Willst du es hören? Aber sag mir danach, ob ich alles richtig erzählt habe!",
      "Ja, ich höre das Interview!", "dorffest_3_interview", "Finn im Radio", "Hören: ein Interview (richtig/falsch)", KAPITEL3_INTERVIEW)) return false;
    erledigen("dorffest_3_interview");
    await belohnung({ xp: 30, grund: "Dorffest: Finns Interview gehört" });
    await sagt("finn", "Peinlich, das mit der Kasse, oder? Aber so war es.");
    return true;
  },
  async dorffest_3_beitrag() {
    if (!await aufgaben("finn", "Ich habe auch einen Beitrag für das Dorfblatt geschrieben. Die Frage ist: Muss man den Beruf seines Meisters übernehmen? Schreibst du mir eine Antwort? So wie in deiner Prüfung: wiedergeben, Erfahrungen, Meinung.",
      "Ja, ich antworte dir!", "dorffest_3_beitrag", "Muss man den Beruf des Meisters übernehmen?", "Schreiben: ein Beitrag wie in der Prüfung", KAPITEL3_BEITRAG)) return false;
    erledigen("dorffest_3_beitrag");
    await sagt("finn", [
      "Danke für deine Antwort! Du hast genau verstanden, was ich meine.",
      "Borin hat meinen Beitrag auch gelesen. Danach hat er lange aus dem Fenster geschaut und von seiner Tochter Lina erzählt.",
      "Lina macht eine Ausbildung in Vocantia. Aber seit einem Jahr hat sie keinen Brief mehr geschrieben. Borin glaubt, sie kommt nie mehr zurück …",
    ]);
    await kapitelFertig("dorffest_3", "Kapitel 3 abgeschlossen (Finn kommt aus Lumen zurück)", { hilfsmittel: { feder: 1, lupe: 1 } });
    return true;
  },

  // ---------- Kapitel 4: Lina kommt nach Hause ----------
  async dorffest_4_bericht() {
    await sagt("lina", [
      `Du bist es! ${name()}, du hast mich in Vocantia aus dem Eis befreit! Ich bin Lina, Borins Tochter.`,
      "Ein ganzes Jahr war ich eingefroren – in der Schmiede von Torvald, wo ich meine Ausbildung mache. Deshalb kam kein einziger Brief von mir.",
      "Mein Vater denkt bestimmt, ich habe ihn vergessen. Ich habe so Angst, mit ihm zu sprechen! Er wird viele Fragen haben.",
    ]);
    if (!await aufgaben("lina", "Ich habe für die Berufsschule einen Bericht über mein erstes Lehrjahr geschrieben. Hilfst du mir? In welchem Abschnitt stehen die Antworten auf seine Fragen?",
      "Ja, ich helfe dir!", "dorffest_4_bericht", "Linas Bericht", "Lesen: Abschnitte zuordnen", KAPITEL4_BERICHT)) return false;
    erledigen("dorffest_4_bericht");
    await belohnung({ xp: 30, grund: "Dorffest: Linas Bericht gelesen" });
    await sagt("lina", "Gut, jetzt bin ich vorbereitet. Kommst du mit zu meinem Vater? Er ist an der Schmiede. Allein schaffe ich das nicht.");
    return true;
  },
  async dorffest_4_gespraech() {
    await sagt("lina", "Papa …? Ich bin's. Lina.");
    await sagt("borin", "Lina?! … Kind! Ich dachte … ich dachte, du hast uns vergessen!");
    if (!await aufgaben("lina", "Hilf mir! Was soll ich sagen? Ich will alles richtig erklären.",
      "Ich helfe dir.", "dorffest_4_gespraech", "Ein schwieriges Gespräch", "Sprechen: einen Wunsch sagen und erklären", KAPITEL4_GESPRAECH)) return false;
    erledigen("dorffest_4_gespraech");
    await sagt("lina", [
      "Papa, ich habe nicht geschrieben, weil ich im Eis war. Ein ganzes Jahr! Erst die Heldin oder der Held aus der Prophezeiung hat mich befreit.",
      "Und ich möchte dir noch etwas sagen. Ich habe lange darüber nachgedacht: Wenn ich mit der Lehre fertig bin, komme ich zurück. Ich würde gern später die Schmiede übernehmen.",
    ]);
    await sagt("borin", [
      "Du … willst die Schmiede? Lina, das ist mein größter Traum! Aber … ich habe sie schon Finn versprochen.",
    ]);
    await sagt("finn", "Borin, das ist perfekt! Lina liebt das Feuer, und ich liebe Bücher. Ich habe dir das doch im Dorfblatt geschrieben!");
    await sagt("borin", [
      "Haha! Dann bekomme ich eine Meisterin für die Schmiede und einen Buchhändler für das Dorf. Was für ein Tag!",
      `Danke, ${name()}. Du hast mir meine Tochter zurückgebracht. Das vergesse ich dir nie.`,
    ]);
    await kapitelFertig("dorffest_4", "Kapitel 4 abgeschlossen (Lina kommt nach Hause)", { hilfsmittel: { heiltrank: 2 } });
    return true;
  },

  // ---------- Kapitel 5: Finns Brief an Lina ----------
  async dorffest_5_brief() {
    await sagt("finn", [
      `Psst, ${name()} … Kann ich dir wieder ein Geheimnis sagen?`,
      "Seit Lina wieder da ist, kann ich nicht mehr richtig denken. Gestern habe ich ein Buch falsch herum gelesen!",
      "Ich möchte sie zum Tanz auf dem Fest einladen. Ich habe einen Brief geschrieben. Aber er ist ganz durcheinander …",
    ]);
    if (!await aufgaben("finn", "Hilfst du mir? Bitte sag es niemandem!",
      "Ja, ich helfe dir mit dem Brief.", "dorffest_5_brief", "Finns Brief an Lina", "Einen persönlichen Brief schreiben", KAPITEL5_BRIEF)) return false;
    erledigen("dorffest_5_brief");
    await belohnung({ xp: 30, grund: "Dorffest: Finns Brief geordnet" });
    await sagt("finn", [
      "Perfekt! Ich habe ihn Lina gerade gegeben … und bin sofort weggelaufen.",
      "Oh nein. Schau mal zum Brunnen. Da stehen die Leute und reden. Reden die über uns? Hörst du mal hin?",
    ]);
    return true;
  },
  async dorffest_5_tratsch() {
    await dialog("Brunnen", "Am Brunnen stehen Leute aus dem Dorf. Sie reden über Finn und Lina. Du hörst leise zu …");
    if (!await aufgaben(null, "Möchtest du zuhören?", "Ja, ich höre zu.", "dorffest_5_tratsch", "Tratsch am Brunnen",
      "Hören: Meinungen zuordnen", KAPITEL5_TRATSCH, ["Brunnen", undefined])) return false;
    erledigen("dorffest_5_tratsch");
    await belohnung({ xp: 30, grund: "Dorffest: Tratsch am Brunnen verstanden" });
    await dialog("Brunnen", "Das ganze Dorf weiß es schon. Nur Lina hat noch nicht geantwortet. Geh doch zu ihr!");
    return true;
  },
  async dorffest_5_einladung() {
    await sagt("lina", [
      "Hast du gesehen? Finn hat mir einen Brief geschrieben. Er möchte mit mir tanzen!",
      "Natürlich tanze ich mit ihm. Aber psst – ich sage es ihm erst auf dem Fest. Er soll noch ein bisschen nervös sein. Haha!",
      "Aldric sagt, wir feiern, wenn Morgrath endgültig besiegt ist. Bis dahin müssen wir noch die Einladungen schreiben.",
    ]);
    if (!await aufgaben("lina", "Lädst du auch jemanden ein? Schreib eine Einladung an eine Freundin oder einen Freund. Die Informationen stehen auf dem Aushang.",
      "Ja, ich schreibe eine Einladung!", "dorffest_5_einladung", "Eine Einladung zum Fest", "Schreiben: eine Einladung", KAPITEL5_EINLADUNG)) return false;
    erledigen("dorffest_5_einladung");
    await sagt("lina", zustand.erledigt.schattenzahn_finale
      ? "Sehr schön! Und Morgrath ist ja schon besiegt – dann kann das Fest beginnen! Sprich mit Aldric."
      : "Sehr schön! Jetzt fehlt nur noch eins: Besiege Morgrath! Dann feiern wir das größte Fest, das das Dorf je gesehen hat.");
    await kapitelFertig("dorffest_5", "Kapitel 5 abgeschlossen (Finns Brief an Lina)", { hilfsmittel: { feder: 1, heiltrank: 1 } });
    return true;
  },

  // ---------- Kapitel 6: Das Dorffest ----------
  async dorffest_6_szenen() {
    await sagt("aldric", [
      `${name()}! Schau dich um: Lampen, Fahnen, Musik! Heute feiern wir. Und alle feiern dich.`,
      "Bevor ich meine Rede halte: Geh über den Festplatz und hör zu, was die Leute sagen. Es passiert so viel!",
    ]);
    if (!await aufgaben("aldric", "Hörst du dich um? Zu jeder Szene gibt es eine Frage – wie im ersten Teil der Hörprüfung.",
      "Ja, ich höre mich um!", "dorffest_6_szenen", "Auf dem Fest", "Hören: kurze Szenen", KAPITEL6_SZENEN)) return false;
    erledigen("dorffest_6_szenen");
    await belohnung({ xp: 30, grund: "Dorffest: Szenen auf dem Fest verstanden" });
    return true;
  },
  async dorffest_6_fest(welt) {
    await sagt("aldric", [
      "Liebe Leute aus dem Dorf der Ankömmlinge! Liebe Gäste aus Lythara, Aurelia, Scriptoria und Vocantia!",
      "Fast alle hier sind einmal angekommen: mit einer Tasche, mit wenigen Wörtern und mit viel Mut. Auch ich.",
      `Und dann kam ${name()}. Ohne diese Heldin oder diesen Helden gäbe es heute kein Fest. Das Sprachsiegel leuchtet wieder, und die Völker verstehen sich.`,
      "Heute haben wir noch zwei Nachrichten. Borin, bitte!",
    ]);
    await sagt("borin", [
      "Lina, komm her. Das ist mein alter Hammer. Mein Vater hat ihn mir gegeben, und jetzt gebe ich ihn dir.",
      "Mach deine Prüfung in Vocantia. Und dann komm nach Hause – die Schmiede wartet auf dich, Meisterin!",
    ]);
    await sagt("lina", "Danke, Papa! Ich verspreche dir: In zwei Jahren bin ich wieder hier.");
    await sagt("aldric", [
      "Und jetzt die zweite Nachricht: Unser Dorf bekommt eine Bibliothek, im alten Saal des Rathauses!",
      "Finn macht seine Ausbildung bei Tante Rosa in Lumen, in der Buchhandlung. Danach kümmert er sich um unsere Bücher.",
    ]);
    await sagt("finn", "Eine Bibliothek! Und ein Bücherregal aus Eisen hat Borin schon für mich gebaut!");
    await sagt("aldric", "Und nun: Musik!");
    await sagt("finn", "Lina … hast du meinen Brief … also … möchtest du …");
    await sagt("lina", "Ja, Finn. Ich tanze mit dir. Komm!");
    erledigen("dorffest_6_fest");
    erledigen("dorffest_6");
    welt?.aktualisieren?.();
    await welt?.szene?.("tanz");
    await dialog("Das Dorffest", [
      "Die Geige spielt, die Flöte singt. Finn und Lina tanzen in der Mitte des Platzes. Finn tritt Lina zweimal auf den Fuß – aber beide lachen.",
      "Wilma verkauft ihre Haferkekse. Mimi schläft unter dem Tisch. Bruno erzählt allen von seinen Bienen. Aldric tanzt mit Tante Hilde.",
      "Und überall hörst du Stimmen: Menschen aus allen Reichen sprechen, lachen und verstehen sich. Genau dafür hast du gekämpft.",
    ]);
    await welt?.szene?.("tanz_ende");
    await belohnung({ xp: 100, grund: "Dorffest: Kapitel 6 abgeschlossen – das große Fest!", gegenstaende: ["festkranz"], hilfsmittel: { heiltrank: 1, feder: 1, lupe: 1 }, fanfare: true });
    return true;
  },
};

/**
 * Läuft gerade ein Schritt des Dorffests bei dieser Figur? Dann wird er gespielt, und das Ergebnis ist true.
 * Liegt der nächste Schritt bei derselben Figur, geht es direkt weiter (mit „Später“-Frage).
 */
export async function festAusfuehren(npc, welt) {
  let aktuell = festSchritt(zustand);
  if (!aktuell || aktuell.schritt.npc !== npc) return false;
  while (aktuell && aktuell.schritt.npc === npc) {
    const geschafft = await SCHRITTE[aktuell.schritt.id](welt);
    welt?.aktualisieren?.();
    if (!geschafft) break;
    aktuell = festSchritt(zustand);
  }
  return true;
}
