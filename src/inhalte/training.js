// Aufgaben für das Training (Anselms Übungsbuch, src/ui/training.js). Alle Texte sind eigene Texte.
// Jede Aufgabe gehört zu einem Übungsbereich aus inhalte/bereiche.js, mindestens vier Aufgaben pro Bereich.
// Format und Fallen wie in der Prüfung (docs/dsd_pruefung.md): Die Lösung umschreibt den Text,
// die Ablenker benutzen Wörter aus dem Text. Bei auswahl steht die richtige Antwort immer an erster Stelle
// (die Reihenfolge wird beim Anzeigen gemischt).

// ---------- Kurzformen ----------

const wahl = (bereich, frage, optionen, erklaerung, extra = {}) => ({ bereich, typ: "auswahl", frage, optionen, richtig: 0, erklaerung, ...extra });
const luecke = (bereich, text, ablenker, erklaerung, frage = "Ergänze die passenden Wörter. Einige Wörter bleiben übrig.") =>
  ({ bereich, typ: "luecke", frage, text, auswahl: true, ablenker, erklaerung });
const satz = (bereich, frage, teile, erklaerung, loesungen = []) => ({ bereich, typ: "ordnen", frage, teile, loesungen, erklaerung });
const paare = (bereich, frage, liste, ablenker, erklaerung, extra = {}) => ({ bereich, typ: "zuordnen", frage, paare: liste, ablenker, erklaerung, ...extra });
const stimmt = (bereich, aussagen, erklaerung, extra = {}) => ({ bereich, typ: "richtigfalsch", frage: "Richtig oder falsch?", aussagen, erklaerung, ...extra });
const blatt = (bereich, fragen, erklaerung, extra = {}) =>
  ({ bereich, typ: "block", frage: "Wie geht der Satz richtig weiter?", aufgaben: fragen.map(([frage, optionen]) => ({ typ: "auswahl", frage, optionen, richtig: 0 })), erklaerung, ...extra });

// Stimmen für die Sprachausgabe
const F = { tonhoehe: 1.2, tempo: 0.92 }, F2 = { tonhoehe: 1.35, tempo: 0.95 };
const M = { tonhoehe: 0.8, tempo: 0.9 }, M2 = { tonhoehe: 0.95, tempo: 0.92 };
const gespraech = (titel, ...teile) => ({ hoertext: { sprecher: titel, teile: teile.map(([sprecher, stimme, text]) => ({ sprecher, stimme, text })) } });
const ansage = (sprecher, stimme, text) => ({ hoertext: { sprecher, stimme, text } });
const meinungen = (thema, ...liste) => ({ hoertext: { sprecher: thema, teile: liste.map(([name, stimme, text]) => ({ sprecher: name, stimme, text })) } });
const lies = (titel, text) => ({ lesetext: { titel, text } });

// ---------- Hören ----------

