"use client";
import { useState } from "react";
import { Alert, Avatar, Badge, Button, Card } from "@/design-system/components";
import {
  appointmentTypeLabel, appointmentModality,
  type AgendaView, type AppointmentRequest, type ProfView,
} from "../model";

type Props = {
  appointments: AppointmentRequest[];
  onConfirm: (id: string) => void;
  go: (v: ProfView) => void;
};

const DAYS_ES = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MONTHS_ES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const DAY_HOURS = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function getMonday(d: Date) {
  const copy = new Date(d);
  const day = copy.getDay();
  const diff = (day === 0 ? -6 : 1 - day);
  copy.setDate(copy.getDate() + diff);
  return copy;
}

function aptsForDay(apts: AppointmentRequest[], dateStr: string) {
  return apts.filter(a => a.requestedDate === dateStr);
}

function AptChip({ a, compact }: { a: AppointmentRequest; compact?: boolean }) {
  const isUrgent = a.type === "emergency";
  const className = ["prof-cal-apt", isUrgent ? "urgent" : a.status === "pending" ? "pending" : ""].filter(Boolean).join(" ");
  return <div className={className} title={`${a.patientAlias} · ${appointmentTypeLabel[a.type]} · ${a.requestedTime ?? ""}`}>{compact ? a.patientAlias.split(" ")[0] : `${a.requestedTime ?? ""} ${a.patientAlias}`}</div>;
}

function MonthView({ appointments, currentDate, onSelect }: { appointments: AppointmentRequest[]; currentDate: Date; onSelect: (d: string) => void }) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const today = isoDate(new Date());

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [];

  for (let i = 0; i < startOffset; i++) {
    cells.push(new Date(year, month, -startOffset + i + 1));
  }
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) {
    const last = cells[cells.length - 1]!;
    cells.push(new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1));
  }

  return (
    <>
      <div className="prof-cal-month-label">
        {DAYS_ES.map(d => <span key={d}>{d}</span>)}
      </div>
      <div className="prof-cal-month-grid">
        {cells.map((d, i) => {
          if (!d) return <div key={i} className="prof-cal-day other-month" />;
          const str = isoDate(d);
          const apts = aptsForDay(appointments, str);
          const isCurrentMonth = d.getMonth() === month;
          return (
            <div key={i} className={["prof-cal-day", str === today ? "today" : "", !isCurrentMonth ? "other-month" : ""].filter(Boolean).join(" ")} onClick={() => onSelect(str)} style={{ cursor: "pointer" }}>
              <div className="prof-cal-day-num">{d.getDate()}</div>
              {apts.slice(0, 2).map(a => <AptChip key={a.id} a={a} compact />)}
              {apts.length > 2 && <div className="prof-cal-apt" style={{ background: "#e8eef2", color: "var(--kids-text-secondary)" }}>+{apts.length - 2}</div>}
            </div>
          );
        })}
      </div>
    </>
  );
}

