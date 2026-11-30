"use client";
import { useState } from "react";

type ChatState = "open" | "minimized" | "closed";

const SUGGESTIONS = [
  "¿Qué ocurre tras la captura?",
  "¿Cuándo ver al odontólogo?",
  "¿Cómo cepillo a mi hijo?",
  "¿Qué es el odontograma?",
];

export default function DentiFamily() {
  const [state, setState] = useState<ChatState>("closed");
  const [input, setInput] = useState("");

  if (state === "closed") {
    return (
      <button
        className="denti-family-launcher"
        aria-label="Abrir Denti Family"
        onClick={() => setState("open")}
      >
        <DentiIcon />
        <span className="denti-family-launcher-label">Denti</span>
      </button>
    );
  }

  return (
    <div className={`denti-family-widget${state === "minimized" ? " minimized" : ""}`} role="dialog" aria-label="Denti Family — asistente familiar">
      <div className="denti-family-header">
        <div className="denti-family-header-info">
          <DentiIcon size="sm" />
          <div>
            <strong>Denti Family</strong>
            <span>Asistente familiar · demostración</span>
          </div>
        </div>
        <div className="denti-family-header-actions">
          <button aria-label={state === "minimized" ? "Expandir" : "Minimizar"} onClick={() => setState(s => s === "minimized" ? "open" : "minimized")}>
            {state === "minimized" ? "▲" : "▼"}
          </button>
          <button aria-label="Cerrar Denti Family" onClick={() => setState("closed")}>✕</button>
        </div>
      </div>
      {state === "open" && (
        <>
          <div className="denti-family-body">
            <div className="denti-family-bubble assistant">
              <p>Hola, soy <strong>Denti Family</strong>. Puedo ayudarte con dudas sobre el cuidado dental de tus hijos y el uso de DentaIA Kids.</p>
              <p className="denti-family-disclaimer">Esta es una demostración. No proporciona diagnósticos ni consejo clínico real.</p>
            </div>
            <div className="denti-family-suggestions">
              {SUGGESTIONS.map(s => (
                <button key={s} className="denti-family-suggestion" onClick={() => setInput(s)}>{s}</button>
              ))}
            </div>
          </div>
          <form className="denti-family-input-row" onSubmit={e => { e.preventDefault(); setInput(""); }}>
            <input
              className="denti-family-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Escribe una pregunta…"
              aria-label="Mensaje para Denti Family"
              maxLength={300}
            />
            <button type="submit" className="denti-family-send" aria-label="Enviar" disabled={!input.trim()}>→</button>
          </form>
        </>
      )}
    </div>
  );
}

function DentiIcon({ size = "md" }: { size?: "sm" | "md" }) {
  const s = size === "sm" ? 28 : 38;
  return (
    <svg width={s} height={s} viewBox="0 0 130 160" role="img" aria-label="Denti" style={{ flexShrink: 0 }}>
      <path d="M27 21C12 30 13 62 28 84c8 12 4 57 21 59 13 2 13-33 17-41 6 9 5 43 18 41 17-2 13-47 21-59 15-22 16-54 1-63-11-7-25-3-40 3-14-6-28-10-39-3Z" fill="#fff" stroke="#087f8c" strokeWidth="7" strokeLinejoin="round"/>
      <circle cx="48" cy="62" r="5" fill="#102a43"/>
      <circle cx="82" cy="62" r="5" fill="#102a43"/>
      <circle cx="46" cy="77" r="6" fill="#f9d5cf"/>
      <circle cx="85" cy="77" r="6" fill="#f9d5cf"/>
      <path d="M56 78q10 12 20 0" stroke="#102a43" strokeWidth="5" strokeLinecap="round" fill="none"/>
    </svg>
  );
}