const HOEREN = [
  // H1 Kurze Gespräche
  wahl("H1", "Der Kollege isst heute …", ["an seinem Arbeitsplatz.", "Fisch in der Kantine.", "erst nach der Arbeit."],
    "Er isst sein Brot im Büro, also am Arbeitsplatz. Fisch gibt es in der Kantine, aber dorthin geht er nicht mit.",
    gespraech("Im Büro", ["Kollegin", F, "Kommst du mit in die Kantine? Heute gibt es Fisch."], ["Kollege", M, "Ach, ich habe noch so viel zu tun. Ich esse schnell mein Brot im Büro."], ["Kollegin", F, "Schade. Dann bis später!"])),
  wahl("H1", "Die Kundin kauft …", ["eine kleine rote Tasche.", "eine große blaue Tasche.", "eine kleine blaue Tasche."],
    "Die blaue Tasche ist zu groß. Die kleinere Tasche gibt es nur in Rot, und die nimmt sie.",
    gespraech("Im Geschäft", ["Kundin", F, "Guten Tag, ich suche ein Geschenk. Die blaue Tasche ist schön, aber zu groß."], ["Verkäufer", M, "Wir haben sie auch kleiner, allerdings nur in Rot."], ["Kundin", F, "Rot gefällt meiner Schwester sicher auch. Die nehme ich."])),
  wahl("H1", "Was macht die Auszubildende als Nächstes?", ["Sie druckt die letzten Briefe.", "Sie repariert den Drucker.", "Sie geht sofort zur Post."],
    "Der Drucker funktioniert wieder. Sie druckt zuerst die zwei Briefe und geht erst dann zur Post.",
    gespraech("Im Betrieb", ["Chef", M, "Hast du die Briefe schon zur Post gebracht?"], ["Auszubildende", F2, "Noch nicht. Der Drucker war kaputt, und zwei Briefe fehlen noch."], ["Chef", M, "Geht er jetzt wieder?"], ["Auszubildende", F2, "Ja, seit zehn Minuten. Ich drucke sie gleich und gehe dann los."])),
  wahl("H1", "Der neue Termin ist …", ["am Donnerstagnachmittag.", "am Mittwochvormittag.", "am Dienstagnachmittag."],
    "Am Mittwoch arbeitet der Patient. Am Ende sagt er zum Donnerstag um drei Uhr: „Das passt.“",
    gespraech("In der Praxis", ["Patient", M2, "Ich möchte meinen Termin am Dienstag verschieben."], ["Mitarbeiterin", F, "Am Mittwoch um neun ist etwas frei."], ["Patient", M2, "Da arbeite ich leider. Geht es auch am Nachmittag?"], ["Mitarbeiterin", F, "Nur am Donnerstag um drei."], ["Patient", M2, "Gut, das passt."])),
  wahl("H1", "Die Personen arbeiten …", ["in einem Hotel.", "in einem Möbelgeschäft.", "in einer Wäscherei."],
    "Zimmer, Gäste, Handtücher und Kissen: Das passt nur zu einem Hotel.",
    gespraech("Zwei Kollegen", ["Kollege", M, "Zimmer zwölf ist fertig. Liegen dort auch neue Handtücher?"], ["Kollegin", F, "Ja, aber die Gäste haben noch um ein zweites Kissen gebeten."], ["Kollege", M, "Dann hole ich es schnell aus dem Schrank im Flur."])),

  // H2 Durchsagen und Nachrichten
  wahl("H2", "Das Geschäft ist heute …", ["kürzer offen als sonst.", "den ganzen Tag geschlossen.", "bis 19 Uhr offen."],
    "Heute schließt das Geschäft schon um 16 Uhr. Bis 19 Uhr ist es erst morgen wieder offen.",
    ansage("Durchsage im Geschäft", F, "Liebe Kundinnen und Kunden, unser Geschäft schließt heute wegen einer Feier schon um sechzehn Uhr. Morgen sind wir wie immer von neun bis neunzehn Uhr für Sie da.")),
  wahl("H2", "Samir soll …", ["etwas unterschreiben.", "den Vertrag mitbringen.", "am Freitag anrufen."],
    "„Es fehlt noch Ihre Unterschrift“ bedeutet: Samir muss den Vertrag unterschreiben. Mitbringen muss er nichts.",
    ansage("Mailbox", F, "Hallo Samir, hier ist Frau Lange aus dem Personalbüro. Ihr Vertrag ist da, aber es fehlt noch Ihre Unterschrift. Kommen Sie bitte bis Freitag kurz vorbei. Sie müssen nichts mitbringen.")),
  wahl("H2", "Am Freitag …", ["ist niemand im Büro.", "ist das Büro bis 12 Uhr offen.", "ist das Büro am Nachmittag offen."],
    "Das Büro ist nur von Montag bis Donnerstag besetzt. Der Freitag fehlt in der Ansage.",
    ansage("Telefonansage", M, "Guten Tag, Sie haben die Werkstatt Berger angerufen. Unser Büro ist von Montag bis Donnerstag zwischen acht und zwölf Uhr besetzt. Bitte rufen Sie in dieser Zeit noch einmal an oder schreiben Sie uns eine E-Mail.")),
  wahl("H2", "Was ist heute anders als sonst?", ["das Gleis", "die Abfahrtszeit", "das Ziel"],
    "Der Zug fährt pünktlich und nach Kassel, aber von Gleis sieben.",
    ansage("Durchsage am Bahnhof", M2, "Achtung an Gleis drei: Der Regionalzug nach Kassel fährt heute von Gleis sieben ab. Die Abfahrt ist pünktlich um vierzehn Uhr zwanzig.")),
  wahl("H2", "Tarik möchte mit Nele …", ["Arbeitszeiten tauschen.", "am Sonntag arbeiten.", "am Morgen telefonieren."],
    "Nele soll Tariks Frühschicht nehmen, dafür arbeitet er am Sonntag für sie. Das ist ein Tausch.",
    ansage("Mailbox", M, "Hallo Nele, hier ist Tarik. Ich habe morgen früh einen wichtigen Termin beim Arzt. Kannst du meine Frühschicht nehmen? Dafür arbeite ich am Sonntag für dich. Ruf mich bitte heute Abend zurück!")),

  // H3 Interview
  stimmt("H3", [["Lea hatte früher einen anderen Berufswunsch.", true], ["Lea spielt den größten Teil des Tages mit den Tieren.", false], ["Im Winter arbeitet Lea nur drinnen.", false]],
    "Zuerst wollte Lea Lehrerin werden. Meistens macht sie sauber und bereitet das Futter vor. Auch im Winter arbeitet sie draußen, außer bei starkem Sturm.",
    gespraech("Interview mit Lea", ["Moderator", M, "Lea, du machst eine Ausbildung zur Tierpflegerin. Wolltest du das schon immer?"], ["Lea", F2, "Nein, zuerst wollte ich Lehrerin werden. Dann habe ich ein Praktikum im Zoo gemacht, und danach war alles klar."], ["Moderator", M, "Viele denken, du spielst den ganzen Tag mit Tieren."], ["Lea", F2, "Schön wäre es! Die meiste Zeit mache ich sauber und bereite das Futter vor."], ["Moderator", M, "Und im Winter?"], ["Lea", F2, "Da arbeiten wir genauso draußen. Nur bei starkem Sturm bleiben wir drinnen."])),
  stimmt("H3", [["Emre hatte von Anfang an kein Problem mit dem frühen Aufstehen.", false], ["Emre trifft seine Freunde vor allem am Wochenende.", true], ["Am Nachmittag muss Emre nicht mehr arbeiten.", true]],
    "Am Anfang war das frühe Aufstehen „schrecklich“. Freunde sieht er fast nur am Wochenende. Schon mittags hat er frei.",
    gespraech("Interview mit Emre", ["Moderatorin", F, "Emre, du wirst Bäcker. Wann klingelt dein Wecker?"], ["Emre", M2, "Um halb drei. Am Anfang war das schrecklich, aber heute macht es mir nichts mehr aus."], ["Moderatorin", F, "Und deine Freunde?"], ["Emre", M2, "Die sehe ich fast nur am Wochenende. Unter der Woche gehe ich um acht ins Bett."], ["Moderatorin", F, "Was gefällt dir am besten?"], ["Emre", M2, "Dass ich am Ende sehe, was ich gemacht habe. Und dass ich schon mittags frei habe."])),
  stimmt("H3", [["Frau Sommer arbeitet heute nicht mehr allein.", true], ["Die Werkstatt repariert auch E-Bikes.", false], ["Viele Kunden kommen, weil andere die Werkstatt empfehlen.", true], ["Frau Sommer macht viel Werbung.", false]],
    "Sie hat zwei Angestellte und einen Azubi. E-Bikes nimmt sie noch nicht an. „Kunden erzählen es weiter“ bedeutet: Sie empfehlen die Werkstatt.",
    gespraech("Interview mit Frau Sommer", ["Moderator", M, "Frau Sommer, Sie haben eine Fahrradwerkstatt. Arbeiten Sie allein?"], ["Frau Sommer", F, "Im ersten Jahr ja. Jetzt habe ich zwei Angestellte und einen Azubi."], ["Moderator", M, "Reparieren Sie alle Fahrräder?"], ["Frau Sommer", F, "Fast alle. E-Bikes nehmen wir noch nicht an, dafür brauchen wir erst einen Kurs."], ["Moderator", M, "Und wie finden die Kunden zu Ihnen?"], ["Frau Sommer", F, "Wir machen keine Werbung. Zufriedene Kunden erzählen es weiter, das reicht."])),
  stimmt("H3", [["Enna findet ihre Arbeit sehr gefährlich.", false], ["Nach einer Tour kann Enna sich ausruhen.", true], ["Mit 17 Jahren kann man diesen Beruf schon ausüben.", false]],
    "Gefährlich ist es „nicht wirklich“. Nach drei Tagen Arbeit hat Enna zwei Tage Pause. Man muss mindestens 18 sein.",
    gespraech("Interview mit Postreiterin Enna", ["Moderatorin", F, "Enna, du bringst Briefe in alle vier Reiche. Ist das gefährlich?"], ["Enna", F2, "Nicht wirklich. Schwierig ist nur der Weg nach Vocantia, dort liegt oft Schnee."], ["Moderatorin", F, "Wie lange bist du unterwegs?"], ["Enna", F2, "Meistens drei Tage. Danach habe ich zwei Tage Pause."], ["Moderatorin", F, "Kann jeder Postreiter werden?"], ["Enna", F2, "Man muss reiten und Karten lesen können. Ein Zeugnis braucht man nicht, aber man muss mindestens achtzehn sein."])),

  // H4 Bericht
  blatt("H4", [["Am Anfang hat Ruben …", ["nur vorbereitet und aufgeräumt.", "kleine Räume gestrichen.", "mit einem Kollegen Decken gestrichen."]], ["Heute denkt Ruben, dass …", ["die Vorbereitung wichtig ist.", "die Arbeit langweilig ist.", "er immer Hilfe braucht."]]],
    "Im ersten Monat durfte er nicht streichen. „Inzwischen verstehe ich, warum das wichtig ist“: Seine Meinung ist heute anders als früher.",
    ansage("Bericht von Ruben", M2, "Ich heiße Ruben und mache eine Ausbildung zum Maler. Im ersten Monat durfte ich noch gar nicht streichen. Ich musste nur die Räume vorbereiten und aufräumen. Das fand ich langweilig. Inzwischen verstehe ich, warum das wichtig ist: Ohne gute Vorbereitung wird keine Wand schön. Heute arbeite ich schon allein in kleinen Räumen. Nur bei hohen Decken hilft mir noch ein Kollege.")),
  blatt("H4", [["Milena macht eine Ausbildung, weil …", ["ihr altes Zeugnis hier nicht gilt.", "sie noch nie gearbeitet hat.", "sie den Beruf wechseln möchte."]], ["Schwierig ist für Milena vor allem …", ["die Sprache in der Schule.", "die Arbeit in der Küche.", "das Lernen mit anderen."]]],
    "„Mein Zeugnis wird nicht anerkannt“ bedeutet: Es gilt hier nicht. Die Fachwörter in der Berufsschule sind schwer, das Kochen ist leicht.",
    ansage("Bericht von Milena", F, "Ich bin Milena. Vor zwei Jahren bin ich nach Deutschland gekommen. In meiner Heimat habe ich schon als Köchin gearbeitet. Trotzdem mache ich hier noch einmal eine Ausbildung, denn mein Zeugnis wird nicht anerkannt. Das Kochen fällt mir leicht. Schwierig ist für mich die Berufsschule, besonders die Fachwörter. Deshalb lerne ich zweimal in der Woche mit einer Mitschülerin.")),
  blatt("H4", [["Seit letztem Jahr …", ["transportieren Roboter die Kartons.", "arbeiten im Lager weniger Menschen.", "trägt Pavel schwerere Kartons."]], ["Für Pavel ist die Veränderung …", ["gut für die Gesundheit.", "ein Grund zur Sorge.", "zu schwierig."]]],
    "Die Roboter übernehmen das Tragen, aber niemand musste gehen. Pavels Rücken tut nicht mehr weh.",
    ansage("Bericht von Pavel", M, "Mein Name ist Pavel, ich arbeite in einem großen Lager. Früher haben wir alle Kartons selbst getragen. Seit letztem Jahr haben wir kleine Roboter, die das übernehmen. Viele Kollegen hatten Angst um ihre Stelle, aber niemand musste gehen. Wir machen jetzt andere Aufgaben: Wir planen die Wege und prüfen die Waren. Mein Rücken tut nicht mehr weh, und ich lerne ständig etwas Neues.")),
  blatt("H4", [["Tessa arbeitet, wenn …", ["andere schlafen.", "ihre Familie arbeitet.", "die Kapitäne frei haben."]], ["Im nächsten Jahr hat Tessa …", ["mehr freie Nächte.", "einen neuen Arbeitsplatz.", "mehr Arbeit als heute."]]],
    "Tessa arbeitet in der Nacht. Mit einer Kollegin arbeitet sie nur noch jede zweite Nacht, also hat sie mehr frei.",
    ansage("Bericht von Tessa", F2, "Ich bin Tessa und arbeite seit drei Jahren am Leuchtturm von Aurelia. In der Nacht muss das Licht immer brennen. Deshalb schlafe ich am Tag. Meine Familie sehe ich nur am Abend, kurz vor der Arbeit. Einsam bin ich trotzdem nicht: Viele Kapitäne grüßen mich mit dem Horn. Im nächsten Jahr bekomme ich eine Kollegin. Dann arbeitet jede von uns nur noch jede zweite Nacht.")),

  // H5 Meinungen
  paare("H5", "Drei Personen sprechen über das Handy am Arbeitsplatz. Welche Aussage passt? Zwei Aussagen bleiben übrig.",
    [["Kim", "Ohne Handy arbeitet man besser."], ["Deniz", "Das Handy kann bei der Arbeit helfen."], ["Olga", "Manche Personen müssen immer erreichbar sein."]],
    ["Im Betrieb sollte man keine Fotos machen.", "Kinder brauchen kein eigenes Handy."],
    "Kim arbeitet ohne Handy konzentrierter. Deniz spart mit den Fotos viel Zeit. Olga muss ans Telefon gehen, wenn die Schule anruft.",
    meinungen("Das Handy am Arbeitsplatz", ["Kim", F2, "Bei uns liegt das Handy in der Schublade. Das stört mich nicht. Im Gegenteil: Ich bin viel konzentrierter."], ["Deniz", M, "Ich fotografiere oft Maschinen und schicke die Bilder an den Meister. Sonst müsste ich jedes Mal durch die ganze Halle laufen."], ["Olga", F, "Ich habe einen kleinen Sohn. Wenn die Schule anruft, muss ich sofort ans Telefon."])),
  paare("H5", "Drei Personen sprechen über das Arbeiten von zu Hause. Welche Aussage passt? Zwei Aussagen bleiben übrig.",
    [["Ralf", "Zu Hause wird man oft gestört."], ["Ayla", "Man gewinnt dadurch viel Zeit."], ["Boris", "In manchen Berufen ist das nicht möglich."]],
    ["Haustiere gehören nicht ins Büro.", "Zugfahren ist zu teuer."],
    "Ralf schafft zu Hause nur die Hälfte. Ayla spart drei Stunden im Zug. Ein Dachdecker kann nicht zu Hause arbeiten.",
    meinungen("Arbeiten von zu Hause", ["Ralf", M, "Zu Hause läuft die Waschmaschine, das Telefon klingelt, und der Hund will raus. Da schaffe ich nur die Hälfte."], ["Ayla", F, "Ich wohne weit weg vom Büro. An zwei Tagen in der Woche muss ich jetzt nicht mehr drei Stunden im Zug sitzen."], ["Boris", M2, "Ich bin Dachdecker. Wie soll das gehen? Das Dach kommt ja nicht zu mir ins Wohnzimmer."])),
  paare("H5", "Drei Personen sprechen über Arbeitskleidung. Welche Aussage passt? Zwei Aussagen bleiben übrig.",
    [["Lena", "Arbeitskleidung ist praktisch."], ["Kofi", "Kunden erkennen so die Mitarbeiter."], ["Vera", "Mit Kleidung zeigt man, wer man ist."]],
    ["Grün ist die schönste Farbe.", "Arbeitskleidung ist für den Betrieb zu teuer."],
    "Lena muss nicht überlegen. Bei Kofi sehen die Kunden sofort, wen sie fragen können. Vera möchte ihren eigenen Geschmack zeigen.",
    meinungen("Arbeitskleidung", ["Lena", F2, "Morgens ziehe ich einfach an, was im Schrank hängt. Ich muss nicht überlegen, und meine eigenen Sachen bleiben sauber."], ["Kofi", M, "In unserem Geschäft tragen alle ein grünes Hemd. So weiß jeder sofort, wen er fragen kann."], ["Vera", F, "Ich verkaufe Mode. Da möchte ich zeigen, was ich selbst schön finde. Das gleiche Hemd wie alle anderen passt nicht zu mir."])),
  paare("H5", "Drei Personen sprechen darüber, wann die Arbeit beginnen soll. Welche Aussage passt? Zwei Aussagen bleiben übrig.",
    [["Mo", "Am frühen Morgen schafft man viel."], ["Ines", "Müde Menschen machen Fehler."], ["Tom", "Jeder sollte selbst entscheiden können."]],
    ["In der Halle ist es immer zu laut.", "Alle sollten zur gleichen Zeit anfangen."],
    "Mo schafft früh am meisten. Ines hat am Morgen einen Fehler gemacht, weil sie noch nicht wach war. Bei Tom dürfen alle selbst wählen.",
    meinungen("Früh oder spät anfangen?", ["Mo", M2, "Um sechs ist es in der Halle noch ruhig. In den ersten zwei Stunden werde ich mit den meisten Sachen fertig."], ["Ines", F, "Vor neun Uhr bin ich nicht richtig wach. Einmal habe ich am Morgen das falsche Paket verschickt."], ["Tom", M, "Bei uns kann man zwischen sieben und neun Uhr anfangen, wie man möchte. Seitdem gibt es keinen Streit mehr."])),
];

