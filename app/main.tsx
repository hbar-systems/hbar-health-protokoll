/**
 * hbar.health — Protokoll (AI-request audit, v1)
 *
 * Displays every AI request the brain served: time, which tool asked, which
 * model answered, the query snippet. Reads the brain's /audit/ai endpoint via
 * the same-origin UI proxy (/api/bf/audit/ai). Server-side + practice-wide.
 */

import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { type Theme, getStoredTheme, storeTheme, colors } from "./theme";
import { type Lang, type Strings, getStoredLang, storeLang, t } from "./i18n";
import "./styles.css";

interface Entry {
  ts?: string;
  endpoint?: string;
  model?: string;
  source?: string;
  permit?: boolean;
  query?: string;
  session_id?: string | null;
}

function sourceName(s: string | undefined, str: Strings): string {
  if (!s) return str.dash;
  return str.sources[s] || s;
}

function formatTs(ts?: string): string {
  if (!ts) return "—";
  // ts is ISO-ish "2026-07-08T00:26:38"
  const [d, t] = ts.split("T");
  if (!d) return ts;
  const [y, mo, day] = d.split("-");
  return `${day}.${mo}.${y}${t ? " · " + t.slice(0, 5) : ""}`;
}

function App() {
  const [theme, setTheme] = useState<Theme>(getStoredTheme);
  const [lang, setLang] = useState<Lang>(getStoredLang);
  const c = colors(theme);
  const s = t(lang);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [errored, setErrored] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleTheme = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    setTheme(next);
    storeTheme(next);
  };

  const toggleLang = () => {
    const next: Lang = lang === "de" ? "en" : "de";
    setLang(next);
    storeLang(next);
  };

  const load = async () => {
    setLoading(true);
    setErrored(false);
    try {
      const r = await fetch("/api/bf/audit/ai?limit=200", { headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      setEntries(Array.isArray(d.entries) ? d.entries : []);
    } catch (e) {
      setErrored(true);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const th: React.CSSProperties = {
    textAlign: "left",
    fontSize: "0.72rem",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: c.muted,
    padding: "0.5rem 0.6rem",
    borderBottom: `1px solid ${c.border}`,
    whiteSpace: "nowrap",
  };
  const td: React.CSSProperties = {
    padding: "0.5rem 0.6rem",
    fontSize: "0.84rem",
    color: c.text,
    borderBottom: `1px solid ${c.border}`,
    verticalAlign: "top",
  };

  return (
    <div style={{ minHeight: "100vh", background: c.bg, color: c.text, padding: "0 1rem" }}>
      <div style={{ maxWidth: 860, margin: "0 auto", paddingTop: "1rem", paddingBottom: "3rem" }}>
        <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.7rem 0", borderBottom: `1px solid ${c.navBorder}`, marginBottom: "1.25rem" }}>
          <span style={{ fontSize: "0.9rem", fontWeight: 700, color: c.brand, letterSpacing: "0.04em" }}>hbar.health · Protokoll</span>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <button type="button" onClick={load} style={{ padding: "0.2rem 0.6rem", fontSize: "0.75rem", fontWeight: 600, border: `1px solid ${c.border}`, borderRadius: 4, background: c.card, color: c.text, cursor: "pointer" }}>
              {loading ? s.loading : s.refresh}
            </button>
            <button type="button" onClick={toggleLang} style={{ padding: "0.2rem 0.55rem", fontSize: "0.75rem", fontWeight: 600, border: `1px solid ${c.border}`, borderRadius: 4, background: "transparent", color: c.muted, cursor: "pointer" }}>
              {lang === "de" ? "DE → EN" : "EN → DE"}
            </button>
            <button type="button" onClick={toggleTheme} style={{ padding: "0.2rem 0.55rem", fontSize: "0.75rem", fontWeight: 600, border: `1px solid ${c.border}`, borderRadius: 4, background: "transparent", color: c.muted, cursor: "pointer" }}>
              {theme === "light" ? "☀ → ☾" : "☾ → ☀"}
            </button>
          </div>
        </nav>

        <p style={{ color: c.muted, fontSize: "0.9rem", lineHeight: 1.55, margin: "0 0 1.25rem 0" }}>
          {s.subtitle}
        </p>

        {errored && (
          <div style={{ padding: "0.85rem 1rem", background: c.overdueBg, borderLeft: `4px solid ${c.overdueText}`, borderRadius: 8, color: c.text, fontSize: "0.9rem" }}>
            {s.errorLoad}
          </div>
        )}

        {entries && entries.length === 0 && !errored && (
          <div style={{ padding: "1rem 1.1rem", background: c.card, border: `1px solid ${c.border}`, borderRadius: 10, color: c.muted, fontSize: "0.9rem" }}>
            {s.empty}
          </div>
        )}

        {entries && entries.length > 0 && (
          <div style={{ background: c.card, border: `1px solid ${c.border}`, borderRadius: 10, padding: "0.4rem 0.6rem", overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th style={th}>{s.colTime}</th>
                  <th style={th}>{s.colTool}</th>
                  <th style={th}>{s.colModel}</th>
                  <th style={th}>{s.colQuery}</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e, i) => (
                  <tr key={i}>
                    <td style={{ ...td, whiteSpace: "nowrap", color: c.muted }}>{formatTs(e.ts)}</td>
                    <td style={{ ...td, fontWeight: 600 }}>{sourceName(e.source, s)}</td>
                    <td style={{ ...td, color: c.muted, whiteSpace: "nowrap" }}>{e.model || s.dash}</td>
                    <td style={{ ...td, color: c.muted, maxWidth: 340 }}>{e.query || s.dash}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p style={{ fontSize: "0.75rem", color: c.muted, marginTop: "1.5rem", lineHeight: 1.55 }}>
          {s.footer}
        </p>
      </div>
    </div>
  );
}

const root = createRoot(document.getElementById("root")!);
root.render(<App />);
