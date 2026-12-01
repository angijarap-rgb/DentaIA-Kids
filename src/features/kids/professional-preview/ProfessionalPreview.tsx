"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Alert, Avatar, Badge, Button, Card, Checkbox, EmptyState, Input, Select, Skeleton, Tabs, Textarea } from "@/design-system/components";
import { DENTITIONS, toothName, type Dentition } from "@/features/kids/dental-model";
import {
  appointmentModality, appointmentTypeLabel, demoMLResult, demoProf, severityLabel, severityTone,
  type ClinicalNoteEntry, type EvaluationItem,
  type PatientRecord, type ProfView, type ProfessionalSnapshot,
} from "./model";
import MLReviewScreen from "./screens/MLReviewScreen";
import FullAgendaScreen from "./screens/FullAgendaScreen";
import AccountScreen from "./screens/AccountScreen";
import DentiChat from "./DentiChat";
import "@/design-system/tokens.css";
import "./professional-preview.css";

const DentalViewer = dynamic(() => import("@/features/kids/DentalViewer"), { ssr: false, loading: () => <Skeleton /> });

/* ── SVG icon helpers (replace Unicode chars for cross-OS consistency) ── */
function IconHome() { return <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 9.5L10 3l7 6.5V17a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M7 18v-5h6v5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/></svg>; }
function IconClipboard() { return <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="4" y="4" width="12" height="13" rx="2" stroke="currentColor" strokeWidth="1.6"/><path d="M7 9h6M7 12h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><path d="M7 3h6a1 1 0 1 1 0 2H7a1 1 0 1 1 0-2Z" fill="currentColor"/></svg>; }
function IconPerson() { return <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="7" r="3.5" stroke="currentColor" strokeWidth="1.6"/><path d="M3 18c0-3.866 3.134-7 7-7s7 3.134 7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>; }
function IconTooth() { return <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M6.5 2C4.5 2 3 3.5 3 5.5c0 1 .3 2 .8 3 .8 1.6 1 4.4 1.5 7.2.1.9.7 1.3 1.2 1.3s1-.4 1.2-1.3c.2-1 .3-1.7.8-1.7s.6.7.8 1.7c.2.9.7 1.3 1.2 1.3s1.1-.4 1.2-1.3c.5-2.8.7-5.6 1.5-7.2.5-1 .8-2 .8-3C14 3.5 12.5 2 10.5 2c-.9 0-1.7.4-2 .9-.4-.5-1.1-.9-2-.9Z" stroke="currentColor" strokeWidth="1.5" fill="none"/></svg>; }
function IconClock() { return <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.6"/><path d="M10 6.5V10l2.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>; }
function IconCalendar() { return <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2.5" y="4.5" width="15" height="13" rx="2" stroke="currentColor" strokeWidth="1.6"/><path d="M2.5 9h15M6.5 2.5v4M13.5 2.5v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>; }

function IconMenu() { return <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>; }
function IconUser() { return <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="7" r="3.5" stroke="currentColor" strokeWidth="1.6"/><path d="M3 18c0-3.866 3.134-7 7-7s7 3.134 7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>; }

const navItems: { id: ProfView; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Inicio", icon: <IconHome /> },
  { id: "evaluaciones", label: "Evaluaciones", icon: <IconClipboard /> },
  { id: "pacientes", label: "Pacientes", icon: <IconPerson /> },
  { id: "odontograma", label: "Odontograma", icon: <IconTooth /> },
  { id: "historial", label: "Historial", icon: <IconClock /> },
  { id: "agenda", label: "Agenda", icon: <IconCalendar /> },
  { id: "cuenta", label: "Mi cuenta", icon: <IconUser /> },
];

const validViews: ProfView[] = [
  "acceso", "verificacion", "dashboard", "pacientes", "expediente",
  "evaluaciones", "revision", "odontograma", "historial", "agenda", "estados", "denti", "cuenta",
];

function Brand({ isPro }: { isPro: boolean }) {
  return (
    <span className="prof-brand">
      <span aria-hidden="true" className="prof-brand-mark">✦</span>
      <strong>DentaIA</strong>
      <span className="prof-brand-pill">{isPro ? "Pro" : "Kids"}</span>
    </span>
  );
}

function SectionHead({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <header className="prof-section-head">
      <div>
        {eyebrow && <span className="prof-eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </header>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
}

function TinyLink({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return <button type="button" className="prof-text-button" onClick={onClick}>{children} <span aria-hidden="true">→</span></button>;
}

export type ConnectedProfessionalProps = {
  userId: string;
  userEmail: string;
  patients: PatientRecord[];
  evaluations: EvaluationItem[];
  onSignOut: () => void;
  onReload: () => void;
  onMarkReviewed?: (captureId: string, note: string) => Promise<void>;
  recordSlot?: (profileId: string) => React.ReactNode;
};

export default function ProfessionalPreview({ connected }: { connected?: ConnectedProfessionalProps }) {
  const [view, setView] = useState<ProfView>("dashboard");
  const [snapshot, setSnapshot] = useState<ProfessionalSnapshot>(() => {
    if (!connected) return demoProf;
    return {
      ...demoProf,
      professional: {
        ...demoProf.professional,
        id: connected.userId,
        name: connected.userEmail.split("@")[0],
        copNumber: "",
        verificationStatus: "verified" as const,
      },
      patients: connected.patients,
      evaluations: connected.evaluations,
      notes: [],
      appointments: [],
    };
  });
  const [patientId, setPatientId] = useState(snapshot.patients[0]?.id ?? "");
  const [evalId, setEvalId] = useState(snapshot.evaluations[0]?.id ?? "");
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isEmpty, setIsEmpty] = useState(false);
  const [showMobileMore, setShowMobileMore] = useState(false);

  // Auto-navigate on first mount when connected
  const mountedProf = useRef(false);
  useEffect(() => {
    if (!connected || mountedProf.current) return;
    mountedProf.current = true;
    if (connected.patients.length === 0) setView("pacientes");

  }, []);

  // Sync when connected data changes
  const prevConnectedRef = useRef(connected);
  useEffect(() => {
    if (connected && connected !== prevConnectedRef.current) {
      prevConnectedRef.current = connected;
      setSnapshot(old => ({
        ...old,
        patients: connected.patients,
        evaluations: connected.evaluations,
      }));
      if (connected.patients.length === 0) setView("pacientes");
    }
  }, [connected]);

  const selectedPatient = snapshot.patients.find(p => p.id === patientId) ?? snapshot.patients[0];
  const selectedEval = snapshot.evaluations.find(e => e.id === evalId) ?? snapshot.evaluations[0];
  const isPro = snapshot.professional.subscription.plan === "pro" && snapshot.professional.subscription.mode !== "inactive";

  useEffect(() => {
    function syncHash() {
      if (connected && connected.patients.length === 0) { setView("pacientes"); return; }
      const target = window.location.hash.slice(1);
      if (validViews.includes(target as ProfView)) setView(target as ProfView);
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [connected]);

  function go(next: ProfView, pId?: string, eId?: string) {
    if (connected && connected.patients.length === 0 && ["expediente", "evaluaciones", "revision", "odontograma", "historial"].includes(next)) {
      setView("pacientes");
      window.location.hash = "pacientes";
      return;
    }
    setNotice(""); setIsLoading(false); setIsError(false); setIsEmpty(false); setShowMobileMore(false);
    if (pId) setPatientId(pId);
    if (eId) setEvalId(eId);
    setView(next);
    window.location.hash = next;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function markReviewed(id: string, notes: Omit<ClinicalNoteEntry, "id" | "date" | "author">[]) {
    if (connected?.onMarkReviewed) {
      const noteText = notes.map(n => n.note).filter(Boolean).join("; ");
      void connected.onMarkReviewed(id, noteText).then(() => {
        connected.onReload();
        setNotice("Revisión guardada.");
        go("expediente");
      }).catch(() => setNotice("No se pudo guardar la revisión. Inténtalo de nuevo."));
    } else {
      setSnapshot(old => ({
        ...old,
        evaluations: old.evaluations.map(e => e.id === id ? { ...e, status: "reviewed" as const, note: "Revisión registrada." } : e),
        notes: [...old.notes, ...notes.map((n, i) => ({ ...n, id: `demo-note-${Date.now()}-${i}`, date: new Date().toISOString().slice(0, 10), author: old.professional.name }))],
      }));
      setNotice("Revisión guardada en memoria. Esta demostración no envía datos al servicio.");
      go("expediente");
    }
  }

  function requestCorrection(id: string, reason: string) {
    setSnapshot(old => ({
      ...old,
      evaluations: old.evaluations.map(e => e.id === id ? { ...e, status: "requires_correction" as const, note: reason } : e),
    }));
    setNotice("Corrección solicitada en memoria. En el servicio real, el tutor recibiría una notificación.");
    go("expediente");
  }

  const pending = snapshot.evaluations.filter(e => e.status === "pending").length;

  return (
    <div className="prof-preview">
      <aside className="prof-sidebar">
        <Link href="/" aria-label="DentaIA Kids · inicio"><Brand isPro={isPro} /></Link>
        <div className="prof-identity">
          <Avatar name={snapshot.professional.name} size="sm" />
          <span>
            <strong>{snapshot.professional.name}</strong>
            <small>{snapshot.professional.specialty}</small>
          </span>
        </div>
        <nav aria-label="Portal profesional">
          <ul>
            {navItems.map(item => (
              <li key={item.id}>
                <button
                  type="button"
                  className={view === item.id ? "active" : ""}
                  aria-current={view === item.id ? "page" : undefined}
                  onClick={() => go(item.id)}
                >
                  {item.icon}
                  {item.label}
                  {item.id === "evaluaciones" && pending > 0 && (
                    <Badge tone="warning">{pending}</Badge>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="prof-sidebar-bottom">
          {connected ? <>
            <strong className="prof-sidebar-email">{connected.userEmail}</strong>
            <button type="button" className="prof-reload-btn" onClick={connected.onReload}>Actualizar accesos</button>
            <button type="button" className="prof-signout-btn" onClick={connected.onSignOut}>Cerrar sesión</button>
          </> : <>
            <Badge tone="warning">DEMO · DATOS SINTÉTICOS</Badge>
            <p>No se guardan ni envían datos clínicos. Revisión profesional obligatoria.</p>
          </>}
        </div>
      </aside>

      <div className="prof-main-wrap">
        <div className="prof-topbar">
          <Brand isPro={isPro} />
          {!connected && <Badge tone="warning">DEMO</Badge>}
        </div>
        <main id="contenido" className="prof-main">
          {notice && <div className="prof-notice"><Alert tone="success" title="Listo">{notice}</Alert></div>}
          {isLoading && <div className="prof-status" role="status"><Skeleton /><Skeleton width="60%" /><p>Cargando…</p><Button onClick={() => setIsLoading(false)}>Volver</Button></div>}
          {isError && <div className="prof-status"><Alert tone="error" title="Error al cargar">Comprueba la conexión. Esta pantalla solo muestra el estado visual.</Alert><Button onClick={() => setIsError(false)}>Reintentar</Button></div>}
          {isEmpty && <EmptyState title="Sin datos disponibles" description="Cuando la integración esté activa, la información aparecerá aquí." action={<Button onClick={() => setIsEmpty(false)}>Volver</Button>} />}
          {!isLoading && !isError && !isEmpty && (
            <>
              {view === "acceso" && <AccessScreen go={go} />}
              {view === "verificacion" && <VerificationScreen prof={snapshot.professional} go={go} />}
              {view === "dashboard" && <DashboardScreen snapshot={snapshot} go={go} />}
              {view === "pacientes" && <PatientsScreen patients={snapshot.patients} selectedId={patientId} go={go} />}
              {view === "expediente" && (connected?.recordSlot && selectedPatient ? connected.recordSlot(selectedPatient.id) : <RecordScreen patient={selectedPatient} snapshot={snapshot} go={go} />)}
              {view === "evaluaciones" && <EvaluationsScreen evaluations={snapshot.evaluations} go={go} setEvalId={setEvalId} />}
              {view === "revision" && (
                selectedEval.status === "pending"
                  ? <MLReviewScreen evaluation={selectedEval} patient={selectedPatient} prof={snapshot.professional} mlResult={demoMLResult} onSubmit={markReviewed} onRequestCorrection={requestCorrection} go={go} />
                  : <RevisionScreen evaluation={selectedEval} patient={selectedPatient} prof={snapshot.professional} onSubmit={markReviewed} onRequestCorrection={requestCorrection} go={go} />
              )}
              {view === "odontograma" && <OdontogramScreen patient={selectedPatient} notes={snapshot.notes} go={go} />}
              {view === "historial" && <HistoryScreen notes={snapshot.notes} patients={snapshot.patients} go={go} />}
              {view === "agenda" && <FullAgendaScreen appointments={snapshot.appointments} onConfirm={id => { setSnapshot(old => ({ ...old, appointments: old.appointments.map(a => a.id === id ? { ...a, status: "confirmed" as const } : a) })); setNotice("Solicitud confirmada en memoria."); }} go={go} />}
              {view === "estados" && <StatesScreen setLoading={setIsLoading} setError={setIsError} setEmpty={setIsEmpty} go={go} />}
              {view === "denti" && <DentiClinicalScreen go={go} />}
              {view === "cuenta" && <AccountScreen prof={snapshot.professional} go={go} />}
            </>
          )}
        </main>
        <DentiChat />
        <nav className="prof-mobile-nav" aria-label="Navegación profesional móvil">
          {navItems.filter(item => ["dashboard", "evaluaciones", "pacientes", "odontograma"].includes(item.id)).map(item => (
            <button type="button" key={item.id} aria-label={item.label} aria-current={view === item.id ? "page" : undefined} onClick={() => go(item.id)}>
              {item.icon}
              <small>{item.label}</small>
            </button>
          ))}
          <button type="button" aria-label="Más opciones" aria-expanded={showMobileMore} onClick={() => setShowMobileMore(o => !o)}>
            <IconMenu /><small>Más</small>
          </button>
          {showMobileMore && (
            <div className="prof-mobile-more">
              <button onClick={() => go("historial")}>Historial</button>
              <button onClick={() => go("agenda")}>Agenda</button>
              <button onClick={() => go("cuenta")}>Mi cuenta</button>
            </div>
          )}
        </nav>
      </div>
    </div>
  );
}

/* ── Acceso ── */
function AccessScreen({ go }: { go: (v: ProfView) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [submitted, setSubmitted] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "register") { setSubmitted(true); return; }
    go("verificacion");
  }

  if (submitted) {
    return (
      <div className="prof-auth">
        <div className="prof-auth-form">
          <span className="prof-eyebrow">REGISTRO ENVIADO</span>
          <h1>Verificación pendiente</h1>
          <p>En el servicio real, el equipo DentaIA revisará tu número COP antes de activar tu cuenta. Esta demostración no envía ningún dato.</p>
          <Alert title="Solo demostración">No se creó ni modificó ninguna cuenta real.</Alert>
          <Button onClick={() => go("verificacion")}>Ver estado de verificación →</Button>
        </div>
        <aside className="prof-auth-aside">
          <span className="prof-tooth" aria-hidden="true">✦</span>
          <h2>Perfil verificado, acceso seguro</h2>
          <p>El Colegio Odontológico del Perú (COP) valida que solo profesionales habilitados accedan a la información de los pacientes.</p>
        </aside>
      </div>
    );
  }

  return (
    <div className="prof-auth">
      <div className="prof-auth-form">
        <span className="prof-eyebrow">{mode === "login" ? "ACCESO PROFESIONAL" : "REGISTRO PROFESIONAL"}</span>
        <h1>{mode === "login" ? "Bienvenida, doctora" : "Crea tu perfil profesional"}</h1>
        <p>Esta pantalla es una demostración. No crea ni consulta cuentas reales.</p>
        <form onSubmit={submit} className="prof-stack">
          {mode === "register" && (
            <>
              <Input label="Nombre completo" name="name" required minLength={4} placeholder="Dra. Carmen Valdivia" />
              <Input label="Especialidad" name="specialty" required placeholder="Odontopediatría" />
              <Input label="Número COP" name="cop" required pattern="\d{4,6}" placeholder="12345" hint="4–6 dígitos. La verificación es manual y puede tardar hasta 48 h." />
              <Input label="Institución (opcional)" name="institution" placeholder="Clínica Dental Miraflores" />
            </>
          )}
          <Input label="Correo electrónico" name="email" type="email" autoComplete="email" required placeholder="doctora@ejemplo.com" />
          <Input label="Contraseña" name="password" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} required minLength={mode === "register" ? 10 : undefined} hint={mode === "register" ? "Mínimo 10 caracteres." : undefined} />
          {mode === "register" && <Checkbox label="Confirmo que soy profesional de salud dental habilitado/a." />}
          <Button type="submit">{mode === "login" ? "Ingresar" : "Enviar registro"} →</Button>
        </form>
        <div className="prof-auth-links">
          <button onClick={() => setMode(mode === "login" ? "register" : "login")}>
            {mode === "login" ? "Registrarme como profesional" : "¿Ya tienes cuenta? Ingresar"}
          </button>
        </div>
      </div>
      <aside className="prof-auth-aside">
        <span className="prof-tooth" aria-hidden="true">✦</span>
        <h2>Portal exclusivo para profesionales de salud dental</h2>
        <ul>
          <li>Revisión con identificación COP</li>
          <li>Acceso solo a pacientes que lo autorizan</li>
          <li>Historial, odontograma y teleconsulta</li>
        </ul>
      </aside>
    </div>
  );
}

/* ── Verificación ── */
function VerificationScreen({ prof, go }: { prof: ProfessionalSnapshot["professional"]; go: (v: ProfView) => void }) {
  return (
    <div className="prof-two-col">
      <Card className="prof-stack">
        <span className="prof-eyebrow">ESTADO DE CUENTA</span>
        <h1>Verificación de identidad profesional</h1>
        <div className="prof-verification-badge">
          {prof.verificationStatus === "pending" && <Badge tone="warning">Verificación pendiente · COP {prof.copNumber}</Badge>}
          {prof.verificationStatus === "verified" && <Badge tone="success">Verificado · COP {prof.copNumber}</Badge>}
          {prof.verificationStatus === "rejected" && <Badge tone="error">No verificado · Revisar datos</Badge>}
        </div>
        {prof.verificationStatus === "pending" && (
          <Alert tone="warning" title="Revisión manual en curso">
            En el servicio real, el equipo DentaIA verifica el número COP con el Colegio Odontológico del Perú. El proceso puede tardar hasta 48 horas hábiles. Este portal de demostración simula el estado pendiente y no ejecuta ninguna verificación real.
          </Alert>
        )}
        {prof.verificationStatus === "rejected" && (
          <Alert tone="error" title="No se pudo verificar tu número COP">
            Revisa que el número ingresado coincida exactamente con el que figura en tu colegiatura. Contacta al equipo de soporte si el problema persiste.
          </Alert>
        )}
        <p><strong>Nombre:</strong> {prof.name}</p>
        <p><strong>Especialidad:</strong> {prof.specialty}</p>
        {prof.institution && <p><strong>Institución:</strong> {prof.institution}</p>}
        <Alert title="Acceso parcial en demostración">En el servicio real, solo los profesionales verificados pueden revisar capturas y registrar observaciones. Esta demo omite esa restricción para permitir explorar todas las pantallas.</Alert>
        <div className="prof-actions">
          <Button onClick={() => go("dashboard")}>Explorar portal →</Button>
          <Button variant="secondary" onClick={() => go("acceso")}>Volver al acceso</Button>
        </div>
      </Card>
      <Card className="prof-muted-card">
        <h2>Mientras esperas</h2>
        <ul>
          <li>Puedes explorar el portal en modo demostración.</li>
          <li>Los pacientes no recibirán solicitudes en esta demo.</li>
          <li>Cuando tu cuenta esté verificada, recibirás un correo de confirmación.</li>
        </ul>
      </Card>
    </div>
  );
}

/* ── Dashboard ── */
function DashboardScreen({ snapshot, go }: { snapshot: ProfessionalSnapshot; go: (v: ProfView, pId?: string, eId?: string) => void }) {
  const pending = snapshot.evaluations.filter(e => e.status === "pending");
  const nextAppt = snapshot.appointments.find(a => a.status === "pending");
  return (
    <>
      <SectionHead
        title={`Hola, ${snapshot.professional.name.split(" ").slice(0, 2).join(" ")}`}
        description="Resumen de tu actividad en DentaIA Kids."
        action={<Button onClick={() => go("evaluaciones")}>Ver bandeja →</Button>}
      />
      <div style={{ marginTop: 24 }}><Alert tone="warning" title="Perfil en verificación">Tu número COP está en revisión. En el servicio real, algunas funciones estarán limitadas hasta la aprobación.</Alert></div>
      <div className="prof-stats-row">
        <Card className="prof-stat-card"><span className="prof-stat-number">{snapshot.patients.length}</span><small>Pacientes autorizados</small></Card>
        <Card className="prof-stat-card prof-stat-highlight"><span className="prof-stat-number">{pending.length}</span><small>Evaluaciones pendientes</small></Card>
        <Card className="prof-stat-card"><span className="prof-stat-number">{snapshot.appointments.filter(a => a.status === "pending").length}</span><small>Solicitudes de agenda</small></Card>
        <Card className="prof-stat-card"><span className="prof-stat-number">{snapshot.notes.length}</span><small>Notas registradas</small></Card>
      </div>
      <div className="prof-dashboard-grid">
        <Card className="prof-feature-card">
          <span className="prof-eyebrow">BANDEJA DE EVALUACIONES</span>
          {pending.length === 0
            ? <><h2>Sin evaluaciones pendientes</h2><p>Cuando los tutores envíen capturas, aparecerán aquí para tu revisión.</p><Button variant="secondary" onClick={() => go("evaluaciones")}>Ver historial →</Button></>
            : <><Badge tone="warning">{pending.length} pendiente{pending.length !== 1 ? "s" : ""}</Badge><h2>Tienes evaluaciones esperando revisión</h2>{pending.slice(0, 2).map(e => <div key={e.id} className="prof-eval-row"><Avatar name={e.patientAlias} size="sm" /><div><strong>{e.patientAlias}</strong><small>{formatDate(e.date)} · {e.viewCount} vistas</small></div><Button onClick={() => go("revision", e.patientId, e.id)}>Revisar →</Button></div>)}{pending.length > 2 && <TinyLink onClick={() => go("evaluaciones")}>Ver todas las pendientes</TinyLink>}</>}
        </Card>
        <div className="prof-side-cards">
          <Card>
            <h2>Pacientes</h2>
            <div className="prof-patient-mini-list">{snapshot.patients.slice(0, 3).map(p => <button key={p.id} type="button" className="prof-patient-chip" onClick={() => go("expediente", p.id)}><Avatar name={p.alias} size="sm" /><span><strong>{p.alias}</strong><small>{p.ageGroup}</small></span>{p.pendingReviews > 0 ? <span className="prof-counter kids-badge kids-badge--warning">{p.pendingReviews}</span> : <span style={{width:24,flexShrink:0}} />}</button>)}</div>
            <TinyLink onClick={() => go("pacientes")}>Ver todos</TinyLink>
          </Card>
          {nextAppt && (
            <Card>
              <span className="prof-eyebrow">PRÓXIMA SOLICITUD</span>
              <h2>{nextAppt.patientAlias}</h2>
              <p>{appointmentTypeLabel[nextAppt.type]} · {formatDate(nextAppt.requestedDate)}</p>
              <p>Tutor: {nextAppt.guardian}</p>
              <TinyLink onClick={() => go("agenda")}>Gestionar agenda</TinyLink>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

/* ── Pacientes ── */
type PatientCard = Pick<PatientRecord, "id" | "alias" | "ageGroup"> &
  Partial<Pick<PatientRecord, "dentition" | "sharedBy" | "lastCaptureDate" | "pendingReviews">>;

export function PatientsScreen({ patients, selectedId, go, connected = false }: {
  patients: PatientCard[];
  selectedId: string;
  go: (v: ProfView, pId?: string) => void;
  connected?: boolean;
}) {
  return (
    <>
      <SectionHead eyebrow="PACIENTES AUTORIZADOS" title="Pacientes que te han compartido su perfil" description="Solo ves a los pacientes cuyos tutores te han otorgado acceso." />
      {patients.length === 0
        ? <EmptyState title="Sin pacientes autorizados" description="Cuando un tutor comparta el perfil de su hijo, aparecerá aquí." action={!connected && <Button variant="secondary" onClick={() => go("dashboard")}>Volver al inicio</Button>} />
        : (
          <div className="prof-patients-grid">
            {patients.map(p => (
              <Card key={p.id} className={`prof-patient-card ${p.id === selectedId ? "selected" : ""}`}>
                <Avatar name={p.alias} size="lg" />
                <div>
                  <h2>{p.alias}</h2>
                  <Badge>{p.ageGroup}</Badge>
                  {p.dentition && <p>Dentición {p.dentition}</p>}
                  {p.sharedBy && <p>Tutor: {p.sharedBy}</p>}
                  {p.lastCaptureDate && <p>Última captura: {formatDate(p.lastCaptureDate)}</p>}
                </div>
                {!!p.pendingReviews && <span style={{display:"flex",alignItems:"center",gap:6}}><span className="prof-counter kids-badge kids-badge--warning">{p.pendingReviews}</span><small style={{fontSize:".75rem",color:"var(--kids-text-secondary)"}}>pendiente{p.pendingReviews !== 1 ? "s" : ""}</small></span>}
                <div className="prof-actions">
                  <Button onClick={() => go("expediente", p.id)}>Ver expediente →</Button>
                  {!connected && <Button variant="secondary" onClick={() => go("odontograma", p.id)}>Odontograma</Button>}
                </div>
              </Card>
            ))}
          </div>
        )}
      <Alert title="Acceso controlado por el tutor">Los tutores pueden revocar el acceso en cualquier momento desde su portal familiar.</Alert>
    </>
  );
}

/* ── Expediente ── */
function RecordScreen({ patient, snapshot, go }: { patient: PatientRecord; snapshot: ProfessionalSnapshot; go: (v: ProfView, pId?: string, eId?: string) => void }) {
  const evals = snapshot.evaluations.filter(e => e.patientId === patient.id);
  const notes = snapshot.notes.filter(n => n.patientId === patient.id);
  const pendingEvals = evals.filter(e => e.status === "pending");
  const appointments = snapshot.appointments.filter(a => a.patientId === patient.id);

  return (
    <>
      <div className="prof-patient-header">
        <Avatar name={patient.alias} size="lg" />
        <div className="prof-patient-header-info">
          <span className="prof-eyebrow">EXPEDIENTE</span>
          <h1 style={{ margin: "4px 0 6px" }}>{patient.alias}</h1>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <Badge>{patient.ageGroup}</Badge>
            <Badge>Dentición {patient.dentition}</Badge>
            <Badge tone="success">Acceso autorizado</Badge>
            {pendingEvals.length > 0 && <span className="prof-counter kids-badge kids-badge--warning">{pendingEvals.length}</span>}
          </div>
          <p style={{ margin: "6px 0 0", fontSize: ".82rem" }}>Compartido por {patient.sharedBy}{patient.lastCaptureDate ? ` · Última captura: ${formatDate(patient.lastCaptureDate)}` : ""}</p>
        </div>
        <Button variant="secondary" onClick={() => go("pacientes")}>← Pacientes</Button>
      </div>

      {pendingEvals.length > 0 && (
        <Alert tone="warning" title={`${pendingEvals.length} evaluación${pendingEvals.length !== 1 ? "es" : ""} pendiente${pendingEvals.length !== 1 ? "s" : ""}`}>
          {pendingEvals.map(e => (
            <div key={e.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 8 }}>
              <span>{formatDate(e.date)} · {e.viewCount} vistas</span>
              <Button onClick={() => go("revision", patient.id, e.id)}>Revisar ahora →</Button>
            </div>
          ))}
        </Alert>
      )}

      <Tabs items={[
        {
          label: "Resumen",
          content: (
            <div className="prof-stack" style={{ marginTop: 16 }}>
              <Card>
                <span className="prof-eyebrow">DATOS DEL PACIENTE</span>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 10 }}>
                  <div className="prof-stack">
                    <p style={{ margin: 0 }}><strong>Alias:</strong> {patient.alias}</p>
                    <p style={{ margin: 0 }}><strong>Grupo etario:</strong> {patient.ageGroup}</p>
                    <p style={{ margin: 0 }}><strong>Dentición:</strong> {patient.dentition}</p>
                  </div>
                  <div className="prof-stack">
                    <p style={{ margin: 0 }}><strong>Tutor:</strong> {patient.sharedBy}</p>
                    {patient.lastCaptureDate && <p style={{ margin: 0 }}><strong>Última captura:</strong> {formatDate(patient.lastCaptureDate)}</p>}
                    <p style={{ margin: 0 }}><strong>Evaluaciones:</strong> {evals.length} ({pendingEvals.length} pendiente{pendingEvals.length !== 1 ? "s" : ""})</p>
                  </div>
                </div>
              </Card>
              <Card>
                <span className="prof-eyebrow">LIMITACIONES DEL ANÁLISIS ML</span>
                <ul style={{ paddingLeft: 18, margin: "8px 0 0", fontSize: ".82rem", lineHeight: 1.7, color: "var(--kids-text-secondary)" }}>
                  <li>No se ha realizado validación clínica ni pediátrica.</li>
                  <li>Todos los resultados requieren revisión de un profesional dental habilitado.</li>
                  <li>Modelos entrenados en dentición adulta. Generalización pediátrica no validada.</li>
                  <li>DentaDepth muestra profundidad relativa, no reconstrucción 3D métrica.</li>
                  <li>DentaLesionSeg deshabilitado (licencia de dataset sin verificar).</li>
                </ul>
              </Card>
              <Alert title="Acceso controlado">Los menores son perfiles dependientes. El tutor puede revocar el acceso desde su portal familiar en cualquier momento.</Alert>
            </div>
          ),
        },
        {
          label: "Evaluaciones",
          content: evals.length === 0
            ? <EmptyState title="Sin evaluaciones" description="Cuando el tutor envíe capturas, aparecerán aquí." />
            : <div className="prof-list" style={{ marginTop: 12 }}>{evals.map(e => {
                const badgeTone = e.status === "pending" ? "warning" : e.status === "requires_correction" ? "error" : "success";
                const badgeLabel = e.status === "pending" ? "Pendiente" : e.status === "requires_correction" ? "Corrección solicitada" : "Revisada";
                return (
                  <Card key={e.id} className="prof-eval-card">
                    <div>
                      <span className="prof-eyebrow">{formatDate(e.date)}</span>
                      <h3>{e.viewCount} vistas recibidas</h3>
                      {e.note && <p>{e.note}</p>}
                    </div>
                    <Badge tone={badgeTone}>{badgeLabel}</Badge>
                    {e.status === "pending"
                      ? <Button onClick={() => go("revision", patient.id, e.id)}>Revisar con ML →</Button>
                      : <Button variant="secondary" onClick={() => go(e.status === "reviewed" ? "historial" : "revision", patient.id, e.id)}>{e.status === "reviewed" ? "Ver notas" : "Ver detalle"}</Button>}
                  </Card>
                );
              })}</div>,
        },
        {
          label: "Observaciones",
          content: notes.length === 0
            ? <EmptyState title="Sin observaciones" description="Las notas clínicas que registres sobre este paciente aparecerán aquí." />
            : <div className="prof-list" style={{ marginTop: 12 }}>{notes.map(n => <Card key={n.id} className="prof-note-card"><div><span className="prof-eyebrow">{formatDate(n.date)} · Pieza {n.tooth} · {toothName(n.tooth)}</span><h3>{n.finding}</h3><p>{n.note}</p></div><Badge tone={severityTone[n.severity]}>{severityLabel[n.severity]}</Badge></Card>)}</div>,
        },
        {
          label: "Odontograma",
          content: <div style={{ marginTop: 16 }}><Button onClick={() => go("odontograma", patient.id)}>Abrir odontograma de {patient.alias} →</Button></div>,
        },
        {
          label: "Citas",
          content: appointments.length === 0
            ? <EmptyState title="Sin citas" description="Las solicitudes de agenda de este paciente aparecerán aquí." action={<Button variant="secondary" onClick={() => go("agenda")}>Ver agenda completa</Button>} />
            : <div className="prof-list" style={{ marginTop: 12 }}>{appointments.map(a => (
                <Card key={a.id} className="prof-eval-card">
                  <div>
                    <span className="prof-eyebrow">{formatDate(a.requestedDate)}{a.requestedTime ? ` · ${a.requestedTime}` : ""}</span>
                    <h3>{appointmentTypeLabel[a.type]}</h3>
                    <p>Tutor: {a.guardian} · {appointmentModality[a.type]}</p>
                  </div>
                  <Badge tone={a.status === "confirmed" ? "success" : a.status === "cancelled" ? "error" : "warning"}>
                    {a.status === "confirmed" ? "Confirmada" : a.status === "cancelled" ? "Cancelada" : "Pendiente"}
                  </Badge>
                  {a.status === "pending" && <Button variant="secondary" onClick={() => go("agenda")}>Ver en agenda →</Button>}
                </Card>
              ))}</div>,
        },
      ]} />
    </>
  );
}

/* ── Bandeja de evaluaciones ── */
function EvaluationsScreen({ evaluations, go, setEvalId }: { evaluations: EvaluationItem[]; go: (v: ProfView, pId?: string, eId?: string) => void; setEvalId: (id: string) => void }) {
  const pending = evaluations.filter(e => e.status === "pending");
  const correction = evaluations.filter(e => e.status === "requires_correction");
  const reviewed = evaluations.filter(e => e.status === "reviewed");

  function open(e: EvaluationItem) { setEvalId(e.id); go("revision", e.patientId, e.id); }

  const totalOpen = pending.length + correction.length;

  return (
    <>
      <SectionHead
        eyebrow="BANDEJA"
        title="Evaluaciones"
        description={`${totalOpen} abierta${totalOpen !== 1 ? "s" : ""} · ${reviewed.length} revisada${reviewed.length !== 1 ? "s" : ""}`}
      />
      {pending.length > 0 && (
        <div>
          <h2 className="prof-subhead">Pendientes de revisión</h2>
          <div className="prof-list">
            {pending.map(e => (
              <Card key={e.id} className="prof-eval-card">
                <Avatar name={e.patientAlias} size="md" />
                <div>
                  <span className="prof-eyebrow">{formatDate(e.date)}</span>
                  <h3>{e.patientAlias}</h3>
                  <p>{e.viewCount} vistas recibidas · Contenido sintético</p>
                </div>
                <Badge tone="warning">Pendiente</Badge>
                <Button onClick={() => open(e)}>Revisar →</Button>
              </Card>
            ))}
          </div>
        </div>
      )}
      {correction.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h2 className="prof-subhead">Corrección solicitada</h2>
          <div className="prof-list">
            {correction.map(e => (
              <Card key={e.id} className="prof-eval-card">
                <Avatar name={e.patientAlias} size="md" />
                <div>
                  <span className="prof-eyebrow">{formatDate(e.date)}</span>
                  <h3>{e.patientAlias}</h3>
                  {e.note && <p>{e.note}</p>}
                </div>
                <Badge tone="error">Corrección solicitada</Badge>
                <Button variant="secondary" onClick={() => open(e)}>Ver detalle</Button>
              </Card>
            ))}
          </div>
        </div>
      )}
      {reviewed.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h2 className="prof-subhead">Revisadas</h2>
          <div className="prof-list">
            {reviewed.map(e => (
              <Card key={e.id} className="prof-eval-card">
                <Avatar name={e.patientAlias} size="md" />
                <div>
                  <span className="prof-eyebrow">{formatDate(e.date)}</span>
                  <h3>{e.patientAlias}</h3>
                  {e.note && <p>{e.note}</p>}
                </div>
                <Badge tone="success">Revisada</Badge>
                <Button variant="secondary" onClick={() => go("historial")}>Ver notas</Button>
              </Card>
            ))}
          </div>
        </div>
      )}
      {evaluations.length === 0 && <EmptyState title="Bandeja vacía" description="Cuando los tutores envíen capturas autorizadas, aparecerán aquí." />}
    </>
  );
}

/* ── Revisión profesional ── */
function RevisionScreen({ evaluation, patient, prof, onSubmit, onRequestCorrection, go }: { evaluation: EvaluationItem; patient: PatientRecord; prof: ProfessionalSnapshot["professional"]; onSubmit: (id: string, notes: Omit<ClinicalNoteEntry, "id" | "date" | "author">[]) => void; onRequestCorrection: (id: string, reason: string) => void; go: (v: ProfView) => void }) {
  const [activeSlot, setActiveSlot] = useState(0);
  const [notes, setNotes] = useState<{ tooth: string; finding: string; severity: ClinicalNoteEntry["severity"]; note: string }[]>([{ tooth: "54", finding: "", severity: "observacion", note: "" }]);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [correctionMode, setCorrectionMode] = useState(false);
  const [correctionReason, setCorrectionReason] = useState("");
  const slots = ["Frontal", "Lateral derecha", "Lateral izquierda"];

  function addNote() { setNotes(old => [...old, { tooth: "", finding: "", severity: "observacion", note: "" }]); }
  function updateNote(index: number, field: string, value: string) {
    setNotes(old => old.map((n, i) => i === index ? { ...n, [field]: value } : n));
  }
  function removeNote(index: number) { setNotes(old => old.filter((_, i) => i !== index)); }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!agreed) { setError("Confirma la revisión antes de guardar."); return; }
    const invalid = notes.some(n => !n.tooth.trim() || !n.note.trim());
    if (notes.length > 0 && invalid) { setError("Completa pieza y observación en cada nota, o elimina las vacías."); return; }
    onSubmit(evaluation.id, notes.map(n => ({ evaluationId: evaluation.id, patientId: patient.id, patientAlias: patient.alias, tooth: n.tooth, finding: n.finding || "Observación", severity: n.severity, note: n.note })));
  }

  function submitCorrection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!correctionReason.trim()) { setError("Indica el motivo de la corrección."); return; }
    onRequestCorrection(evaluation.id, correctionReason.trim());
  }

  if (evaluation.status === "reviewed") {
    return (
      <>
        <SectionHead eyebrow="REVISIÓN" title="Evaluación ya revisada" description={`${patient.alias} · ${formatDate(evaluation.date)}`} action={<Button variant="secondary" onClick={() => go("expediente")}>← Expediente</Button>} />
        <Alert tone="success" title="Esta evaluación ya fue revisada">{evaluation.note}</Alert>
      </>
    );
  }

  if (evaluation.status === "requires_correction") {
    return (
      <>
        <SectionHead eyebrow="REVISIÓN" title="Corrección solicitada" description={`${patient.alias} · ${formatDate(evaluation.date)}`} action={<Button variant="secondary" onClick={() => go("expediente")}>← Expediente</Button>} />
        <Alert tone="error" title="Se solicitó corrección al tutor">{evaluation.note}</Alert>
        <Card className="prof-muted-card">
          <h2>Qué sucede a continuación</h2>
          <ul>
            <li>El tutor recibirá una notificación con el motivo indicado.</li>
            <li>Cuando envíe nuevas fotografías, esta evaluación volverá a Pendiente.</li>
            <li>Podrás revisarla desde la bandeja.</li>
          </ul>
          <p>Esta demostración no envía notificaciones reales.</p>
        </Card>
      </>
    );
  }

  return (
    <>
      <SectionHead
        eyebrow="REVISIÓN PROFESIONAL"
        title={`Evaluación de ${patient.alias}`}
        description={`${formatDate(evaluation.date)} · ${evaluation.viewCount} vistas · Dentición ${patient.dentition}`}
        action={<Button variant="secondary" onClick={() => go("expediente")}>← Expediente</Button>}
      />
      <Alert tone="warning" title="Fotografías sintéticas">Esta demostración no contiene fotografías reales. Las vistas están representadas por marcadores de posición. No se realiza análisis ML en esta demo.</Alert>

      <div className="prof-revision-grid">
        <div>
          <div className="prof-slot-tabs">
            {slots.map((label, i) => (
              <button key={label} type="button" aria-pressed={activeSlot === i} onClick={() => setActiveSlot(i)}>{label}</button>
            ))}
          </div>
          <div className="prof-photo-placeholder" aria-label={`Vista sintética ${slots[activeSlot]} de ${patient.alias}`}>
            <svg width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true" style={{opacity:.5}}><rect x="4" y="13" width="44" height="32" rx="5" stroke="currentColor" strokeWidth="2.5"/><circle cx="26" cy="29" r="9" stroke="currentColor" strokeWidth="2.5"/><path d="M19 13l3.5-6h7l3.5 6" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/><circle cx="26" cy="29" r="3.5" fill="currentColor" opacity=".4"/></svg>
            <p>Vista {slots[activeSlot].toLowerCase()}</p>
            <small>Marcador de posición · Sin fotografía real</small>
          </div>
          <Alert title="Vista preliminar">En la integración real, las fotografías autorizadas se mostrarán aquí en lugar de los marcadores de posición.</Alert>
        </div>

        <form onSubmit={submit} className="prof-review-form prof-stack">
          <h2>Observaciones clínicas</h2>
          <p>Registra tus observaciones por pieza. No introduzcas diagnósticos generados automáticamente.</p>
          {notes.map((n, i) => (
            <Card key={i} className="prof-note-entry">
              <div className="prof-note-row">
                <Input label="Pieza (FDI)" name={`tooth-${i}`} value={n.tooth} onChange={e => updateNote(i, "tooth", e.target.value)} required maxLength={3} placeholder="54" />
                <Select label="Severidad" name={`severity-${i}`} value={n.severity} onChange={e => updateNote(i, "severity", e.target.value as ClinicalNoteEntry["severity"])}>
                  <option value="observacion">Observación</option>
                  <option value="leve">Hallazgo leve</option>
                  <option value="moderado">Hallazgo moderado</option>
                  <option value="severo">Hallazgo severo</option>
                </Select>
              </div>
              <Input label="Hallazgo (opcional)" name={`finding-${i}`} value={n.finding} onChange={e => updateNote(i, "finding", e.target.value)} maxLength={80} placeholder="Seguimiento preventivo" />
              <Textarea label="Observación" name={`note-${i}`} value={n.note} onChange={e => updateNote(i, "note", e.target.value)} required maxLength={500} hint="Describe solo lo observado, sin diagnóstico generado automáticamente." />
              {notes.length > 1 && <Button type="button" variant="ghost" onClick={() => removeNote(i)}>Eliminar esta nota</Button>}
            </Card>
          ))}
          <Button type="button" variant="secondary" onClick={addNote}>+ Agregar pieza</Button>
          <Checkbox label={`Confirmo que soy ${prof.name} y que esta revisión refleja mi evaluación profesional de las vistas sintéticas de demostración.`} checked={agreed} onChange={e => setAgreed(e.target.checked)} />
          {error && <Alert tone="error" title="Revisa la revisión">{error}</Alert>}
          <Alert title="Responsabilidad profesional">Las observaciones que registres quedan asociadas a tu nombre y número COP. En el servicio real, el tutor recibirá una notificación.</Alert>
          <div className="prof-actions">
            <Button type="submit" disabled={!agreed}>Guardar revisión →</Button>
            <Button type="button" variant="secondary" onClick={() => go("expediente")}>Cancelar</Button>
            <Button type="button" variant="ghost" onClick={() => { setCorrectionMode(o => !o); setError(""); }}>
              {correctionMode ? "Cancelar corrección" : "Solicitar corrección de fotos"}
            </Button>
          </div>
        </form>

        {correctionMode && (
          <form onSubmit={submitCorrection} className="prof-correction-panel prof-stack">
            <h2>Solicitar nuevas fotografías</h2>
            <p>El tutor recibirá un aviso indicando el motivo. La evaluación pasará a estado <strong>Corrección solicitada</strong> hasta que se reenvíen las vistas.</p>
            <Textarea
              label="Motivo de la corrección"
              value={correctionReason}
              onChange={e => setCorrectionReason(e.target.value)}
              required
              maxLength={300}
              hint="Ejemplo: las vistas laterales no muestran los dientes con claridad."
            />
            {error && <Alert tone="error" title="Revisa el motivo">{error}</Alert>}
            <Alert tone="warning" title="Acción visible para el tutor">En el servicio real, el tutor verá este mensaje en su portal familiar.</Alert>
            <div className="prof-actions">
              <Button type="submit">Enviar solicitud de corrección →</Button>
              <Button type="button" variant="secondary" onClick={() => { setCorrectionMode(false); setError(""); }}>Cancelar</Button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}

/* ── Odontograma 2D/3D ── */
function OdontogramScreen({ patient, notes, go }: { patient: PatientRecord; notes: ClinicalNoteEntry[]; go: (v: ProfView) => void }) {
  const [dentition, setDentition] = useState<Dentition>(patient.dentition);
  const [selectedTooth, setSelectedTooth] = useState(DENTITIONS[patient.dentition].upper[0]);
  const [mode, setMode] = useState<"2d" | "3d">("2d");
  const toothNotes = notes.filter(n => n.patientId === patient.id && n.tooth === selectedTooth);

  return (
    <>
      <SectionHead
        eyebrow="ODONTOGRAMA PROFESIONAL"
        title={`Odontograma de ${patient.alias}`}
        description="Vista de lectura y escritura. Las notas quedan en memoria en esta demo."
        action={<Button variant="secondary" onClick={() => go("expediente")}>← Expediente</Button>}
      />
      <div className="prof-segments" role="group" aria-label="Modo de vista">
        <button type="button" aria-pressed={mode === "2d"} onClick={() => setMode("2d")}>2D</button>
        <button type="button" aria-pressed={mode === "3d"} onClick={() => setMode("3d")}>3D ilustrativo</button>
      </div>
      <div className="prof-two-col prof-odontogram-grid">
        <Card className="prof-dental-card">
          <div className="prof-actions prof-dental-controls">
            <Select label="Dentición" value={dentition} onChange={e => { const next = e.target.value as Dentition; setDentition(next); setSelectedTooth(DENTITIONS[next].upper[0]); }}>
              {Object.keys(DENTITIONS).map(d => <option key={d}>{d}</option>)}
            </Select>
            <Badge>{DENTITIONS[dentition].description}</Badge>
          </div>
          {mode === "2d" ? (
            <div className="prof-arches" role="group" aria-label="Piezas dentales">
              <h3>Arcada superior</h3>
              <div className="prof-tooth-row">
                {DENTITIONS[dentition].upper.map(piece => {
                  const hasNotes = notes.some(n => n.patientId === patient.id && n.tooth === piece);
                  return (
                    <button key={piece} type="button" aria-pressed={selectedTooth === piece} aria-label={`Pieza ${piece}, ${toothName(piece)}${hasNotes ? ", con notas" : ""}`} onClick={() => setSelectedTooth(piece)} className={hasNotes ? "has-notes" : ""}>
                      {piece}
                    </button>
                  );
                })}
              </div>
              <div className="prof-arch-gap" aria-hidden="true" />
              <div className="prof-tooth-row">
                {DENTITIONS[dentition].lower.map(piece => {
                  const hasNotes = notes.some(n => n.patientId === patient.id && n.tooth === piece);
                  return (
                    <button key={piece} type="button" aria-pressed={selectedTooth === piece} aria-label={`Pieza ${piece}, ${toothName(piece)}${hasNotes ? ", con notas" : ""}`} onClick={() => setSelectedTooth(piece)} className={hasNotes ? "has-notes" : ""}>
                      {piece}
                    </button>
                  );
                })}
              </div>
              <h3>Arcada inferior</h3>
            </div>
          ) : (
            <div className="prof-3d"><DentalViewer /><p>Modelo representativo ilustrativo. La selección de pieza se conectará tras la integración del servicio.</p></div>
          )}
        </Card>
        <Card className="prof-stack">
          <span className="prof-eyebrow">PIEZA SELECCIONADA</span>
          <h2>Pieza {selectedTooth}</h2>
          <p>{toothName(selectedTooth)}</p>
          <Badge tone={toothNotes.length ? "warning" : "success"}>{toothNotes.length ? `${toothNotes.length} nota${toothNotes.length !== 1 ? "s" : ""}` : "Sin notas"}</Badge>
          {toothNotes.length > 0 ? (
            <ol className="prof-timeline">
              {toothNotes.map(n => (
                <li key={n.id}>
                  <strong>{n.finding || "Observación"}</strong>
                  <span>{formatDate(n.date)} · {n.author}</span>
                  <p>{n.note}</p>
                  <Badge tone={severityTone[n.severity]}>{severityLabel[n.severity]}</Badge>
                </li>
              ))}
            </ol>
          ) : <p>Sin observaciones para esta pieza.</p>}
          <Alert title="Vista profesional">Las piezas con notas se destacan en el diagrama. La escritura clínica es responsabilidad del profesional verificado.</Alert>
        </Card>
      </div>
    </>
  );
}

/* ── Historial de notas ── */
function HistoryScreen({ notes, patients, go }: { notes: ClinicalNoteEntry[]; patients: PatientRecord[]; go: (v: ProfView, pId?: string) => void }) {
  const [filterPid, setFilterPid] = useState("all");
  const filtered = filterPid === "all" ? notes : notes.filter(n => n.patientId === filterPid);

  return (
    <>
      <SectionHead eyebrow="HISTORIAL" title="Notas clínicas registradas" description="Solo se muestran las notas de esta sesión de demostración." />
      <div className="prof-filter-row">
        <Select label="Filtrar por paciente" value={filterPid} onChange={e => setFilterPid(e.target.value)}>
          <option value="all">Todos los pacientes</option>
          {patients.map(p => <option key={p.id} value={p.id}>{p.alias}</option>)}
        </Select>
      </div>
      {filtered.length === 0
        ? <EmptyState title="Sin notas para este filtro" description="Registra una revisión para ver el historial." action={<Button onClick={() => go("evaluaciones")}>Ir a evaluaciones</Button>} />
        : (
          <div className="prof-list">
            {filtered.map(n => (
              <Card key={n.id} className="prof-note-card">
                <div>
                  <span className="prof-eyebrow">{formatDate(n.date)} · Pieza {n.tooth} · {toothName(n.tooth)}</span>
                  <h3>{n.finding || "Observación"}</h3>
                  <p>{n.note}</p>
                  <small>{n.patientAlias} · {n.author}</small>
                </div>
                <Badge tone={severityTone[n.severity]}>{severityLabel[n.severity]}</Badge>
              </Card>
            ))}
          </div>
        )}
      <Alert title="Historial de demostración">En el servicio real, el historial clínico se obtendría de la base de datos con acceso controlado por perfil.</Alert>
    </>
  );
}

/* ── Denti Clinical (placeholder pre-integración) ── */
function DentiClinicalScreen({ go }: { go: (v: ProfView) => void }) {
  return (
    <>
      <SectionHead
        eyebrow="ASISTENTE CONVERSACIONAL"
        title="Denti Clinical"
        description="Asistente de IA especializado para el profesional dental. Funcionalidad pendiente de integración."
        action={<Button variant="secondary" onClick={() => go("dashboard")}>← Inicio</Button>}
      />
      <div className="prof-denti-preview">
        <div className="prof-denti-hero">
          <div className="prof-denti-masthead">
            <div className="prof-denti-avatar">
              <svg width="38" height="38" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M12 8C8.5 8 6 10.7 6 14c0 2.2.6 4.3 1.6 6.2 1.6 3.2 2 8.8 3 14.4.2 1.7 1.4 2.4 2.4 2.4s2.2-.8 2.4-2.4c.4-2 .6-3.4 1.6-3.4s1.2 1.4 1.6 3.4c.2 1.6 1.4 2.4 2.4 2.4s2.2-.7 2.4-2.4c1-5.6 1.4-11.2 3-14.4C27.4 18.3 28 16.2 28 14c0-3.3-2.5-6-6-6-1.8 0-3.4.8-4 1.8-.6-1-2.2-1.8-4-1.8Z" stroke="white" strokeWidth="2.2" fill="none"/></svg>
            </div>
            <div>
              <h2>Denti Clinical</h2>
              <p>Asistente clínico conversacional con contexto dental especializado</p>
            </div>
          </div>
          <Card className="prof-stack">
            <Badge>Próximamente disponible</Badge>
            <h2>Capacidades planificadas</h2>
            <p>Una vez integrado, Denti Clinical operará exclusivamente en el contexto del profesional verificado. No tendrá acceso a datos familiares ni al portal infantil.</p>
            <div className="prof-denti-features">
              <ul>
                <li>Consultas clínicas por pieza dental (FDI)</li>
                <li>Resúmenes de historial de paciente autorizado</li>
                <li>Protocolos de revisión y seguimiento preventivo</li>
                <li>Alertas preventivas según edad, dentición y crecimiento</li>
                <li>Contexto diferenciado por rol — sin cruce con familia ni niños</li>
                <li>Historial de conversación por sesión profesional</li>
              </ul>
            </div>
            <Alert title="Integración pendiente">
              La arquitectura conversacional compartida (políticas, contextos, historial, permisos) se coordinará antes de iniciar la integración. No se duplicará infraestructura.
            </Alert>
          </Card>
        </div>
        <Card className="prof-muted-card">
          <h2>Tres asistentes, un servicio</h2>
          <p>El ecosistema DentaIA Kids incluirá asistentes diferenciados por rol:</p>
          <ul>
            <li><strong>Denti Clinical</strong> — Para el profesional dental verificado. Contexto clínico, historial y protocolos.</li>
            <li><strong>Denti Family</strong> — Para tutores. Orientación preventiva, seguimiento y coordinación de citas.</li>
            <li><strong>Denti Kids</strong> — Para niños. Lenguaje adaptado por edad, gamificación, aprendizaje.</li>
          </ul>
          <Alert tone="warning" title="No hay endpoints activos">
            Esta pantalla es un marcador de posición. Ningún dato se envía ni recibe. No se simulan respuestas clínicas.
          </Alert>
        </Card>
      </div>
    </>
  );
}

/* ── Estados UI ── */
function StatesScreen({ setLoading, setError, setEmpty, go }: { setLoading: (v: boolean) => void; setError: (v: boolean) => void; setEmpty: (v: boolean) => void; go: (v: ProfView) => void }) {
  return (
    <>
      <SectionHead eyebrow="ESTADOS ALTERNATIVOS" title="Comprueba estados del portal profesional" description="Controles para revisar mensajes, vacíos y diseño adaptable." />
      <div className="prof-triple-grid">
        <Card>
          <h2>Estados globales</h2>
          <div className="prof-actions">
            <Button variant="secondary" onClick={() => setLoading(true)}>Carga</Button>
            <Button variant="secondary" onClick={() => setError(true)}>Error</Button>
            <Button variant="secondary" onClick={() => setEmpty(true)}>Vacío</Button>
          </div>
        </Card>
        <Card>
          <h2>Verificación COP</h2>
          <p>El estado de verificación pendiente es el predeterminado en la demo.</p>
          <Button variant="secondary" onClick={() => go("verificacion")}>Ver verificación</Button>
        </Card>
        <Card>
          <h2>Sin pacientes</h2>
          <p>Cuando ningún tutor ha compartido perfiles.</p>
          <Button variant="secondary" onClick={() => go("pacientes")}>Ver pacientes</Button>
        </Card>
      </div>
      <div className="prof-triple-grid">
        <Alert tone="warning" title="Acceso revocado">El tutor ha revocado el acceso a este perfil.</Alert>
        <Alert tone="error" title="Sesión expirada">Vuelve a ingresar para continuar.</Alert>
        <Alert title="Evaluación sin fotografías">El envío de capturas no incluyó ninguna vista.</Alert>
      </div>
    </>
  );
}