// ---------- Lesen ----------

const LESEN = [
  // L1 Briefe und E-Mails
  luecke("L1", "Sehr geehrte Frau Winter,\nich {interessiere} mich für ein Praktikum in Ihrer Bäckerei. Zurzeit {besuche} ich das Berufskolleg. Ich bin pünktlich und {arbeite} gern im Team. Über eine {Antwort} würde ich mich freuen.\nMit freundlichen Grüßen\nAmira Haddad",
    ["Rechnung", "bekomme", "kaufe"], "Diese Sätze passen in viele Bewerbungen: sich interessieren für … · das Berufskolleg besuchen · Über eine Antwort würde ich mich freuen."),
  luecke("L1", "Hallo Herr Kraus,\nleider {muss} ich unseren Termin am Montag absagen. Ich {liege} mit Fieber im Bett. Haben Sie vielleicht am Donnerstag {Zeit}? Bitte {sagen} Sie mir kurz Bescheid.\nViele Grüße\nPia Lorenz",
    ["fahre", "Uhr", "fragen"], "einen Termin absagen müssen · mit Fieber im Bett liegen · Zeit haben · Bescheid sagen"),
  luecke("L1", "Liebe Kolleginnen und Kollegen,\nam Freitag {feiern} wir unser Sommerfest. Für die Getränke {sorgt} die Firma. Wer einen Kuchen {backen} möchte, schreibt sich bitte in die {Liste} ein. Sie hängt in der Küche.\nEuer Betriebsrat",
    ["trinken", "kocht", "Tür"], "ein Fest feiern · sorgen für … = sich darum kümmern · sich in eine Liste einschreiben"),
  wahl("L1", "Welcher Betreff passt am besten zu dieser E-Mail?", ["Defekte Ware: Bitte um Ersatz", "Bestellung einer Bohrmaschine", "Dank für die schnelle Lieferung"],
    "Viktor Baum hat schon bestellt. Die Maschine ist kaputt (= defekt), und er möchte eine neue (= Ersatz).",
    lies("E-Mail", "Sehr geehrte Damen und Herren,\nam 3. Mai habe ich bei Ihnen eine Bohrmaschine bestellt. Gestern kam das Paket an, aber die Maschine funktioniert nicht. Ich möchte sie zurückschicken und bitte Sie um ein neues Gerät.\nMit freundlichen Grüßen\nViktor Baum")),

  // L2 Abschnitte zuordnen
  paare("L2", "Azubis schreiben über ihr Praktikum. Welche Aussage passt zu welchem Abschnitt? Zwei Aussagen bleiben übrig.",
    [["In der ersten Woche kannte ich niemanden. Dann hat mich eine Kollegin zum Mittagessen eingeladen.", "Jemand war freundlich zu mir."], ["Der Bus fährt nur einmal in der Stunde. Zweimal war ich deshalb nicht pünktlich.", "Der Weg zur Arbeit war ein Problem."], ["Am letzten Tag fragte der Chef, ob ich nach der Schule wiederkommen möchte. Ich habe sofort Ja gesagt.", "Ich kann später dort arbeiten."]],
    ["Ich habe einen neuen Chef bekommen.", "Das Essen im Betrieb war schlecht."],
    "„Chef“ und „Mittagessen“ kommen in den Texten vor, aber die übrigen Aussagen stehen dort nicht."),
  paare("L2", "Reisende schreiben in das Gästebuch von Scriptoria. Welche Aussage passt? Zwei Aussagen bleiben übrig.",
    [["Der Weg durch den Wald war dunkel. Zum Glück hatte ich eine Laterne dabei.", "Ich war gut vorbereitet."], ["Ich wollte mit dem Schiff kommen. Aber der Sturm war zu stark, und alle Schiffe blieben im Hafen.", "Das Wetter hat meinen Plan geändert."], ["Am Abend saßen wir am Feuer. Jeder erzählte eine Geschichte aus seinem Land.", "Ich habe viel von anderen erfahren."]],
    ["Ich bin in der Nacht gesegelt.", "Ich habe im Wald meine Laterne verloren."],
    "Eine Laterne dabeihaben = gut vorbereitet sein. Sturm = Wetter. Geschichten hören = etwas von anderen erfahren."),
  paare("L2", "Azubis schreiben über ihren Alltag. Welche Aussage passt zu welchem Abschnitt? Zwei Aussagen bleiben übrig.",
    [["Nach acht Stunden im Laden taten mir die Füße weh. Jetzt trage ich bequeme Schuhe.", "Ich habe eine Lösung für mein Problem gefunden."], ["Eine Kundin war sehr unfreundlich. Ich bin ruhig geblieben, und am Ende hat sie sich entschuldigt.", "Geduld hat mir geholfen."], ["Vor der Prüfung hatte ich große Angst. Aber die Fragen waren leichter als in der Schule.", "Es war einfacher, als ich dachte."]],
    ["Ich habe teure Schuhe verkauft.", "Ich habe mich bei einer Kundin entschuldigt."],
    "Achtung: Die Kundin hat sich entschuldigt, nicht der Azubi."),
  paare("L2", "Junge Leute schreiben über ihre erste eigene Wohnung. Welche Aussage passt? Zwei Aussagen bleiben übrig.",
    [["Die Wohnung ist klein. Aber endlich mache ich die Tür zu und habe meine Ruhe.", "Ich bin gern für mich allein."], ["Die Nachbarn haben mir beim Tragen geholfen. Ohne sie wäre der Schrank noch auf der Straße.", "Andere haben mich unterstützt."], ["Kochen konnte ich nicht. In der ersten Woche gab es jeden Tag Nudeln.", "Ich musste noch etwas lernen."]],
    ["Die Nachbarn sind mir zu laut.", "Ich habe meinen Schrank verkauft."],
    "Beim Tragen helfen = unterstützen. „Ich konnte nicht kochen“ = Ich musste es noch lernen."),

  // L3 Regeln und Hinweise
  stimmt("L3", [["Besucher müssen eigene Sicherheitsschuhe mitbringen.", false], ["Am Arbeitsplatz darf man etwas trinken.", true], ["Mit 17 Jahren darf man noch nicht an der Säge arbeiten.", true], ["Der Meister macht am Abend immer das Licht aus.", false]],
    "Besucher bekommen Schuhe vom Betrieb. Das Licht macht die Person aus, die als letzte geht. „Ab 18“ bedeutet: 17 Jahre reichen nicht.",
    lies("Regeln für die Werkstatt", "• In der Werkstatt tragen alle Sicherheitsschuhe. Besucher bekommen ein Paar von uns.\n• Essen ist nur im Pausenraum erlaubt. Wasser dürfen Sie auch am Arbeitsplatz trinken.\n• Wer als Letzter geht, schaltet die Maschinen und das Licht aus.\n• An der Säge dürfen nur Personen ab 18 Jahren arbeiten.")),
  stimmt("L3", [["Man darf die Spülmaschine jeden Tag benutzen.", false], ["Essen ohne Namen ist nach dem Freitag nicht mehr da.", true], ["Für Kaffee muss man nichts bezahlen.", true], ["Um halb eins können hier alle Mitarbeiter Pause machen.", false]],
    "Die Spülmaschine ist nur für Veranstaltungen da. Von 12 bis 13 Uhr ist der Raum nur für die Auszubildenden.",
    lies("Regeln für den Pausenraum", "• Bitte spülen Sie Ihr Geschirr sofort ab. Die Spülmaschine ist nur für Veranstaltungen da.\n• Wir leeren den Kühlschrank jeden Freitag. Alles, was keinen Namen trägt, werfen wir weg.\n• Kaffee ist für alle kostenlos, Kuchen kostet einen Euro.\n• Zwischen 12 und 13 Uhr ist der Raum nur für die Auszubildenden da.")),
  stimmt("L3", [["Den Ausweis bekommt man erst im Betrieb.", true], ["Wer krank ist, kann einfach eine E-Mail schreiben.", false], ["In der Kantine darf man Fotos machen.", false]],
    "Den Ausweis gibt es am Empfang. „Eine E-Mail reicht nicht“ bedeutet: Man muss anrufen. „Im ganzen Haus“ bedeutet: auch in der Kantine.",
    lies("Hinweise für das Praktikum", "• Kommen Sie am ersten Tag um 8 Uhr zum Empfang. Dort erhalten Sie Ihren Ausweis.\n• Ohne Ausweis öffnen sich die Türen nicht.\n• Sind Sie krank? Rufen Sie vor 8 Uhr an. Eine E-Mail reicht nicht.\n• Fotos sind im ganzen Haus verboten.")),
  stimmt("L3", [["Im Hafen darf man nicht schwimmen.", true], ["Ein Kind mit zwölf Jahren darf allein mit dem Boot fahren.", false], ["Wer zu spät zurückkommt, muss mehr bezahlen.", true], ["Bei rotem Licht müssen die Boote langsam fahren.", false]],
    "Schwimmen darf man nur am Strand. „Unter 14 nur mit einem Erwachsenen“: Ein Kind mit zwölf Jahren darf nicht allein fahren. Bei rotem Licht fährt kein Boot.",
    lies("Regeln für den Hafen von Aurelia", "• Schwimmen ist nur am Strand im Süden erlaubt.\n• Boote können Sie bei uns ausleihen. Kinder unter 14 Jahren fahren nur mit einem Erwachsenen.\n• Bringen Sie das Boot zurück, bevor die Sonne untergeht. Sonst kostet es zwei Münzen extra.\n• Bei rotem Licht am Leuchtturm bleiben alle Boote an Land.")),

  // L4 Informationen im Text
  blatt("L4", [["Die Auszubildenden arbeiten …", ["in verschiedenen Bereichen.", "drei Jahre in der Küche.", "nur am Empfang."]], ["Die Arbeitskleidung …", ["müssen sie selbst sauber halten.", "müssen sie selbst kaufen.", "wäscht das Hotel."]]],
    "„Alle Abteilungen“ = verschiedene Bereiche. Die Kleidung bekommt man vom Hotel, aber waschen muss man sie selbst.",
    lies("Willkommen im Hotel Seeblick", "Ihre Ausbildung dauert drei Jahre. In dieser Zeit lernen Sie alle Abteilungen kennen: zuerst die Küche, danach den Service und den Empfang. Ihre Arbeitskleidung bekommen Sie von uns, waschen müssen Sie sie selbst. Zweimal in der Woche gehen Sie zur Berufsschule. Wenn Sie weit weg wohnen, können Sie günstig ein Zimmer im Haus mieten.")),
  blatt("L4", [["Die Räder kann man …", ["eine Stunde kostenlos benutzen.", "den ganzen Tag kostenlos benutzen.", "beim Hausmeister buchen."]], ["Wenn ein Rad kaputt ist, soll man …", ["jemandem Bescheid sagen.", "es selbst reparieren.", "einen Euro bezahlen."]]],
    "Nur die erste Stunde kostet nichts. Man meldet das kaputte Rad beim Hausmeister, also sagt man ihm Bescheid.",
    lies("Neu: Unsere Firmenräder", "Seit diesem Monat können alle Mitarbeitenden ein Firmenrad leihen. Es stehen zwanzig Räder vor dem Haupteingang. Sie buchen ein Rad in der App und öffnen damit auch das Schloss. Die erste Stunde kostet nichts. Danach zahlen Sie einen Euro pro Stunde. Ist ein Rad kaputt? Dann melden Sie es bitte beim Hausmeister und reparieren Sie es nicht selbst.")),
  blatt("L4", [["Der Kurs ist für Personen, die …", ["schon etwas Deutsch sprechen.", "noch gar kein Deutsch können.", "Deutsch unterrichten möchten."]], ["Die Teilnehmenden bezahlen …", ["nur das Buch.", "die Lehrerin und das Buch.", "gar nichts."]]],
    "Man muss schon einfache Gespräche führen können. Die Lehrerin bezahlt die Firma, das Buch kauft man selbst.",
    lies("Deutschkurs im Betrieb", "Ab März bieten wir einen Deutschkurs an. Er findet dienstags nach der Arbeit statt und dauert neunzig Minuten. Der Kurs ist für Mitarbeitende, die schon einfache Gespräche führen können. Die Firma bezahlt die Lehrerin, das Buch kaufen Sie selbst. Es gibt nur zwölf Plätze. Melden Sie sich deshalb bitte schnell an.")),
  blatt("L4", [["Heute stellt die Werkstatt …", ["weniger Glocken her als früher.", "jede Woche eine Glocke her.", "keine Glocken mehr her."]], ["Besucher können am Samstag …", ["selbst etwas herstellen.", "ohne Anmeldung arbeiten.", "alte Glocken kaufen."]]],
    "Früher eine Glocke in der Woche, heute fünf im Jahr: Das sind weniger. „Selbst formen“ = selbst herstellen.",
    lies("Die Glockenwerkstatt von Aurelia", "In unserer Werkstatt entstehen seit zweihundert Jahren Glocken. Früher goss man hier jede Woche eine Glocke, heute sind es nur noch fünf im Jahr. Dafür repariert die Meisterin viele alte Stücke. Besucher sind am Samstag willkommen. Wer möchte, darf sogar eine kleine Glocke aus Lehm formen. Dafür muss man sich aber vorher anmelden.")),

  // L5 Überschriften
  paare("L5", "Welche Überschrift passt zu welchem Kurs? Zwei Überschriften bleiben übrig.",
    [["Sie möchten sicher vor Kunden sprechen? Wir üben kurze Vorträge und geben Ihnen Tipps gegen die Nervosität.", "Frei reden ohne Angst"], ["Rechnungen, Listen und Tabellen am Computer: Nach diesem Kurs sparen Sie viel Zeit.", "Büroarbeit leicht gemacht"], ["Was tun, wenn sich jemand verletzt? An einem Tag lernen Sie, was zuerst wichtig ist.", "Im Notfall richtig helfen"]],
    ["Computer selbst reparieren", "Kunden am Telefon beraten"],
    "„Computer“ und „Kunden“ stehen in den Texten, aber dort geht es um etwas anderes."),
  paare("L5", "Welche Überschrift passt zu welcher Nachricht? Zwei Überschriften bleiben übrig.",
    [["Der Supermarkt an der Brücke öffnet ab Juni schon um sechs Uhr.", "Früher einkaufen"], ["Die Firma Holm sucht für den Sommer dreißig Aushilfen. Erfahrung ist nicht nötig.", "Ferienjobs für viele"], ["Wer mit dem Rad zur Arbeit kommt, bekommt im Rathaus jetzt ein kostenloses Frühstück.", "Ein Geschenk für Radfahrer"]],
    ["Supermarkt sucht Personal", "Neue Brücke für Fahrräder"],
    "Schon um sechs Uhr = früher. Aushilfen für den Sommer = Ferienjobs. Kostenloses Frühstück = ein Geschenk."),
  paare("L5", "Am Schwarzen Brett im Dorf hängen neue Zettel. Welche Überschrift passt? Zwei Überschriften bleiben übrig.",
    [["Meister Rovan zeigt Ihnen, wie man aus Ton Krüge formt. Bringen Sie alte Kleidung mit!", "Töpfern lernen"], ["Seit gestern ist Bruno weg: braun, ein weißes Ohr, sehr freundlich. Wer hat ihn gesehen?", "Hund gesucht"], ["Am Markttag tanzen und singen wir bis in die Nacht. Kommen Sie alle, es kostet nichts!", "Ein Fest für alle"]],
    ["Kleidung günstig kaufen", "Hund zu verkaufen"],
    "Bruno ist weg, also sucht man ihn. Niemand will ihn verkaufen."),
  paare("L5", "Eine Zeitschrift gibt Tipps für den Beruf. Welche Überschrift passt? Zwei Überschriften bleiben übrig.",
    [["Schreiben Sie am Abend auf, was Sie am nächsten Tag erledigen müssen. So beginnen Sie ohne Stress.", "Den Tag gut planen"], ["Stehen Sie jede Stunde kurz auf. Ein paar Schritte reichen, und der Rücken tut nicht mehr weh.", "Bewegung im Büro"], ["Sie haben etwas nicht verstanden? Dann sagen Sie es. Niemand weiß am Anfang alles.", "Keine Angst vor Fragen"]],
    ["Gesund essen in der Pause", "Den Abend genießen"],
    "Achte auf den ganzen Text: Am Abend macht man hier einen Plan. Um das Genießen geht es nicht."),
];