function WeekView({ appointments, currentDate }: { appointments: AppointmentRequest[]; currentDate: Date }) {
  const monday = getMonday(currentDate);
  const today = isoDate(new Date());
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(d.getDate() + i);
    return d;
  });

  return (
    <div className="prof-cal-week-grid">
      {days.map((d, i) => {
        const str = isoDate(d);
        const apts = aptsForDay(appointments, str);
        return (
          <div key={i} className={["prof-cal-week-col", str === today ? "today" : ""].filter(Boolean).join(" ")}>
            <div className="prof-cal-week-col-head">{DAYS_ES[i]}<br />{d.getDate()}</div>
            <div className="prof-cal-week-apts">
              {apts.length === 0 ? <span style={{ fontSize: ".7rem", color: "var(--kids-text-secondary)", padding: "4px 2px" }}>–</span> : apts.map(a => (
                <div key={a.id} className={["prof-cal-week-apt", a.type === "emergency" ? "urgent" : ""].filter(Boolean).join(" ")}>
                  <div style={{ fontWeight: 800, fontSize: ".75rem" }}>{a.requestedTime ?? "–"}</div>
                  <div style={{ fontSize: ".72rem" }}>{a.patientAlias}</div>
                  <div style={{ fontSize: ".68rem", color: "var(--kids-text-secondary)" }}>{appointmentModality[a.type]}</div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DayView({ appointments, currentDate }: { appointments: AppointmentRequest[]; currentDate: Date }) {
  const str = isoDate(currentDate);
  const apts = aptsForDay(appointments, str);

  return (
    <div className="prof-cal-day-view">
      {DAY_HOURS.map(hour => {
        const slotApts = apts.filter(a => a.requestedTime && a.requestedTime.startsWith(hour.slice(0, 2)));
        return (
          <div key={hour} className="prof-cal-day-slot">
            <div className="prof-cal-day-time">{hour}</div>
            <div className="prof-cal-day-apts">
              {slotApts.length === 0
                ? <div style={{ height: 28, borderRadius: 6, background: "#f5f9fc", border: "1px dashed #d8e6ed" }} />
                : slotApts.map(a => (
                  <div key={a.id} className={["prof-cal-day-apt", a.type === "emergency" ? "urgent" : ""].filter(Boolean).join(" ")}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <strong style={{ fontSize: ".88rem" }}>{a.patientAlias}</strong>
                      <Badge tone={a.status === "confirmed" ? "success" : a.type === "emergency" ? "error" : "warning"}>{appointmentTypeLabel[a.type]}</Badge>
                      <Badge>{appointmentModality[a.type]}</Badge>
                    </div>
                    <p style={{ margin: "3px 0 0", fontSize: ".8rem" }}>Tutor: {a.guardian}</p>
                  </div>
                ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function FullAgendaScreen({ appointments, onConfirm, go }: Props) {
  const [calView, setCalView] = useState<AgendaView>("month");
  const [currentDate, setCurrentDate] = useState(new Date("2026-11-29"));
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const pending = appointments.filter(a => a.status === "pending");

  function prev() {
    const d = new Date(currentDate);
    if (calView === "month") d.setMonth(d.getMonth() - 1);
    else if (calView === "week") d.setDate(d.getDate() - 7);
    else d.setDate(d.getDate() - 1);
    setCurrentDate(d);
  }

  function next() {
    const d = new Date(currentDate);
    if (calView === "month") d.setMonth(d.getMonth() + 1);
    else if (calView === "week") d.setDate(d.getDate() + 7);
    else d.setDate(d.getDate() + 1);
    setCurrentDate(d);
  }

  function today() { setCurrentDate(new Date("2026-11-29")); }

  function calTitle() {
    if (calView === "month") return `${MONTHS_ES[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    if (calView === "week") {
      const mon = getMonday(currentDate);
      const sun = new Date(mon); sun.setDate(sun.getDate() + 6);
      return `${mon.getDate()} – ${sun.getDate()} ${MONTHS_ES[mon.getMonth()]} ${mon.getFullYear()}`;
    }
    return `${currentDate.getDate()} de ${MONTHS_ES[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  }

  const dayApts = selectedDay ? aptsForDay(appointments, selectedDay) : [];

  return (
    <>
      <header className="prof-section-head">
        <div>
          <span className="prof-eyebrow">AGENDA</span>
          <h1>Agenda profesional</h1>
          <p>{pending.length} solicitud{pending.length !== 1 ? "es" : ""} pendiente{pending.length !== 1 ? "s" : ""} · {appointments.length} citas en total</p>
        </div>
        <Button variant="secondary" onClick={() => go("dashboard")}>← Inicio</Button>
      </header>

      {/* Solicitudes pendientes rápidas */}
      {pending.length > 0 && (
        <Card style={{ marginBottom: 20 }}>
          <span className="prof-eyebrow">SOLICITUDES POR CONFIRMAR</span>
          <div className="prof-list" style={{ marginTop: 10 }}>
            {pending.map(a => (
              <div key={a.id} className="prof-eval-card" style={{ flexWrap: "wrap" }}>
                <Avatar name={a.patientAlias} size="sm" />
                <div style={{ flex: 1, minWidth: 140 }}>
                  <strong>{a.patientAlias}</strong>
                  <small style={{ display: "block", fontSize: ".75rem", color: "var(--kids-text-secondary)" }}>
                    {appointmentTypeLabel[a.type]} · {a.requestedDate} {a.requestedTime ?? ""} · {appointmentModality[a.type]}
                  </small>
                  <small style={{ display: "block", fontSize: ".73rem", color: "var(--kids-text-secondary)" }}>Tutor: {a.guardian}</small>
                </div>
                <Badge tone={a.type === "emergency" ? "error" : "warning"}>{appointmentTypeLabel[a.type]}</Badge>
                <Button onClick={() => onConfirm(a.id)}>Confirmar</Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Calendario */}
      <Card>
        <div className="prof-cal-header">
          <div className="prof-segments" role="group" aria-label="Vista del calendario" style={{ margin: 0 }}>
            {(["month", "week", "day"] as AgendaView[]).map(v => (
              <button key={v} type="button" aria-pressed={calView === v} onClick={() => setCalView(v)}>
                {v === "month" ? "Mes" : v === "week" ? "Semana" : "Día"}
              </button>
            ))}
          </div>
          <strong style={{ flex: 1, fontSize: ".95rem" }}>{calTitle()}</strong>
          <div className="prof-cal-nav">
            <button type="button" onClick={prev} aria-label="Anterior">‹</button>
            <button type="button" onClick={today}>Hoy</button>
            <button type="button" onClick={next} aria-label="Siguiente">›</button>
          </div>
        </div>

        {calView === "month" && (
          <MonthView appointments={appointments} currentDate={currentDate} onSelect={d => { setSelectedDay(d); setCurrentDate(new Date(d + "T12:00:00")); setCalView("day"); }} />
        )}
        {calView === "week" && <WeekView appointments={appointments} currentDate={currentDate} />}
        {calView === "day" && <DayView appointments={appointments} currentDate={currentDate} />}
      </Card>

      {selectedDay && dayApts.length > 0 && calView !== "day" && (
        <Card style={{ marginTop: 16 }}>
          <span className="prof-eyebrow">CITAS DEL {selectedDay}</span>
          <div className="prof-list" style={{ marginTop: 8 }}>
            {dayApts.map(a => (
              <div key={a.id} className="prof-eval-card">
                <Avatar name={a.patientAlias} size="sm" />
                <div style={{ flex: 1 }}>
                  <strong>{a.patientAlias}</strong>
                  <small style={{ display: "block", fontSize: ".75rem" }}>{appointmentTypeLabel[a.type]} · {a.requestedTime ?? "–"} · {appointmentModality[a.type]}</small>
                </div>
                <Badge tone={a.status === "confirmed" ? "success" : a.type === "emergency" ? "error" : "warning"}>
                  {a.status === "confirmed" ? "Confirmada" : "Pendiente"}
                </Badge>
                {a.status === "pending" && <Button onClick={() => onConfirm(a.id)}>Confirmar</Button>}
              </div>
            ))}
          </div>
        </Card>
      )}

      <div style={{ marginTop: 16 }}><Alert title="Teleconsulta">La integración de videollamada requiere los servicios de integración pendiente. Esta demo solo muestra el estado visual.</Alert></div>
    </>
  );
}
