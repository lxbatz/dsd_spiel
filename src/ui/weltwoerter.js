// Besondere Wörter der Spielwelt (Reiche, Orte, Figuren, Wesen, magische Gegenstände)
// werden in allen Texten kursiv gesetzt. So erkennen Deutschlernende: Das ist ein Name,
// den muss ich nicht im Wörterbuch suchen.
//
// Neue Namen hier eintragen. Gebeugte Formen mit -s, -n, -en, -es (Lyras, Klangperlen)
// werden automatisch mit erkannt; andere Formen (Heiltränke) bitte eigens eintragen.

export const WELTWOERTER = [
  // Reiche und Orte
  "Eldoria", "Lythara", "Aurelia", "Scriptoria", "Vocantia", "Feste Schattenzahn", "Schattenzahn",
  "Dorf der Ankömmlinge", "Inseln der Stimmen", "Turm der Tausend Treppen", "Halle der Tausend Tore",
  "Kammern der Stimmen", "Reich der Tausend Bücher", "Hafenstadt der Glocken", "Bergdorf im Schweigen",
  "Bücherwald", "Agora", "Kalmos", "Lumen",
  // Figuren
  "Aldric", "Halvar", "Wilma", "Borin", "Torvald", "Finn", "Mimi", "Lyra", "Hedda",
  "Orpheon", "Nerea", "Ione", "Talos", "Kassia", "Timon", "Daria", "Ilias", "Daphne", "Kleon", "Fennick", "Pippo",
  "Lirien", "Mara", "Vesna", "Corvin", "Ilka", "Ambros", "Lio", "Anselm",
  "Runa", "Eik", "Brynja", "Sigrun", "Morgrath",
  "Lina", "Rosa", "Jorin", "Bruno", "Ole", "Hilde", "Gerold", "Marta",
  // Wesen und Titel
  "Drachenrichter", "Schweigekönig", "Schweigefuchs", "Schweigefüchse", "Eistroll", "Schattenfürst", "Glockenhüter",
  "Bibliothekar der Schatten", "Torwächter der Quellen", "Wächter des Vergessens", "Endlose Echo", "Zauderer",
  "Hüterin der Bücher",
  // Magische Gegenstände und Orte
  "Sprachsiegel", "Siegelsplitter", "Sprechsiegel", "Stimmkristall", "Zauberspiegel",
  "Rufmuschel", "Stimmenmuschel", "Klangperle", "Muschelfon", "Muschelwelle", "Heiltrank", "Heiltränke",
  "Amulett der Wortschätze", "Buch der Stimmen", "Feder der Klarheit", "Lupe der Buchstaben",
  "Leuchtende Seite", "Leuchtenden Seite", "Leuchtende Seiten", "Leuchtenden Seiten",
  "Rolle der schwierigen Wörter", "Rolle des Beobachters", "Rolle des Chronisten", "Rolle des Erzählers", "Rolle des Fürsprechers", "Rolle der Vollendung",
  "Stimme der ersten Worte", "Stimme des Gesprächs", "Stimme der Dinge", "Stimme der Meinung", "Stimme der Bühne",
  "Ton des Hafens", "Ton des Markts", "Ton des Leuchtturms", "Ton der Werft", "Ton des Turms",
  "Briefbaum", "Baum der Erinnerungen", "Quelle der Echos", "Echo-Stein", "Spiegel der Erinnerung", "Siegeltür",
];

const maskieren = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Längere Namen zuerst, damit „Feste Schattenzahn“ vor „Schattenzahn“ greift
const MUSTER = new RegExp(
  `(?<![\\p{L}\\p{N}-])(?:${[...WELTWOERTER].sort((a, b) => b.length - a.length).map(maskieren).join("|")})(?:s|n|en|es)?(?![\\p{L}\\p{N}])`,
  "gu",
);

// Hier nichts verändern: Eingabefelder, schon Hervorgehobenes, Code, Name der eigenen Figur
const AUSNAHMEN = "input, textarea, select, option, script, style, code, i, em, .weltwort, .kein-weltwort, .erklaerwort, .wortkarte, #hud-name, canvas, svg";

/** Setzt Weltwörter in einem Textknoten kursiv (in <i class="weltwort">). */
function textKnoten(k) {
  const text = k.data;
  MUSTER.lastIndex = 0;
  if (!MUSTER.test(text)) return;
  MUSTER.lastIndex = 0;
  const teile = document.createDocumentFragment();
  let pos = 0;
  for (const m of text.matchAll(MUSTER)) {
    if (m.index > pos) teile.append(text.slice(pos, m.index));
    const i = document.createElement("i");
    i.className = "weltwort";
    i.textContent = m[0];
    teile.append(i);
    pos = m.index + m[0].length;
  }
  if (pos < text.length) teile.append(text.slice(pos));
  k.replaceWith(teile);
}

/** Durchsucht ein Element (und alles darin) nach Weltwörtern. */
export function weltwoerterMarkieren(wurzel) {
  if (!wurzel) return;
  if (wurzel.nodeType === 3) {
    if (wurzel.parentElement && !wurzel.parentElement.closest(AUSNAHMEN)) textKnoten(wurzel);
    return;
  }
  if (wurzel.nodeType !== 1 || wurzel.closest(AUSNAHMEN)) return;
  const gaenger = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest(AUSNAHMEN) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const knoten = [];
  while (gaenger.nextNode()) knoten.push(gaenger.currentNode);
  knoten.forEach(textKnoten);
}

/** Beobachtet die Seite und markiert neue Texte automatisch (Fenster, Hinweise, Meldungen, Kopfleiste). */
export function weltwoerterBeobachten(wurzel = document.body) {
  weltwoerterMarkieren(wurzel);
  let offen = new Set(), geplant = false;
  const beobachter = new MutationObserver((liste) => {
    for (const m of liste) {
      if (m.type === "characterData") offen.add(m.target);
      else m.addedNodes.forEach((n) => offen.add(n));
    }
    if (geplant) return;
    geplant = true;
    queueMicrotask(() => {
      geplant = false;
      for (const m of beobachter.takeRecords()) {
        if (m.type === "characterData") offen.add(m.target); else m.addedNodes.forEach((n) => offen.add(n));
      }
      const jetzt = offen; offen = new Set();
      beobachter.disconnect();             // eigene Änderungen nicht wieder melden
      jetzt.forEach((n) => n.isConnected && weltwoerterMarkieren(n));
      beobachter.observe(wurzel, { childList: true, subtree: true, characterData: true });
    });
  });
  beobachter.observe(wurzel, { childList: true, subtree: true, characterData: true });
}
