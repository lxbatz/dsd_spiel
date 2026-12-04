// Handlungsbogen „Das Dorffest“: Kapitel und Schritte (nur Daten und Zustand, ohne Oberfläche).
// Nach jedem geretteten Reich öffnet sich das nächste Kapitel. Die Kapitel kommen nacheinander.
// Jeder Schritt gehört zu einer Figur oder einem Ort im Dorf (npc = id des Objekts in welt/dorf.js).

export const KAPITEL = [
  {
    nr: 1, id: "dorffest_1", titel: "Wie Aldric ankam", nach: "lythara_finale", reich: "Lythara",
    schritte: [
      { id: "dorffest_1_hoeren", npc: "aldric", text: "Hör Aldrics Geschichte (Aldric vor dem Rathaus)." },
      { id: "dorffest_1_text", npc: "aldric", text: "Schreib deine eigene Geschichte für das Dorfblatt (Aldric)." },
    ],
  },
  {
    nr: 2, id: "dorffest_2", titel: "Wilmas Ärger mit den Lieferanten", nach: "aurelia_finale", reich: "Aurelia",
    braucht: [["dorf_mimi", "zuerst die Nebenquest „Mimi ist weg!“"]],
    schritte: [
      { id: "dorffest_2_muschel", npc: "wilma", text: "Hör für Wilma die Nachrichten auf dem Muschelfon ab." },
      { id: "dorffest_2_brief", npc: "wilma", text: "Lies mit Wilma den Brief vom Müller." },
      { id: "dorffest_2_anzeige", npc: "katzenkorb", text: "Schreib am Korb am Zaun eine Anzeige für Mimis Kätzchen." },
    ],
  },
  {
    nr: 3, id: "dorffest_3", titel: "Finn kommt aus Lumen zurück", nach: "scriptoria_finale", reich: "Scriptoria",
    braucht: [["dorf_finn", "zuerst die Nebenquest „Finns Geheimnis“"]],
    schritte: [
      { id: "dorffest_3_interview", npc: "finn", text: "Hör mit Finn sein Interview im Radio an." },
      { id: "dorffest_3_beitrag", npc: "finn", text: "Antworte auf Finns Beitrag im Dorfblatt (wie in der Prüfung)." },
    ],
  },
  {
    nr: 4, id: "dorffest_4", titel: "Lina kommt nach Hause", nach: "vocantia_finale", reich: "Vocantia",
    schritte: [
      { id: "dorffest_4_bericht", npc: "lina", text: "Sprich mit Lina neben der Schmiede und lies ihren Bericht." },
      { id: "dorffest_4_gespraech", npc: "borin", text: "Geh mit Lina zu Borin. Hilf ihr bei dem schwierigen Gespräch." },
    ],
  },
  {
    nr: 5, id: "dorffest_5", titel: "Finns Brief an Lina", nach: "vocantia_finale", reich: "Vocantia",
    schritte: [
      { id: "dorffest_5_brief", npc: "finn", text: "Finn ist verliebt. Hilf ihm mit seinem Brief an Lina." },
      { id: "dorffest_5_tratsch", npc: "brunnen", text: "Hör am Brunnen, was die Leute über Finn und Lina sagen." },
      { id: "dorffest_5_einladung", npc: "lina", text: "Sprich mit Lina und schreib eine Einladung zum Fest." },
    ],
  },
  {
    nr: 6, id: "dorffest_6", titel: "Das Dorffest", nach: "schattenzahn_finale", reich: "Schattenzahn",
    schritte: [
      { id: "dorffest_6_szenen", npc: "aldric", text: "Das Fest beginnt! Sprich mit Aldric und hör dich auf dem Fest um." },
      { id: "dorffest_6_fest", npc: "aldric", text: "Hör Aldrics Festrede und feiere mit dem Dorf." },
    ],
  },
];

const e = (z, id) => Boolean(z.erledigt?.[id]);

/** Ist das Kapitel freigeschaltet (Reich gerettet, Kapitel davor fertig, Voraussetzungen erfüllt)? */
export function kapitelOffen(k, z) {
  const i = KAPITEL.indexOf(k);
  if (!e(z, k.nach)) return false;
  if (i > 0 && !e(z, KAPITEL[i - 1].id)) return false;
  return (k.braucht ?? []).every(([id]) => e(z, id));
}

/** Das Kapitel, an dem man gerade arbeitet (offen, aber noch nicht fertig), und sein nächster Schritt – oder null. */
export function festSchritt(z) {
  for (const k of KAPITEL) {
    if (e(z, k.id)) continue;
    if (!kapitelOffen(k, z)) return null;
    const schritt = k.schritte.find((s) => !e(z, s.id));
    return schritt ? { kapitel: k, schritt } : null;
  }
  return null;
}

/** Wartet ein Kapitel nur noch auf eine alte Nebenquest? Dann liefert das den Hinweis dazu. */
export function festWartet(z) {
  for (const k of KAPITEL) {
    if (e(z, k.id)) continue;
    const i = KAPITEL.indexOf(k);
    if (!e(z, k.nach) || (i > 0 && !e(z, KAPITEL[i - 1].id))) return null;
    const fehlt = (k.braucht ?? []).find(([id]) => !e(z, id));
    return fehlt ? { kapitel: k, hinweis: fehlt[1] } : null;
  }
  return null;
}

/** Ist diese Figur gerade dran? (für das blaue Zeichen über dem Kopf) */
export const festDran = (z, npc) => festSchritt(z)?.schritt.npc === npc;

/** Der Festschmuck hängt, sobald das letzte Kapitel offen ist. */
export const festSchmuck = (z) => e(z, "schattenzahn_finale") && e(z, "dorffest_5");

/** Einträge für die Aufgabenliste (Taste Q). */
export function festZiele(z) {
  const liste = [];
  for (const k of KAPITEL) {
    const fertig = e(z, k.id);
    if (!fertig && !kapitelOffen(k, z)) {
      const w = festWartet(z);
      if (w?.kapitel === k) liste.push({ text: `Dorffest, Kapitel ${k.nr} (freiwillig) – ${k.titel}: Mach ${w.hinweis}.`, erledigt: false });
      break;
    }
    const schritt = k.schritte.find((s) => !e(z, s.id));
    liste.push({ text: `Dorffest, Kapitel ${k.nr} (freiwillig) – ${k.titel}${fertig ? "" : `: ${schritt.text}`}`, erledigt: fertig });
    if (!fertig) break;
  }
  return liste;
}
