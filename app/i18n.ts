/**
 * UI-only i18n for Protokoll (AI-request audit).
 * Only the interface chrome is translated — column headers, friendly tool
 * names, and static copy. Server-returned audit data (timestamps, raw query
 * text, model ids) is left exactly as delivered.
 *
 * STORAGE_KEY is shared across the whole hbar.health app suite so the language
 * choice follows the operator from app to app.
 */

export type Lang = "de" | "en";

const STORAGE_KEY = "hbar-health-lang";

export function getStoredLang(): Lang {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "en") return "en";
  } catch {
    // SSR or blocked localStorage — fall back
  }
  return "de";
}

export function storeLang(lang: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // ignore
  }
}

export interface Strings {
  subtitle: string;
  refresh: string;
  loading: string;
  errorLoad: string;
  empty: string;
  colTime: string;
  colTool: string;
  colModel: string;
  colQuery: string;
  footer: string;
  dash: string;
  // Friendly names for the app ids the audit records as "source".
  sources: Record<string, string>;
}

const de: Strings = {
  subtitle:
    "Jede KI-Anfrage wird protokolliert — Zeitpunkt, Werkzeug, Modell und die Anfrage. Serverseitig auf Ihrem Praxis-Server, praxisweit. Sie sehen jede Anfrage.",
  refresh: "Aktualisieren",
  loading: "Lädt…",
  errorLoad:
    "Protokoll konnte nicht geladen werden. Es ist nur innerhalb des Praxis-Brains verfügbar.",
  empty:
    "Noch keine KI-Anfragen protokolliert. Nutzen Sie ein Werkzeug (z. B. Eingangspost), dann erscheint hier der Eintrag.",
  colTime: "Zeitpunkt",
  colTool: "Werkzeug",
  colModel: "Modell",
  colQuery: "Anfrage",
  footer:
    "Protokolliert werden Zeit, Werkzeug, Modell und ein Ausschnitt der Anfrage (max. 200 Zeichen) — nichts verlässt den Praxis-Server. Version 1: praxisweites Prüfprotokoll.",
  dash: "—",
  sources: {
    "hbar-health-arztbrief": "Arztbrief",
    "hbar-health-letter-ingestion": "Eingangspost",
    "hbar-health-praxiswissen": "Praxis-Wissen",
    "hbar-health-patientenbrief": "Patientenbrief",
    "hbar-health-medikationsabgleich": "Medikationsabgleich",
    "hbar-health-abrechnung": "Abrechnung",
    chat: "Konsil / Chat",
  },
};

const en: Strings = {
  subtitle:
    "Every AI request is logged — time, tool, model and the query. Server-side on your practice server, practice-wide. You see every request.",
  refresh: "Refresh",
  loading: "Loading…",
  errorLoad:
    "The audit log could not be loaded. It is only available inside the practice brain.",
  empty:
    "No AI requests logged yet. Use a tool (e.g. Incoming mail), and the entry will appear here.",
  colTime: "Time",
  colTool: "Tool",
  colModel: "Model",
  colQuery: "Query",
  footer:
    "Logged are time, tool, model and a snippet of the query (max. 200 characters) — nothing leaves the practice server. Version 1: practice-wide audit log.",
  dash: "—",
  sources: {
    "hbar-health-arztbrief": "Doctor’s letter",
    "hbar-health-letter-ingestion": "Incoming mail",
    "hbar-health-praxiswissen": "Practice knowledge",
    "hbar-health-patientenbrief": "Patient letter",
    "hbar-health-medikationsabgleich": "Medication reconciliation",
    "hbar-health-abrechnung": "Billing",
    chat: "Consult / Chat",
  },
};

const strings: Record<Lang, Strings> = { de, en };

export function t(lang: Lang): Strings {
  return strings[lang];
}
