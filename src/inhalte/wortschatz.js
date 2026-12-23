// Schwierige Wörter aus der Spielgeschichte. In Gesprächen (Dialogfenster) sind sie unterstrichen.
// Wer darauf klickt oder tippt, sieht eine kurze Erklärung in einfachem Deutsch (Niveau A2).
//
// Nur Wörter aus der Geschichte, nicht aus den Prüfungsaufgaben: In den Aufgaben gibt es keine Hilfe.
// Namen der Spielwelt (Eldoria, Morgrath, Sprachsiegel …) stehen in src/ui/weltwoerter.js und werden nicht erklärt.
//
// Format: { formen: [alle Formen, die im Text vorkommen], wort: Grundform mit Artikel, erklaerung }
// Großgeschriebene Formen am Satzanfang (z. B. „Flackert“) werden automatisch mit erkannt.

export const WORTSCHATZ = [
  // Orte und Gebäude
  { formen: ["Abgrund", "Abgrunds"], wort: "der Abgrund", erklaerung: "ein sehr tiefes Loch im Boden oder zwischen Felsen. Wer hineinfällt, fällt sehr tief." },
  { formen: ["Bankettsaal"], wort: "der Bankettsaal", erklaerung: "ein großer, schöner Raum in einem Schloss. Dort essen und feiern viele Gäste zusammen." },
  { formen: ["Dickicht"], wort: "das Dickicht", erklaerung: "ein Ort im Wald, an dem sehr viele Pflanzen und Büsche dicht zusammen wachsen. Man kommt kaum durch." },
  { formen: ["Fallgitter"], wort: "das Fallgitter", erklaerung: "ein schweres Tor aus Eisenstangen an einer Burg. Es fällt von oben herunter und schließt den Eingang." },
  { formen: ["Gemächer"], wort: "die Gemächer (Plural)", erklaerung: "die privaten Zimmer von reichen oder wichtigen Personen, zum Beispiel in einer Burg." },
  { formen: ["Gipfel", "Gipfels"], wort: "der Gipfel", erklaerung: "der höchste Punkt von einem Berg." },
  { formen: ["Grotte"], wort: "die Grotte", erklaerung: "eine kleine Höhle, oft am Wasser oder im Felsen." },
  { formen: ["Hafenbecken"], wort: "das Hafenbecken", erklaerung: "das Wasser im Hafen, in dem die Schiffe liegen." },
  { formen: ["Helling"], wort: "die Helling", erklaerung: "eine schräge Fläche in der Werft. Dort baut man ein Schiff, und dann rutscht es ins Wasser." },
  { formen: ["Katakomben"], wort: "die Katakomben (Plural)", erklaerung: "alte Gänge und Räume tief unter der Erde, oft dunkel und kalt." },
  { formen: ["Kaverne"], wort: "die Kaverne", erklaerung: "eine sehr große Höhle tief im Berg." },
  { formen: ["Landzunge"], wort: "die Landzunge", erklaerung: "ein schmales Stück Land, das weit ins Meer hineingeht." },
  { formen: ["Lavasee"], wort: "der Lavasee", erklaerung: "ein See aus heißem, flüssigem Stein (Lava) in einem Vulkan." },
  { formen: ["Leuchtturm", "Leuchtturms"], wort: "der Leuchtturm", erklaerung: "ein hoher Turm am Meer mit einem starken Licht. Das Licht zeigt den Schiffen in der Nacht den Weg." },
  { formen: ["Observatorium"], wort: "das Observatorium", erklaerung: "ein Gebäude mit großen Fernrohren. Von dort schaut man die Sterne an." },
  { formen: ["Pflaster"], wort: "das Pflaster", erklaerung: "hier: die Steine auf einer Straße oder einem Platz." },
  { formen: ["Schmiede"], wort: "die Schmiede", erklaerung: "die Werkstatt von einem Schmied. Dort macht man aus heißem Eisen Werkzeuge." },
  { formen: ["Thron"], wort: "der Thron", erklaerung: "der große, wertvolle Stuhl von einem König oder einer Königin." },
  { formen: ["Waffenkammer"], wort: "die Waffenkammer", erklaerung: "ein Raum in einer Burg. Dort liegen Schwerter, Schilde und andere Waffen." },
  { formen: ["Werft"], wort: "die Werft", erklaerung: "ein Ort am Wasser, an dem man Schiffe und Boote baut oder repariert." },

  // Dinge
  { formen: ["Amboss"], wort: "der Amboss", erklaerung: "ein schwerer Block aus Eisen. Der Schmied legt heißes Metall darauf und schlägt mit dem Hammer darauf." },
  { formen: ["Artefakt"], wort: "das Artefakt", erklaerung: "ein sehr alter Gegenstand, den Menschen früher gemacht haben. Er ist oft wertvoll oder geheimnisvoll." },
  { formen: ["Bernstein"], wort: "der Bernstein", erklaerung: "ein gelb-brauner, warmer Stein. Er ist aus sehr altem Baumharz entstanden." },
  { formen: ["Brosche"], wort: "die Brosche", erklaerung: "ein kleiner Schmuck, den man an die Kleidung steckt." },
  { formen: ["Fernrohr"], wort: "das Fernrohr", erklaerung: "ein Rohr mit Gläsern. Damit sieht man Dinge, die sehr weit weg sind, ganz nah." },
  { formen: ["Glocke", "Glocken"], wort: "die Glocke", erklaerung: "ein Gegenstand aus Metall, der laut klingt, wenn man ihn bewegt oder anschlägt – zum Beispiel in einem Kirchturm." },
  { formen: ["Hörrohr"], wort: "das Hörrohr", erklaerung: "ein Rohr, das man ans Ohr hält. Damit hört man leise Töne besser." },
  { formen: ["Klinge"], wort: "die Klinge", erklaerung: "der scharfe Teil von einem Messer oder Schwert." },
  { formen: ["Laterne", "Laternen"], wort: "die Laterne", erklaerung: "eine Lampe, die man tragen oder aufhängen kann. Früher brannte darin eine Kerze oder Öl." },
  { formen: ["Messing"], wort: "das Messing", erklaerung: "ein gelbes, glänzendes Metall. Es sieht ein bisschen aus wie Gold." },
  { formen: ["Pergament"], wort: "das Pergament", erklaerung: "ein altes Material zum Schreiben, aus Tierhaut gemacht. Man benutzte es, bevor es Papier gab." },
  { formen: ["Rüstung"], wort: "die Rüstung", erklaerung: "harte Kleidung aus Metall. Ritter trugen sie im Kampf, damit sie nicht verletzt wurden." },
  { formen: ["Schriftrolle", "Schriftrollen"], wort: "die Schriftrolle", erklaerung: "ein langes Blatt (oft Pergament) mit Text, das man zu einer Rolle aufrollt." },
  { formen: ["Siegel", "Siegels"], wort: "das Siegel", erklaerung: "ein besonderes Zeichen, zum Beispiel aus Wachs. Es zeigt: Das ist echt und wichtig. In Eldoria hat das Siegel eine große Kraft." },
  { formen: ["Streitkolben"], wort: "der Streitkolben", erklaerung: "eine alte Waffe: ein Stock mit einem schweren Kopf aus Metall." },
  { formen: ["Zange"], wort: "die Zange", erklaerung: "ein Werkzeug, mit dem man etwas festhält, zieht oder biegt." },

  // Personen und Wesen
  { formen: ["Burgherren"], wort: "der Burgherr", erklaerung: "der Mann, dem eine Burg gehört und der dort bestimmt." },
  { formen: ["Gesindes"], wort: "das Gesinde", erklaerung: "früher: die Diener und Arbeiter, die in einer Burg oder auf einem Hof gearbeitet haben." },
  { formen: ["Hirte"], wort: "der Hirte", erklaerung: "ein Mann, der auf Tiere aufpasst, zum Beispiel auf Schafe auf der Weide." },
  { formen: ["Lehrling", "Lehrlinge", "Lehrlings"], wort: "der Lehrling", erklaerung: "ein altes Wort für: Auszubildender. Ein Lehrling lernt einen Beruf bei einem Meister." },
  { formen: ["Mentor", "Mentorin", "Mentoren"], wort: "der Mentor / die Mentorin", erklaerung: "eine erfahrene Person, die einem jüngeren Menschen hilft und gute Tipps gibt." },
  { formen: ["Schmied"], wort: "der Schmied", erklaerung: "ein Handwerker. Er macht aus heißem Eisen Werkzeuge, Hufeisen oder Schwerter." },
  { formen: ["Späher"], wort: "der Späher", erklaerung: "eine Person, die heimlich beobachtet und dann berichtet, was sie gesehen hat." },
  { formen: ["Ungeheuer"], wort: "das Ungeheuer", erklaerung: "ein großes, gefährliches Tier oder Wesen, vor dem man Angst hat." },
  { formen: ["Wächter", "Wächters"], wort: "der Wächter", erklaerung: "eine Person (oder ein Wesen), die auf etwas aufpasst und es schützt." },

  // Natur und Wetter
  { formen: ["Ascheregen"], wort: "der Ascheregen", erklaerung: "graue Asche aus einem Vulkan, die wie Regen vom Himmel fällt." },
  { formen: ["Nebel", "Nebels"], wort: "der Nebel", erklaerung: "eine graue Wolke direkt über dem Boden. Im Nebel kann man nicht weit sehen." },
  { formen: ["Raureif"], wort: "der Raureif", erklaerung: "dünnes, weißes Eis auf Pflanzen und Dingen, wenn es sehr kalt ist." },
  { formen: ["Weide"], wort: "die Weide", erklaerung: "eine Wiese, auf der Kühe, Pferde oder Schafe Gras fressen." },

  // Geschichte und Gefühle
  { formen: ["Chroniken"], wort: "die Chronik", erklaerung: "ein Buch, in dem wichtige Ereignisse in der richtigen Reihenfolge aufgeschrieben sind." },
  { formen: ["Harmonie"], wort: "die Harmonie", erklaerung: "wenn alle gut und friedlich zusammenleben, ohne Streit." },
  { formen: ["Missverständnis", "Missverständnisse", "Missverständnissen"], wort: "das Missverständnis", erklaerung: "Jemand versteht etwas falsch, weil es nicht klar gesagt oder nicht richtig gehört wurde." },
  { formen: ["Volk", "Volkes", "Völker", "Völkern"], wort: "das Volk", erklaerung: "alle Menschen, die zusammen in einem Land oder Reich leben." },
  { formen: ["Verschleierer"], wort: "der Verschleierer", erklaerung: "jemand, der Dinge versteckt oder unklar macht, sodass man sie nicht mehr richtig sehen oder verstehen kann. „Schleier“ = ein dünnes Tuch vor dem Gesicht." },
  { formen: ["Fluch"], wort: "der Fluch", erklaerung: "böse Worte, die (im Märchen) etwas Schlimmes passieren lassen." },
  { formen: ["Grollen"], wort: "das Grollen", erklaerung: "ein tiefes, dunkles Geräusch, wie von Donner oder einem Vulkan." },
  { formen: ["Prophezeiung"], wort: "die Prophezeiung", erklaerung: "eine alte Aussage darüber, was in der Zukunft passieren wird." },
  { formen: ["Tratsch"], wort: "der Tratsch", erklaerung: "wenn Leute über andere Leute reden – oft über Dinge, die nicht wichtig oder nicht sicher sind." },
  { formen: ["Verständigung"], wort: "die Verständigung", erklaerung: "wenn Menschen miteinander sprechen und sich gut verstehen." },

  // Verben
  { formen: ["ächzt", "ächzen"], wort: "ächzen", erklaerung: "ein langes, leidendes Geräusch machen – wie altes Holz, das gleich bricht." },
  { formen: ["brodelt", "brodeln"], wort: "brodeln", erklaerung: "sich heftig bewegen und Blasen machen, wie sehr heißes Wasser oder Lava." },
  { formen: ["flackert", "flackern"], wort: "flackern", erklaerung: "unruhig leuchten: Das Licht wird schnell heller und dunkler." },
  { formen: ["gebebt", "bebt", "beben"], wort: "beben", erklaerung: "stark zittern. Wenn die Erde bebt, ist das ein Erdbeben." },
  { formen: ["knistert", "knistern"], wort: "knistern", erklaerung: "leise, kurze Geräusche machen, wie brennendes Holz im Feuer oder Papier." },
  { formen: ["meistert", "meistern", "gemeistert", "meisterst"], wort: "meistern", erklaerung: "etwas Schwieriges gut schaffen." },
  { formen: ["rasselt", "rasseln", "Rasseln"], wort: "rasseln", erklaerung: "ein lautes Geräusch machen, wie schwere Ketten aus Metall." },
  { formen: ["schimmert", "schimmern"], wort: "schimmern", erklaerung: "schwach und weich leuchten." },
  { formen: ["taumelt", "taumeln"], wort: "taumeln", erklaerung: "unsicher gehen und fast umfallen." },
  { formen: ["verblasst", "verblassen"], wort: "verblassen", erklaerung: "langsam weniger hell oder weniger farbig werden, bis man es kaum noch sieht." },
  { formen: ["verschanzt"], wort: "sich verschanzen", erklaerung: "sich an einem sicheren Ort verstecken, damit niemand herankommt." },
  { formen: ["versperrt", "versperren"], wort: "versperren", erklaerung: "einen Weg zumachen, sodass niemand mehr durchkommt." },
  { formen: ["zerschlug", "zerschlagen"], wort: "zerschlagen", erklaerung: "etwas mit Kraft kaputt machen, sodass es in Stücke bricht." },

  // Adjektive
  { formen: ["beunruhigende", "beunruhigend"], wort: "beunruhigend", erklaerung: "so, dass man sich Sorgen macht." },
  { formen: ["erbärmlich"], wort: "erbärmlich", erklaerung: "sehr schwach und schlecht (ein Wort, mit dem man jemanden beleidigt)." },
  { formen: ["feuerspeienden", "feuerspeiend"], wort: "feuerspeiend", erklaerung: "so, dass Feuer herauskommt – wie bei einem Drachen oder einem Vulkan." },
  { formen: ["knarrend"], wort: "knarrend", erklaerung: "mit einem lauten, quietschenden Geräusch, wie eine alte Holztür." },
  { formen: ["schwefelige", "schwefelig"], wort: "schwefelig", erklaerung: "so, dass es nach Schwefel riecht – wie faule Eier. So riecht die Luft an einem Vulkan." },
  { formen: ["schüchtern"], wort: "schüchtern", erklaerung: "so, dass man Angst hat, mit fremden Menschen zu sprechen." },
  { formen: ["zerfetztem", "zerfetzt"], wort: "zerfetzt", erklaerung: "in viele Stücke gerissen." },
  { formen: ["zornig"], wort: "zornig", erklaerung: "sehr wütend." },
];

