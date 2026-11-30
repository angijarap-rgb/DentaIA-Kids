"use client";
import { useRef, useState } from "react";

type Message = { role: "assistant" | "user"; text: string };

const INITIAL_MESSAGES: Message[] = [
  {
    role: "assistant",
    text: "Hola, soy Denti Clinical — tu asistente de apoyo clínico. Puedo ayudarte a consultar protocolos de revisión, referencia por pieza FDI o pautas preventivas por dentición. ¿En qué puedo ayudarte hoy?",
  },
];

const SUGGESTIONS = [
  "¿Qué observar en dentición mixta?",
  "Protocolo de seguimiento pieza 54",
  "Alertas preventivas 6–8 años",
  "¿Cuándo derivar a ortodoncia?",
];

type ChatState = "closed" | "open" | "minimized";

export default function DentiChat() {
  const [state, setState] = useState<ChatState>("closed");
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  function open() { setState("open"); }
  function close() { setState("closed"); }
  function toggleMinimize() { setState(s => s === "minimized" ? "open" : "minimized"); }

  function send(text: string) {
    if (!text.trim()) return;
    setMessages(m => [
      ...m,
      { role: "user", text: text.trim() },
      { role: "assistant", text: "Esta es una demostración sin integración activa. Denti Clinical no tiene acceso a un modelo de IA en este entorno. Cuando esté integrado, podrás consultar protocolos y recibir apoyo clínico contextualizado. Ninguna respuesta aquí constituye consejo médico." },
    ]);
    setInput("");
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  if (state === "closed") {
    return (
      <button
        type="button"
        className="prof-denti-launcher"
        aria-label="Abrir Denti Clinical"
        onClick={open}
        title="Denti Clinical — Asistente"
      >
        <svg width="26" height="26" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M12 8C8.5 8 6 10.7 6 14c0 2.2.6 4.3 1.6 6.2 1.6 3.2 2 8.8 3 14.4.2 1.7 1.4 2.4 2.4 2.4s2.2-.8 2.4-2.4c.4-2 .6-3.4 1.6-3.4s1.2 1.4 1.6 3.4c.2 1.6 1.4 2.4 2.4 2.4s2.2-.7 2.4-2.4c1-5.6 1.4-11.2 3-14.4C27.4 18.3 28 16.2 28 14c0-3.3-2.5-6-6-6-1.8 0-3.4.8-4 1.8-.6-1-2.2-1.8-4-1.8Z" stroke="white" strokeWidth="2.2" fill="none" />
        </svg>
      </button>
    );
  }

  return (
    <div className={["prof-denti-panel", state === "minimized" ? "minimized" : ""].filter(Boolean).join(" ")} role="dialog" aria-label="Denti Clinical">
      <div className="prof-denti-panel-head">
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,.18)", display: "grid", placeItems: "center", flexShrink: 0 }}>
          <svg width="20" height="20" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M12 8C8.5 8 6 10.7 6 14c0 2.2.6 4.3 1.6 6.2 1.6 3.2 2 8.8 3 14.4.2 1.7 1.4 2.4 2.4 2.4s2.2-.8 2.4-2.4c.4-2 .6-3.4 1.6-3.4s1.2 1.4 1.6 3.4c.2 1.6 1.4 2.4 2.4 2.4s2.2-.7 2.4-2.4c1-5.6 1.4-11.2 3-14.4C27.4 18.3 28 16.2 28 14c0-3.3-2.5-6-6-6-1.8 0-3.4.8-4 1.8-.6-1-2.2-1.8-4-1.8Z" stroke="white" strokeWidth="2.2" fill="none" />
          </svg>
        </div>
        <div>
          <h3>Denti Clinical</h3>
          <p>Apoyo clínico · Sin integración activa</p>
        </div>
        <div className="prof-denti-panel-head-actions">
          <button type="button" onClick={toggleMinimize} aria-label={state === "minimized" ? "Expandir" : "Minimizar"}>{state === "minimized" ? "▲" : "▼"}</button>
          <button type="button" onClick={close} aria-label="Cerrar">✕</button>
        </div>
      </div>

      <div className="prof-denti-messages" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`prof-denti-message ${m.role}`}>{m.text}</div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="prof-denti-chips">
        {SUGGESTIONS.map(s => (
          <button key={s} type="button" className="prof-denti-chip" onClick={() => send(s)}>{s}</button>
        ))}
      </div>

      <div className="prof-denti-input-row">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
          placeholder="Escribe tu consulta clínica…"
          aria-label="Consulta a Denti Clinical"
          maxLength={300}
        />
        <button type="button" onClick={() => send(input)} aria-label="Enviar">→</button>
      </div>
    </div>
  );
}
