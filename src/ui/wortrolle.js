// Die Rolle der schwierigen Wörter: Gelehrter Anselm aus Scriptoria steht im Dorf vor dem Rathaus
// und zeigt alle schwierigen Wörter, die im Spiel schon vorgekommen sind (src/inhalte/wortschatz.js).
// Die Liste wächst mit dem Spiel: Jedes schwierige Wort, das in einem Fenster steht, wird eingetragen – ohne Klick.
// Links das Wort, rechts die Erklärung (dieselbe wie auf der Wortkarte im Gespräch).

import { el, zeigen, knopf, fokus } from "./fenster.js";
import { WORTSCHATZ } from "../inhalte/wortschatz.js";
import { zustand, speichern } from "../zustand.js";

const ohneArtikel = (w) => w.replace(/^(der|die|das) /, "");

/** Wie viele Wörter seit dem letzten Blick in die Rolle dazugekommen sind. */
export function neueWoerter(z = zustand) {
  const w = z.woerter ?? { gefunden: [], gesehen: 0 };
  return Math.max(0, w.gefunden.length - (w.gesehen ?? 0));
}

/** Zeigt die Rolle. Liefert ein Promise, das beim Schließen erfüllt wird. */
export function wortrolleZeigen() {
  const w = (zustand.woerter ??= { gefunden: [], gesehen: 0 });
  const bekannt = new Set(WORTSCHATZ.map((e) => e.wort));
  const gefunden = w.gefunden.filter((x) => bekannt.has(x));
  const neu = new Set(w.gefunden.slice(w.gesehen ?? 0));
  const eintraege = WORTSCHATZ.filter((e) => gefunden.includes(e.wort))
    .sort((a, b) => ohneArtikel(a.wort).localeCompare(ohneArtikel(b.wort), "de"));
  const gesamt = WORTSCHATZ.length, anzahl = eintraege.length;

  return new Promise((fertig) => {
    const k = knopf("Rolle schließen", () => {
      w.gesehen = w.gefunden.length;
      speichern();
      fertig();
    });
    zeigen(
      el("h2", {}, "📜 Die Rolle der schwierigen Wörter"),
      el("div", { class: "untertitel" },
        anzahl === gesamt ? `Alle ${gesamt} Wörter gefunden. Die Rolle ist vollständig – Anselm ist stolz auf dich!`
          : anzahl ? `${anzahl} von ${gesamt} Wörtern gefunden. Neue Wörter kommen von selbst dazu, sobald du ihnen im Spiel begegnest.`
          : "Die Rolle ist noch leer. Jedes schwierige Wort, dem du im Spiel begegnest, schreibt Anselm hier auf. In Gesprächen sind diese Wörter unterstrichen."),
      el("div", { class: "wortrolle-fortschritt", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": gesamt, "aria-valuenow": anzahl,
        "aria-label": "Gefundene Wörter" },
        el("div", { style: `width:${(anzahl / gesamt) * 100}%` })),
      anzahl ? el("dl", { class: "wortrolle" },
        eintraege.map((e) => el("div", { class: "wortrolle-zeile" + (neu.has(e.wort) ? " neu" : "") },
          el("dt", {}, e.wort, neu.has(e.wort) ? el("span", { class: "wortrolle-neu" }, "neu") : null),
          el("dd", {}, e.erklaerung)))) : null,
      gesamt > anzahl && anzahl
        ? el("p", { class: "wortrolle-rest" }, `Noch ${gesamt - anzahl} Wörter warten in den Reichen von Eldoria auf dich.`) : null,
      el("div", { class: "knopfleiste" }, k),
    );
    fokus(k);
  });
}