/**
 * Damit die Rolle der schwierigen Wörter immer voll werden kann: Wer diesen Schritt geschafft hat, bekommt die Wörter
 * aus diesem Teil der Geschichte auf jeden Fall. Manche stehen nur in Texten, die man leicht verpasst (übersprungenes
 * Intro, Portal, Aufgeben im Endkampf), und ältere Spielstände haben viele Gespräche schon hinter sich.
 * Jedes neue Wort bitte hier eintragen. „Tratsch“ gehört zu einem freiwilligen Kapitel des Dorffests.
 */
export const SPAETESTENS = {
  dorf_heldenpass: ["die Chronik", "die Harmonie", "das Missverständnis", "das Volk", "der Verschleierer", "der Fluch", "die Prophezeiung", "die Verständigung", "zerschlagen", "meistern", "das Siegel"],
  dorf_abschluss: ["das Artefakt", "die Schmiede", "der Schmied", "schüchtern"],
  lythara_finale: ["der Abgrund", "der Bankettsaal", "die Gemächer (Plural)", "das Observatorium", "die Waffenkammer", "der Burgherr", "das Gesinde", "das Fernrohr", "das Pergament", "die Schriftrolle", "der Wächter", "die Klinge", "schimmern"],
  aurelia_finale: ["das Hafenbecken", "die Helling", "die Landzunge", "der Leuchtturm", "das Pflaster", "die Werft", "die Glocke", "das Hörrohr", "das Messing", "das Grollen", "verblassen", "zornig"],
  scriptoria_finale: ["das Dickicht", "die Brosche", "die Laterne", "der Nebel", "das Ungeheuer", "versperren", "knarrend", "der Lehrling"],
  vocantia_finale: ["der Gipfel", "der Thron", "der Bernstein", "die Zange", "der Amboss", "der Hirte", "der Raureif", "die Weide", "knistern", "die Rüstung"],
  schattenzahn_finale: ["das Fallgitter", "die Grotte", "die Katakomben (Plural)", "die Kaverne", "der Lavasee", "der Mentor / die Mentorin", "der Späher", "der Ascheregen", "der Streitkolben", "ächzen", "brodeln", "flackern", "beben", "rasseln", "taumeln", "sich verschanzen", "beunruhigend", "erbärmlich", "feuerspeiend", "schwefelig", "zerfetzt"],
  dorffest_5_tratsch: ["der Tratsch"],
};
