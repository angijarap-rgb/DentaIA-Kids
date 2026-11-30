"use client";
import { useState } from "react";
import { Alert, Badge, Button, Card, Input, Tabs } from "@/design-system/components";
import { type ProfSubscriptionPlan, type ProfessionalSnapshot, type ProfView } from "../model";

type Props = {
  prof: ProfessionalSnapshot["professional"];
  go: (v: ProfView) => void;
};

function ProfileTab({ prof }: { prof: ProfessionalSnapshot["professional"] }) {
  const [saved, setSaved] = useState(false);

  return (
    <form className="prof-account-form" onSubmit={e => { e.preventDefault(); setSaved(true); }} style={{ marginTop: 12 }}>
      <Alert title="Formulario de demostración">Los cambios se guardan solo en esta sesión. No se envían datos al servicio.</Alert>
      <Input label="Nombre completo" defaultValue={prof.name} required maxLength={80} />
      <Input label="Especialidad" defaultValue={prof.specialty} required maxLength={80} />
      <Input label="Institución (opcional)" defaultValue={prof.institution ?? ""} maxLength={120} />
      <Input label="Correo electrónico" type="email" defaultValue="demo@dentaia.com" required autoComplete="email" />
      <div>
        <label style={{ display: "block", fontSize: ".8rem", fontWeight: 700, marginBottom: 4, color: "var(--kids-text-secondary)" }}>Número COP</label>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <code style={{ padding: "8px 14px", borderRadius: 10, background: "#eef4f7", fontFamily: "monospace", fontSize: ".9rem" }}>{prof.copNumber}</code>
          <Badge tone="warning">Verificación pendiente</Badge>
        </div>
        <small style={{ display: "block", marginTop: 4, fontSize: ".78rem", color: "var(--kids-text-secondary)" }}>El número COP no puede modificarse aquí. Contacta al equipo de soporte para correcciones.</small>
      </div>
      {saved && <Alert tone="success" title="Cambios guardados en memoria">Esta demostración no persiste los datos.</Alert>}
      <div>
        <Button type="submit">Guardar cambios →</Button>
      </div>
    </form>
  );
}

const PRO_FEATURES: { label: string; status: "active" | "pending" | "unavailable" }[] = [
  { label: "Pacientes ilimitados", status: "active" },
  { label: "Revisión de evaluaciones", status: "active" },
  { label: "Expediente clínico completo", status: "active" },
  { label: "Odontograma 2D interactivo", status: "active" },
  { label: "Historial de notas clínicas", status: "active" },
  { label: "Agenda y gestión de solicitudes", status: "active" },
  { label: "Visor fotográfico con capas de análisis ML", status: "pending" },
  { label: "Asistente Denti Clinical (IA)", status: "pending" },
  { label: "Teleconsulta integrada", status: "pending" },
  { label: "Exportación PDF del historial clínico", status: "pending" },
];

const FREE_FEATURES: { label: string; status: "active" | "pending" | "unavailable" }[] = [
  { label: "Hasta 5 pacientes activos", status: "active" },
  { label: "Revisión básica de evaluaciones", status: "active" },
  { label: "Odontograma 2D", status: "active" },
  { label: "Historial de notas básico", status: "active" },
  { label: "Agenda y solicitudes", status: "active" },
  { label: "Pacientes ilimitados", status: "unavailable" },
  { label: "Visor ML con capas de análisis", status: "unavailable" },
  { label: "Asistente Denti Clinical", status: "unavailable" },
  { label: "Teleconsulta integrada", status: "unavailable" },
  { label: "Exportación PDF del historial", status: "unavailable" },
];

const ICON: Record<string, string> = { active: "✓", pending: "⏳", unavailable: "—" };