// ---------- Schreiben ----------

const SCHREIBEN = [
  // S1 Einleitung
  wahl("S1", "Du schreibst über einen Beitrag zum Thema „Arbeiten in den Ferien“. Welcher Satz nennt das Thema?", ["In dem Beitrag geht es um Ferienjobs.", "Der Beitrag hat viele Sätze.", "Meine letzten Ferien waren sehr schön."],
    "Redemittel: In dem Beitrag geht es um … · Der Text handelt von …"),
  luecke("S1", "Im {Forum} der Zeitschrift „Morgenstern“ habe ich einen Beitrag {gelesen}. Das {Thema} ist der Weg zur Arbeit.", ["Bild", "gefahren", "Haus"],
    "So nennst du die Quelle und das Thema: Im Forum … habe ich einen Beitrag gelesen. Das Thema ist …"),
  satz("S1", "Bau den Satz. Er steht in einer Einleitung.", ["In diesem Beitrag", "möchte ich", "über Praktika im Ausland", "schreiben."],
    "Das Verb „möchte“ steht auf Position 2, der Infinitiv „schreiben“ steht am Ende."),
  wahl("S1", "Du schreibst über Stress vor Prüfungen. Welcher Anfang macht die Leser neugierig?", ["Habt ihr auch schon einmal vor einer Prüfung die ganze Nacht nicht geschlafen?", "Dies ist der Anfang von meinem Text.", "Ich muss jetzt einen Text über Prüfungen schreiben."],
    "Eine Frage an die Leser macht neugierig und passt zum Thema."),

  // S2 Wiedergabe
  wahl("S2", "Lena schreibt: „Ich stehe jeden Tag um fünf Uhr auf.“ Welcher Satz gibt das am besten mit eigenen Worten wieder?", ["Lena beginnt ihren Tag sehr früh.", "Lena schreibt, dass sie jeden Tag um fünf Uhr aufsteht.", "Ich stehe jeden Tag um fünf Uhr auf."],
    "Mit „Lena schreibt, dass …“ und dem gleichen Satz hast du fast alles abgeschrieben. Besser sind deine eigenen Wörter."),
  wahl("S2", "Karim schreibt: „Mein Chef hat mir alles geduldig erklärt.“ Welcher Satz gibt das richtig wieder?", ["Karim bekam im Betrieb gute Hilfe.", "Mein Chef war sehr geduldig.", "Karim musste alles allein lernen."],
    "Schreib über Karim mit „er“ oder mit seinem Namen, nicht mit „mein“. Der Sinn muss gleich bleiben."),
  luecke("S2", "Nadia ist der {Meinung}, dass ein Ferienjob sinnvoll ist. Sie {berichtet} von ihrer Arbeit in einem Café. Dort hat {sie} viel gelernt.", ["ich", "Frage", "ihr"],
    "Redemittel: Sie ist der Meinung, dass … · Sie berichtet von …"),
  paare("S2", "Jonas schreibt im Forum. Welcher Satz sagt dasselbe mit anderen Worten? Zwei Sätze bleiben übrig.",
    [["„Ich hatte kaum Freizeit.“", "Er hatte wenig Zeit für sich."], ["„Die Kollegen waren nett.“", "Er fühlte sich im Team wohl."], ["„Der Lohn war niedrig.“", "Er verdiente nicht viel."]],
    ["Er suchte neue Kollegen.", "Er arbeitete nur in der Freizeit."], "So geht eine gute Wiedergabe: andere Wörter, gleicher Sinn."),
  satz("S2", "Bau den Satz. Er gibt einen Text wieder.", ["Der Verfasser", "erzählt,", "dass er", "im Praktikum", "viel gelernt hat."],
    "Nach „dass“ steht das Verb am Ende: … dass er im Praktikum viel gelernt hat."),

  // S3 Erfahrungen
  satz("S3", "Bau den Satz. Erzähl von früher.", ["Vor zwei Jahren", "habe ich", "ein Praktikum", "in einer Bäckerei", "gemacht."],
    "Perfekt: „habe“ steht auf Position 2, das Partizip „gemacht“ steht am Ende.", ["Vor zwei Jahren habe ich in einer Bäckerei ein Praktikum gemacht."]),
  luecke("S3", "{Zuerst} hatte ich Angst vor den Kunden. {Dann} hat mir eine Kollegin geholfen. Am {Ende} wollte ich gar nicht mehr gehen.", ["Nie", "Morgen", "Trotz"],
    "Mit „zuerst“, „dann“ und „am Ende“ versteht man die Reihenfolge."),
  wahl("S3", "Welche Antwort erzählt ausführlich von einer Erfahrung?", ["Im Praktikum habe ich Regale eingeräumt und Kunden beraten. Am Anfang war ich unsicher, aber es wurde jeden Tag besser.", "Ich habe ein Praktikum gemacht. Es war gut und hat mir gefallen.", "Praktika sind für alle jungen Menschen sehr wichtig, denn man lernt dort den Beruf kennen."],
    "Ausführlich heißt: Was hast du genau gemacht, und wie hast du dich gefühlt? Der dritte Text ist eine Meinung, keine Erfahrung."),
  { bereich: "S3", typ: "luecke", frage: "Perfekt mit „haben“ oder „sein“? Schreib die richtige Form.",
    text: "Ich {habe} im Lager gearbeitet. Einmal {bin} ich zu spät gekommen. Mein Chef {hat} danach mit mir gesprochen.",
    erklaerung: "„kommen“ ist eine Bewegung, darum: ich bin gekommen. „arbeiten“ und „sprechen“ bilden das Perfekt mit „haben“." },

  // S4 Meinung
  wahl("S4", "„Ich bin für Arbeitskleidung, …“ Welche Fortsetzung ist eine echte Begründung?", ["weil die eigene Kleidung dann sauber bleibt.", "weil ich das wirklich gut finde.", "weil es in vielen Betrieben Arbeitskleidung gibt."],
    "Ein Grund erklärt, welchen Vorteil etwas hat. „Weil ich das gut finde“ sagt nur noch einmal die Meinung."),
  luecke("S4", "Meiner {Meinung} nach sollten Azubis mehr verdienen, {denn} die Mieten sind hoch. {Zum} Beispiel kostet mein Zimmer fast die Hälfte von meinem Lohn.", ["weil", "Frage", "Für"],
    "Nach „denn“ steht das Verb auf Position 2 (die Mieten sind hoch). Nach „weil“ steht es am Ende (weil die Mieten hoch sind)."),
  satz("S4", "Bau den Satz. Sag deine Meinung mit einem Grund.", ["Ich bin dagegen,", "weil", "man zu Hause", "keine Kollegen", "trifft."],
    "Nach „weil“ steht das Verb am Ende.", ["Ich bin dagegen, weil man keine Kollegen zu Hause trifft."]),
  paare("S4", "Welcher Grund passt zu welcher Meinung? Zwei Gründe bleiben übrig.",
    [["Ich fahre lieber mit der Bahn,", "weil ich dort lesen kann."], ["Ich beginne gern früh mit der Arbeit,", "weil ich dann am Nachmittag frei habe."], ["Ich bin für feste Pausen,", "weil man sich dabei erholt."]],
    ["weil der Zug oft Verspätung hat.", "weil niemand gern früh aufsteht."], "Die übrigen Gründe sprechen gegen die Bahn und gegen einen frühen Beginn."),

  // S5 Schluss
  wahl("S5", "Welcher Satz fasst am Ende die Meinung zusammen?", ["Insgesamt finde ich, dass ein Ferienjob viele Vorteile hat.", "Zuerst möchte ich erzählen, wo ich gearbeitet habe.", "Den Beitrag hat eine Schülerin aus Köln geschrieben."],
    "Redemittel: Insgesamt finde ich, dass … · Zusammenfassend kann ich sagen, dass …"),
  wahl("S5", "Du schreibst an eine Firma, die du nicht kennst. Welcher Gruß passt?", ["Mit freundlichen Grüßen", "Liebe Grüße und bis bald", "Tschüss, euer Ali"],
    "An Firmen und Ämter schreibst du „Mit freundlichen Grüßen“. „Liebe Grüße“ passt zu Freunden."),
  luecke("S5", "Zum {Schluss} möchte ich euch fragen: Wie ist eure {Meinung} dazu? Ich {freue} mich auf eure Antworten.", ["Brief", "warte", "Gruß"],
    "So sprichst du am Ende die Leser an. Achtung: sich freuen auf …, aber warten auf … (ohne „mich“)."),
  satz("S5", "Bau den Satz. Er steht am Ende eines Beitrags.", ["Ich würde mich freuen,", "wenn", "ihr", "mir", "schreibt."],
    "Nach „wenn“ steht das Verb am Ende: … wenn ihr mir schreibt."),
];