function PlanTab({ prof }: { prof: ProfessionalSnapshot["professional"] }) {
  const [view, setView] = useState<ProfSubscriptionPlan>(prof.subscription.plan);

  if (view === "pro") {
    return (
      <div className="prof-stack" style={{ marginTop: 12 }}>
        <Alert tone="warning" title="Preview académico — Sin cobros activos">
          Los precios y condiciones definitivos se comunicarán al lanzamiento. Esta pantalla no refleja un acuerdo de suscripción real. No se realizan cobros.
        </Alert>

        <div className="prof-plan-pro-card">
          <div className="prof-plan-pro-header">
            <div>
              <span style={{ display: "block", fontSize: ".7rem", letterSpacing: ".12em", color: "rgba(255,255,255,.7)", fontWeight: 800, textTransform: "uppercase", marginBottom: 4 }}>PLAN ACTIVO · PREVIEW ACADÉMICO</span>
              <h2 style={{ color: "#fff", margin: "0 0 4px", fontSize: "1.5rem" }}>DentaIA Pro</h2>
              <p style={{ color: "rgba(255,255,255,.75)", margin: 0, fontSize: ".85rem" }}>{prof.name} · {prof.specialty}</p>
            </div>
            <span className="prof-plan-pro-badge">PRO</span>
          </div>
          <div className="prof-plan-pro-body">
            <div>
              <span style={{ display: "block", fontSize: ".7rem", letterSpacing: ".12em", color: "#1a5f7a", fontWeight: 800, textTransform: "uppercase", marginBottom: 2 }}>FUNCIONALIDADES</span>
              <ul className="prof-plan-feature-list">
                {PRO_FEATURES.map(f => (
                  <li key={f.label} className={`prof-plan-feature ${f.status}`}>
                    <span className="prof-plan-feature-icon">{ICON[f.status]}</span>
                    <span>
                      {f.label}
                      {f.status === "pending" && <small> · Pendiente de integración</small>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <Alert title="Servicios pendientes de integración">
              Las funcionalidades marcadas con ⏳ están planificadas en la hoja de ruta pero no están operativas en esta versión. No se marcan como disponibles hasta completar la integración, independientemente del plan activo.
            </Alert>
          </div>
        </div>

        <Card>
          <span style={{ display: "block", fontSize: ".7rem", letterSpacing: ".12em", color: "#1a5f7a", fontWeight: 800, textTransform: "uppercase", marginBottom: 10 }}>DIFERENCIACIÓN DE CONCEPTOS</span>
          <div>
            {[
              ["Rol profesional", "Odontólogo registrado en DentaIA. No condiciona el plan de suscripción."],
              ["Verificación COP", "Validación del número de colegiatura. Independiente del plan; afecta el acceso a pacientes en el servicio real."],
              ["Suscripción Pro", "Define qué funcionalidades están disponibles. Libre durante el preview académico."],
              ["Disponibilidad técnica", "Algunos servicios requieren integración adicional, independiente del plan contratado."],
              ["Menores (pacientes)", "Perfil dependiente del tutor. No contratan planes propios. Heredan la cobertura del tutor."],
            ].map(([label, desc]) => (
              <div key={label} className="prof-plan-concept-row">
                <span className="prof-plan-concept-label">{label}</span>
                <span style={{ flex: 1, fontSize: ".86rem", color: "var(--kids-text-secondary)" }}>{desc}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="prof-muted-card">
          <span style={{ display: "block", fontSize: ".7rem", letterSpacing: ".12em", color: "var(--kids-text-secondary)", fontWeight: 800, textTransform: "uppercase", marginBottom: 8 }}>HERRAMIENTAS DE DESARROLLO</span>
          <p style={{ margin: "0 0 10px", fontSize: ".85rem" }}>Cambia entre planes para explorar las experiencias de cada nivel en esta demo.</p>
          <div className="prof-actions">
            <Button onClick={() => setView("free")}>Ver experiencia Free →</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="prof-stack" style={{ marginTop: 12 }}>
      <Alert tone="warning" title="Vista de desarrollo — Simulando Plan Free">
        Esta es la experiencia del Plan Free. En el perfil de demo el plan activo es Pro. Usa el selector al final para volver.
      </Alert>

      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <span style={{ display: "block", fontSize: ".7rem", letterSpacing: ".12em", color: "#1a5f7a", fontWeight: 800, textTransform: "uppercase", marginBottom: 4 }}>PLAN ACTIVO</span>
            <h2 style={{ margin: "0 0 4px" }}>DentaIA Free</h2>
            <p style={{ margin: 0 }}>Acceso básico para profesionales verificados.</p>
          </div>
          <Badge tone="success">Free · Activo</Badge>
        </div>
        <ul className="prof-plan-feature-list" style={{ marginTop: 14 }}>
          {FREE_FEATURES.map(f => (
            <li key={f.label} className={`prof-plan-feature ${f.status}`}>
              <span className="prof-plan-feature-icon">{ICON[f.status]}</span>
              {f.label}
            </li>
          ))}
        </ul>
        <div style={{ marginTop: 12 }}>
          <Button variant="secondary" disabled>Actualizar a DentaIA Pro (próximamente)</Button>
        </div>
      </Card>

      <Card className="prof-muted-card">
        <span style={{ display: "block", fontSize: ".7rem", letterSpacing: ".12em", color: "var(--kids-text-secondary)", fontWeight: 800, textTransform: "uppercase", marginBottom: 8 }}>HERRAMIENTAS DE DESARROLLO</span>
        <div className="prof-actions">
          <Button onClick={() => setView("pro")}>Ver experiencia Pro →</Button>
        </div>
      </Card>
    </div>
  );
}

const DOC_ICON = (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" style={{ flexShrink: 0, color: "var(--kids-text-secondary)" }}>
    <rect x="4" y="2" width="12" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M7 7h6M7 10h6M7 13h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const DOCS = [
  { id: "terms",      label: "Términos de uso profesional",                 category: "Responsabilidades",  version: "v0.1 · Borrador", date: "2026-11-01" },
  { id: "privacy",    label: "Política de privacidad de datos clínicos",    category: "Privacidad",          version: "v0.1 · Borrador", date: "2026-11-01" },
  { id: "consent",    label: "Consentimiento de tratamiento de datos",      category: "Privacidad",          version: "v0.1 · Borrador", date: "2026-11-01" },
  { id: "cop",        label: "Declaración jurada de habilitación COP",      category: "Habilitación",        version: "v0.1 · Borrador", date: "2026-11-01" },
  { id: "ai",         label: "Política de uso de asistencia por IA",        category: "IA clínica",          version: "v0.1 · Borrador", date: "2026-11-15" },
  { id: "teleconsult",label: "Condiciones del servicio de teleconsulta",    category: "Teleconsulta",        version: "v0.1 · Borrador", date: "2026-11-15" },
  { id: "conf",       label: "Política de confidencialidad clínica",        category: "Confidencialidad",    version: "v0.1 · Borrador", date: "2026-11-15" },
];

function DocsTab() {
  const [accepted, setAccepted] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div style={{ marginTop: 12 }} className="prof-stack">
      <Alert title="Documentos en preparación — Borradores">
        Estos documentos están pendientes de revisión legal. No constituyen acuerdos vigentes. Los textos definitivos se publicarán antes del lanzamiento. Ninguna aceptación aquí tiene validez contractual.
      </Alert>
      <div className="prof-doc-list">
        {DOCS.map(d => (
          <div key={d.id}>
            <div className="prof-doc-row">
              {DOC_ICON}
              <div className="prof-doc-row-label">
                <strong>{d.label}</strong>
                <small>{d.category} · {d.version} · {new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${d.date}T12:00:00Z`))}</small>
              </div>
              <Badge tone={accepted[d.id] ? "success" : "warning"}>{accepted[d.id] ? "Aceptado" : "Pendiente"}</Badge>
              <Button variant="ghost" onClick={() => setExpanded(e => e === d.id ? null : d.id)}>
                {expanded === d.id ? "Cerrar" : "Ver"}
              </Button>
            </div>
            {expanded === d.id && (
              <div style={{ padding: "12px 16px 14px", background: "#f8fafb", borderRadius: "0 0 10px 10px", border: "1px solid var(--kids-border-default)", borderTop: "none" }}>
                <p style={{ fontSize: ".82rem", margin: "0 0 10px", lineHeight: 1.6 }}>
                  <strong>Borrador · {d.category}.</strong> Este documento está en elaboración. El texto definitivo sustituirá este borrador antes del lanzamiento del servicio. No tiene validez legal en su estado actual.
                </p>
                {accepted[d.id]
                  ? <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Badge tone="success">Aceptado en esta sesión</Badge>
                      <Button variant="ghost" onClick={() => setAccepted(a => ({ ...a, [d.id]: false }))}>
                        Revocar aceptación
                      </Button>
                    </div>
                  : <Button variant="secondary" onClick={() => setAccepted(a => ({ ...a, [d.id]: true }))}>
                      Marcar como leído (demo)
                    </Button>
                }
                <p style={{ fontSize: ".73rem", color: "var(--kids-text-secondary)", margin: "8px 0 0" }}>
                  La aceptación aquí es solo visual y no persiste entre sesiones. No implica firma ni verificación real.
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
      <Alert title="Autorización y revocación">
        En el servicio real podrás revocar autorizaciones desde esta sección. Las revocaciones pueden limitar el acceso al portal profesional. Coordina con el equipo de soporte antes de revocar documentos de habilitación.
      </Alert>
    </div>
  );
}

export default function AccountScreen({ prof, go }: Props) {
  return (
    <>
      <header className="prof-section-head">
        <div>
          <span className="prof-eyebrow">MI CUENTA</span>
          <h1>{prof.name}</h1>
          <p>{prof.specialty}{prof.institution ? ` · ${prof.institution}` : ""}</p>
        </div>
        <Button variant="secondary" onClick={() => go("dashboard")}>← Inicio</Button>
      </header>

      <Tabs items={[
        { label: "Mi perfil", content: <ProfileTab prof={prof} /> },
        { label: "Mi plan", content: <PlanTab prof={prof} /> },
        { label: "Documentos", content: <DocsTab /> },
      ]} />
    </>
  );
}