// ---------- Sprechen ----------

const SPRECHEN = [
  // M1 Über sich sprechen
  wahl("M1", "In der Prüfung fragt man dich: „Was machen Sie in Ihrer Freizeit?“ Welche Antwort ist am besten?", ["Ich spiele gern Fußball, weil ich dabei meine Freunde treffe. Wir trainieren zweimal in der Woche.", "Fußball. Das ist mein Hobby, und das mache ich immer sehr gern.", "Ja, ich habe Freizeit, aber nur am Abend und am Wochenende."],
    "Die beste Antwort nennt ein Hobby, einen Grund und noch eine Information."),
  wahl("M1", "„Erzählen Sie etwas über Ihre Familie.“ Welche Antwort passt am besten?", ["Ich habe zwei Brüder. Der ältere ist Elektriker, der jüngere geht noch zur Schule.", "Meine Familie ist sehr gut. Ich mag meine Familie wirklich.", "Eine Familie ist für alle Menschen sehr wichtig."],
    "Erzähl genau: Wer gehört zu deiner Familie? Was machen diese Personen?"),
  luecke("M1", "Ich komme {aus} Syrien und wohne {seit} drei Jahren in Deutschland. {Später} möchte ich als Pfleger arbeiten.", ["vor", "von", "Gestern"],
    "„seit drei Jahren“ = Es hat vor drei Jahren begonnen und dauert noch an."),
  satz("M1", "Bau den Satz. Sprich über deine Pläne.", ["In fünf Jahren", "möchte ich", "eine eigene Werkstatt", "haben."],
    "„möchte“ steht auf Position 2, der Infinitiv „haben“ steht am Ende."),

  // M2 Nachfragen und reagieren
  wahl("M2", "Du hast eine Frage nicht verstanden. Was sagst du?", ["Entschuldigung, könnten Sie das bitte noch einmal sagen?", "Was? Sprechen Sie doch endlich lauter!", "Das weiß ich nicht. Die nächste Frage, bitte."],
    "Höflich nachfragen ist erlaubt und zeigt, dass du ein Gespräch führen kannst."),
  wahl("M2", "Du brauchst kurz Zeit zum Nachdenken. Was sagst du?", ["Das ist eine interessante Frage. Da muss ich kurz überlegen.", "Dazu möchte ich nichts sagen.", "Bitte stellen Sie mir eine andere Frage."],
    "Mit so einem Satz gewinnst du Zeit, und das Gespräch geht weiter."),
  paare("M2", "Welche Antwort passt zu welcher Frage? Zwei Antworten bleiben übrig.",
    [["Wie lange dauert Ihre Ausbildung noch?", "Noch zwei Jahre."], ["Wann fangen Sie morgens an?", "Meistens um sieben."], ["Wie kommen Sie zur Arbeit?", "Mit dem Bus."]],
    ["Seit zwei Jahren.", "Um sieben sind wir fertig."], "„Wie lange noch?“ fragt nach der Zukunft. „Seit zwei Jahren“ beginnt in der Vergangenheit."),
  satz("M2", "Bau eine höfliche Frage.", ["Können Sie", "mir", "bitte", "erklären,", "was das bedeutet?"], "Eine höfliche Bitte beginnt oft mit „Können Sie“ oder „Könnten Sie“."),
  wahl("M2", "Dir fehlt das Wort „Schraubenzieher“. Wie hilfst du dir?", ["Ich meine ein Werkzeug. Damit dreht man Schrauben fest.", "Das deutsche Wort dafür habe ich leider vergessen.", "Ich spreche lieber über ein anderes Thema."],
    "Beschreib die Sache: Was ist es? Was macht man damit?"),

  // M3 Beschreiben und präsentieren
  wahl("M3", "Wie beginnst du eine Präsentation am besten?", ["Guten Tag! Ich möchte Ihnen heute meinen Beruf vorstellen. Zuerst spreche ich über meine Aufgaben.", "Guten Tag! Mein Beruf ist sehr gut und macht Spaß. Haben Sie noch Fragen?", "So, ich fange dann jetzt an. Ich weiß aber noch nicht, ob es gut wird."],
    "Begrüßung, Thema und Reihenfolge: So wissen alle, was kommt."),
  luecke("M3", "{Zuerst} stelle ich meinen Betrieb vor. {Danach} erkläre ich meine Aufgaben. Zum {Schluss} sage ich meine Meinung.", ["Gestern", "Thema", "Nie"],
    "Mit diesen Wörtern zeigst du die Reihenfolge in deiner Präsentation."),
  paare("M3", "Was wird hier beschrieben? Zwei Dinge bleiben übrig.",
    [["Damit schneidet man Papier.", "die Schere"], ["Damit misst man, wie lang etwas ist.", "das Maßband"], ["Damit schützt man seine Hände.", "die Handschuhe"]],
    ["der Hammer", "die Schutzbrille"], "So beschreibst du Gegenstände: Damit … man …"),
  satz("M3", "Bau den Satz. Erklär einen Arbeitsablauf.", ["Bevor ich", "die Maschine", "einschalte,", "prüfe ich", "das Kabel."], "Nach dem Nebensatz mit „bevor“ kommt sofort das Verb: … einschalte, prüfe ich …"),

  // M4 Im Gespräch die Meinung sagen
  wahl("M4", "Dein Partner sagt: „Praktika sind verlorene Zeit.“ Wie widersprichst du höflich?", ["Das sehe ich anders. Man lernt dabei zum Beispiel den Alltag im Beruf kennen.", "Das ist totaler Unsinn! Du hast wirklich keine Ahnung.", "Ja, das stimmt. Man lernt dabei wirklich nichts."],
    "Höflich widersprechen: Das sehe ich anders. · Da bin ich anderer Meinung. Danach kommt ein Grund."),
  luecke("M4", "Da {gebe} ich dir recht. Aber man muss auch {daran} denken, {dass} nicht jeder ein Auto hat.", ["weil", "darauf", "habe"],
    "jemandem recht geben = zustimmen · an etwas denken: Ich denke daran, dass …"),
  paare("M4", "Was macht man mit diesem Satz? Zwei Antworten bleiben übrig.",
    [["„Ich bin ganz deiner Meinung.“", "zustimmen"], ["„Da bin ich anderer Meinung.“", "widersprechen"], ["„Wie siehst du das?“", "nach der Meinung fragen"]],
    ["sich entschuldigen", "sich verabschieden"], "Mit diesen drei Sätzen kannst du jede Diskussion führen."),
  satz("M4", "Bau den Satz. Sag deine Meinung.", ["Ich finde,", "dass", "jeder", "einmal", "im Team arbeiten sollte."], "Nach „dass“ steht das Verb „sollte“ ganz am Ende."),
];

export const TRAINING = [...HOEREN, ...LESEN, ...SCHREIBEN, ...SPRECHEN];
