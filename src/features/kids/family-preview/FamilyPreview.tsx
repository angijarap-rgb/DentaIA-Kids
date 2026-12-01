"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Alert, Avatar, Badge, Button, Card, Checkbox, EmptyState, Input, Select, Skeleton, Textarea } from "@/design-system/components";
import { DENTITIONS, toothName, type Dentition } from "@/features/kids/dental-model";
import DentiFamily from "./DentiFamily";
import { FAMILY_DOCS, FREE_FAMILY_FEATURES, LIMA_DISTRICTS, PRO_FAMILY_FEATURES, appointmentTypeLabel, captureViews, demoFamily, validateCaptureFile, type CaptureView, type DirectoryEntry, type FamilyAppointment, type FamilyProfileView, type FamilySnapshot, type FamilyView, type KidsPlan, type UiStatus } from "./model";
import "@/design-system/tokens.css";
import "./family-preview.css";

const DentalViewer = dynamic(() => import("@/features/kids/DentalViewer"), { ssr: false, loading: () => <Skeleton /> });

const NAV_VIEWS: { id: FamilyView; label: string; icon: string; group: string }[] = [
  { id: "panel",      label: "Inicio",       icon: "⌂", group: "principal" },
  { id: "perfiles",   label: "Mis hijos",    icon: "◉", group: "principal" },
  { id: "captura",    label: "Evaluaciones", icon: "▣", group: "principal" },
  { id: "historial",  label: "Historial",    icon: "◷", group: "principal" },
  { id: "odontograma",label: "Odontograma",  icon: "♢", group: "principal" },
  { id: "directorio", label: "Directorio",   icon: "⊹", group: "servicios" },
  { id: "citas",      label: "Citas",        icon: "◫", group: "servicios" },
  { id: "cuenta",     label: "Mi cuenta",    icon: "◈", group: "cuenta" },
  { id: "permisos",   label: "Privacidad",   icon: "◇", group: "cuenta" },
  { id: "documentos", label: "Documentos",   icon: "▤", group: "cuenta" },
];
const validViews: FamilyView[] = ["acceso", "onboarding", "panel", "perfiles", "captura", "historial", "resultado", "odontograma", "permisos", "directorio", "citas", "plan", "documentos", "cuenta", "estados"];
const learnDestination = "/kids/demo?destino=espacio-infantil";

function Brand({ isPro }: { isPro?: boolean }) {
  return <span className="family-brand">
    <span aria-hidden="true" className="family-brand-mark">✦</span>
    <strong>DentaIA</strong>
    <span className="family-brand-pill">Kids</span>
    {isPro && <span className="family-brand-pro" aria-label="Plan Pro activo">PRO</span>}
  </span>;
}
function SectionHead({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <header className="family-section-head"><div>{eyebrow && <span className="family-eyebrow">{eyebrow}</span>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</header>;
}
function TinyLink({ children, onClick }: { children: React.ReactNode; onClick: () => void }) { return <button type="button" className="family-text-button" onClick={onClick}>{children} <span aria-hidden="true">→</span></button>; }
function formatDate(value: string) { return new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`)); }

export type ConnectedFamilyProps = {
  snapshot: FamilySnapshot;
  userEmail: string;
  onSignOut: () => void;
  onCreateProfile: (alias: string, ageGroup: string, relationship: string) => Promise<string | null>;
  onReload: () => void;
  captureSlot: (profileId: string, ageGroup: string) => React.ReactNode;
  permissionsSlot: (profileId: string, alias: string) => React.ReactNode;
  historySlot?: (profileId: string) => React.ReactNode;
};

export default function FamilyPreview({ connected }: { connected?: ConnectedFamilyProps }) {
  const initialSnapshot = connected?.snapshot ?? demoFamily;
  const [view, setView] = useState<FamilyView>(() => {
    if (connected) {
      return connected.snapshot.profiles.length === 0 ? "onboarding" : "panel";
    }
    return "panel";
  });
  const [snapshot, setSnapshot] = useState<FamilySnapshot>(initialSnapshot);
  const [profileId, setProfileId] = useState(initialSnapshot.profiles[0]?.id ?? "");
  const [notice, setNotice] = useState("");
  const [uiStatus, setUiStatus] = useState<UiStatus>("idle");
  const [showMore, setShowMore] = useState(false);
  const [appointmentProfessionalId, setAppointmentProfessionalId] = useState<string | null>(null);

  // Keep local snapshot in sync when connected.snapshot changes (e.g. after reload)
  const prevSnapshotRef = useRef(initialSnapshot);
  useEffect(() => {
    if (connected && connected.snapshot !== prevSnapshotRef.current) {
      prevSnapshotRef.current = connected.snapshot;
      setSnapshot(connected.snapshot);
      if (!connected.snapshot.profiles.find(p => p.id === profileId)) {
        setProfileId(connected.snapshot.profiles[0]?.id ?? "");
      }
    }
  }, [connected, connected?.snapshot, profileId]);

  const selected = snapshot.profiles.find(item => item.id === profileId) ?? snapshot.profiles[0];
  const isPro = snapshot.subscription.plan === "pro" && snapshot.subscription.mode !== "inactive";

  useEffect(() => {
    function syncHash() { const target = window.location.hash.slice(1); if (validViews.includes(target as FamilyView)) setView(target as FamilyView); }
    syncHash(); window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);
  function go(next: FamilyView) { setNotice(""); setUiStatus("idle"); setShowMore(false); setView(next); window.location.hash = next; window.scrollTo({ top: 0, behavior: "smooth" }); }
  function updateProfile(profile: FamilyProfileView) {
    if (!connected) {
      setSnapshot(old => ({ ...old, profiles: old.profiles.map(item => item.id === profile.id ? profile : item) }));
      setNotice("Cambios guardados en esta demostración. No se enviaron a ningún servicio.");
    }
  }
  function addProfile(profile: FamilyProfileView & { relationship?: string }) {
    if (connected) {
      connected.onCreateProfile(profile.alias, profile.ageGroup, profile.relationship ?? "").then(newId => {
        if (!newId) { setNotice("No se pudo crear el perfil. Inténtalo de nuevo."); return; }
        setProfileId(newId);
        connected.onReload();
        go("captura");
        setNotice("Perfil guardado.");
      }).catch(() => setNotice("No se pudo crear el perfil. Inténtalo de nuevo."));
    } else {
      setSnapshot(old => ({ ...old, profiles: [...old.profiles, profile] }));
      setProfileId(profile.id);
      go("panel");
      setNotice("Perfil de demostración creado en memoria.");
    }
  }

  const groups = [
    { label: "Principal",  ids: ["panel", "perfiles", "captura", "historial", "odontograma"] },
    { label: "Servicios",  ids: ["directorio", "citas"] },
    { label: "Mi cuenta",  ids: ["cuenta", "permisos", "documentos"] },
  ];

  return <div className="family-preview">
    <aside className="family-sidebar">
      <Link href="/" aria-label="DentaIA Kids · inicio"><Brand isPro={isPro} /></Link>
      <div className="family-current"><Avatar name={selected?.alias ?? "Niño"} size="sm" /><span><strong>{selected?.alias ?? "Sin perfil"}</strong><small>{selected?.ageGroup ?? ""}</small></span></div>
      <nav aria-label="Familia">
        {groups.map(group => {
          const items = NAV_VIEWS.filter(v => group.ids.includes(v.id));
          return <div key={group.label} className="family-nav-group">
            <span className="family-nav-group-label">{group.label}</span>
            <ul>{items.map(item => <li key={item.id}><button type="button" className={view === item.id || (item.id === "historial" && view === "resultado") ? "active" : ""} aria-current={view === item.id ? "page" : undefined} onClick={() => go(item.id)}><span aria-hidden="true">{item.icon}</span>{item.label}</button></li>)}</ul>
          </div>;
        })}
        <div className="family-nav-group">
          <ul><li><Link href={learnDestination}>♧ Aprender</Link></li></ul>
        </div>
      </nav>
      <div className="family-sidebar-bottom">
        {connected ? <>
          <strong>Sesión activa</strong>
          <p>{connected.userEmail}</p>
          <button type="button" onClick={connected.onSignOut}>Cerrar sesión</button>
        </> : <>
          <strong>Prototipo demostrativo</strong>
          <p>Datos ficticios. No se guardan fotos ni se generan diagnósticos.</p>
          <button type="button" onClick={() => go("acceso")}>Ver acceso y onboarding</button>
        </>}
      </div>
    </aside>
    <div className="family-main-wrap">
      <div className="family-topbar"><Brand isPro={isPro} />{connected && selected && <span className="family-topbar-profile">{selected.alias}</span>}{connected && <button type="button" className="family-topbar-signout" onClick={connected.onSignOut}>Cerrar sesión</button>}{!connected && <Badge tone="warning">DEMO · DATOS SINTÉTICOS</Badge>}</div>
      <main id="contenido" className="family-main">
        {notice && <div className="family-notice"><Alert tone="success" title="Listo">{notice}</Alert></div>}
        {uiStatus === "loading" && <div role="status" className="family-status"><Skeleton /><Skeleton width="60%" /><p>Cargando vista de demostración…</p><Button onClick={() => setUiStatus("idle")}>Volver</Button></div>}
        {uiStatus === "error" && <div className="family-status"><Alert tone="error" title="No pudimos cargar esta vista">Comprueba la conexión y vuelve a intentarlo. Esta pantalla solo representa el estado visual.</Alert><Button onClick={() => setUiStatus("idle")}>Reintentar</Button></div>}
        {uiStatus === "empty" && <EmptyState title="Todavía no hay información" description="Cuando agregues datos de demostración aparecerán aquí." action={<Button onClick={() => setUiStatus("idle")}>Volver al contenido</Button>} />}
        {(uiStatus === "idle" || uiStatus === "success") && <>
          {view === "acceso"      && <AccessScreen go={go} setNotice={setNotice} />}
          {view === "onboarding"  && <ProfileForm onSave={addProfile} onCancel={() => go("panel")} onboarding connected={connected ? { onSubmit: (e) => { e.preventDefault(); const d = new FormData(e.currentTarget); const alias = String(d.get("alias") ?? "").trim(); const ageGroup = String(d.get("ageGroup") ?? ""); if ([...alias].length >= 2 && ageGroup) addProfile({ id: `new-${Date.now()}`, alias, ageGroup, relationship: String(d.get("relationship") ?? "") }); }, busy: false } : undefined} />}
          {view === "panel"       && <Dashboard snapshot={snapshot} selected={selected} setProfileId={setProfileId} go={go} />}
          {view === "perfiles"    && <ProfilesScreen profiles={snapshot.profiles} selectedId={profileId} setProfileId={setProfileId} updateProfile={updateProfile} addProfile={addProfile} go={go} readOnly={Boolean(connected)} />}
          {view === "captura"     && (connected ? (selected ? connected.captureSlot(selected.id, selected.ageGroup) : <p role="status">Preparando tu espacio…</p>) : <CaptureScreen profile={selected} profiles={snapshot.profiles} selectProfile={setProfileId} go={go} setNotice={setNotice} onCapture={() => { setSnapshot(old => ({ ...old, captures: [{ id: `demo-${Date.now()}`, profileId: selected!.id, date: new Date().toISOString().slice(0, 10), status: "pending", views: ["front", "right", "left"] }, ...old.captures] })); }} />)}
          {view === "historial"   && (connected?.historySlot && selected ? connected.historySlot(selected.id) : <HistoryScreen snapshot={snapshot} selected={selected} go={go} />)}
          {view === "resultado"   && <ResultScreen snapshot={snapshot} selected={selected} go={go} />}
          {view === "odontograma" && <OdontogramScreen snapshot={snapshot} selected={selected} go={go} />}
          {view === "permisos"    && (connected && selected ? connected.permissionsSlot(selected.id, selected.alias) : <PermissionsScreen snapshot={snapshot} selected={selected} onChange={(id, active) => { setSnapshot(old => ({ ...old, access: old.access.map(item => item.id === id ? { ...item, active } : item) })); setNotice(active ? "Permiso de ejemplo activado en memoria." : "Permiso de ejemplo revocado en memoria."); }} />)}
          {view === "directorio"  && <GeoDirectoryScreen snapshot={snapshot} setNotice={setNotice} onAppointment={id => { setAppointmentProfessionalId(id); go("citas"); }} />}
          {view === "citas"       && <AppointmentsScreen snapshot={snapshot} selected={selected} setSnapshot={setSnapshot} go={go} preferredProfessionalId={appointmentProfessionalId} clearPreferred={() => setAppointmentProfessionalId(null)} />}
          {view === "plan"        && <PlanScreen snapshot={snapshot} />}
          {view === "cuenta"      && <AccountScreen snapshot={snapshot} go={go} />}
          {view === "documentos"  && <DocumentsScreen />}
          {view === "estados"     && <StatesScreen setStatus={setUiStatus} go={go} />}
        </>}
      </main>
      <nav className="family-mobile-nav" aria-label="Navegación familiar móvil">
        {NAV_VIEWS.filter(item => ["panel", "captura", "odontograma", "perfiles"].includes(item.id)).map(item => <button type="button" key={item.id} aria-label={item.label} aria-current={view === item.id ? "page" : undefined} onClick={() => go(item.id)}><span aria-hidden="true">{item.icon}</span><small>{item.label}</small></button>)}
        <button type="button" aria-label="Más opciones" aria-expanded={showMore} aria-controls="family-mobile-more" onClick={() => setShowMore(open => !open)}><span aria-hidden="true">☰</span><small>Más</small></button>
        {showMore && <div id="family-mobile-more" className="family-mobile-more">
          <button onClick={() => go("historial")}>Historial</button>
          <button onClick={() => go("directorio")}>Directorio</button>
          <button onClick={() => go("citas")}>Citas</button>
          <button onClick={() => go("cuenta")}>Mi cuenta</button>
          <button onClick={() => go("permisos")}>Privacidad y permisos</button>
          <button onClick={() => go("documentos")}>Documentos</button>
          <button onClick={() => go("acceso")}>Acceso y onboarding</button>
          <Link href={learnDestination}>Aprender · vista previa</Link>
        </div>}
      </nav>
      <DentiFamily />
    </div>
  </div>;
}

/* ── Access ── */
function AccessScreen({ go, setNotice }: { go: (view: FamilyView) => void; setNotice: (value: string) => void }) {
  const [mode, setMode] = useState<"login" | "register" | "recover">("register");
  const [guardian, setGuardian] = useState(false); const [terms, setTerms] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (mode === "recover") { setNotice("En una cuenta real se enviaría un correo de recuperación. No se envió nada en esta demo."); return; } go(mode === "register" ? "onboarding" : "panel"); }
  return <div className="family-auth"><div className="family-auth-form"><span className="family-eyebrow">{mode === "register" ? "PASO 1 DE 2" : "ACCESO FAMILIAR"}</span><h1>{mode === "register" ? "Crea tu cuenta de tutor" : mode === "login" ? "Bienvenida de nuevo" : "Recupera tu acceso"}</h1><p>{mode === "register" ? "Usaremos tu correo para confirmar la cuenta y avisarte del estado de las revisiones." : "Esta pantalla es una demostración: no crea ni consulta cuentas."}</p>
    <form onSubmit={submit} className="family-stack">{mode === "register" && <Input label="Nombre y apellido" name="name" required minLength={2} placeholder="Carla Quispe" />}<Input label="Correo electrónico" name="email" type="email" autoComplete="email" required placeholder="nombre@ejemplo.com" />{mode !== "recover" && <Input label="Contraseña" name="password" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} minLength={mode === "register" ? 10 : undefined} required hint={mode === "register" ? "Mínimo 10 caracteres." : undefined} />}
      {mode === "register" && <><Checkbox label="Soy madre, padre o tutor legal de los niños que registraré." checked={guardian} onChange={event => setGuardian(event.target.checked)} /><Checkbox label="Acepto los términos y la política de privacidad de datos pediátricos." checked={terms} onChange={event => setTerms(event.target.checked)} /></>}
      <Button type="submit" disabled={mode === "register" && (!guardian || !terms)}>{mode === "register" ? "Crear cuenta" : mode === "login" ? "Ingresar" : "Continuar"} →</Button></form>
      <div className="family-auth-links"><button onClick={() => setMode(mode === "register" ? "login" : "register")}>{mode === "register" ? "¿Ya tienes cuenta? Ingresar" : "Crear una cuenta"}</button>{mode === "login" && <button onClick={() => setMode("recover")}>¿Olvidaste tu contraseña?</button>}</div>
    </div><aside className="family-auth-aside"><span className="family-tooth" aria-hidden="true">✦</span><h2>Una cuenta para toda la familia</h2><p>Como tutor, administras los perfiles de tus hijos y decides con qué profesionales compartir su información.</p><ul><li>Hasta 5 perfiles infantiles</li><li>Sin documento de identidad del niño</li><li>Tú controlas cada permiso</li></ul></aside></div>;
}

/* ── ProfileForm ── */
export function ProfileForm({ initial, onSave, onCancel, onboarding = false, connected }: {
  initial?: FamilyProfileView;
  onSave?: (profile: FamilyProfileView) => void;
  onCancel?: () => void;
  onboarding?: boolean;
  connected?: { onSubmit: (event: FormEvent<HTMLFormElement>) => void; busy: boolean };
}) {
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const data = new FormData(event.currentTarget); const alias = String(data.get("alias") ?? "").trim(); const birthDate = String(data.get("birthDate") ?? ""); const notes = String(data.get("notes") ?? "").trim(); const ageGroup = String(data.get("ageGroup") ?? ""); if ([...alias].length < 2 || [...alias].length > 40 || !ageGroup) { setError("El apodo debe tener entre 2 y 40 caracteres y debes elegir un rango de edad."); return; } if (birthDate && new Date(birthDate) > new Date()) { setError("La fecha de nacimiento no puede ser futura."); return; } onSave?.({ id: initial?.id ?? `demo-${Date.now()}`, alias, ageGroup, birthDate, notes }); }
  return <section className={onboarding ? "family-auth-form family-onboarding" : "family-profile-form"}><span className="family-eyebrow">{onboarding ? "PASO 2 DE 2" : initial ? "EDITAR PERFIL" : "NUEVO PERFIL"}</span><h1>{onboarding ? "Registra a tu hijo o hija" : initial ? `Editar perfil de ${initial.alias}` : "Agregar perfil infantil"}</h1><p>{connected ? "Usa datos sintéticos. Se guardarán el alias, rango de edad y parentesco." : "Usa datos ficticios en esta demostración. La fecha y las observaciones requieren un contrato nuevo antes de persistirse."}</p>
    <form onSubmit={connected?.onSubmit ?? submit} className="family-stack"><Input label={connected ? "Alias del perfil" : "Nombre o apodo"} name="alias" defaultValue={initial?.alias} required minLength={2} maxLength={40} hint="Puede ser solo el nombre de pila." />{!connected && <Input label="Fecha de nacimiento" name="birthDate" type="date" defaultValue={initial?.birthDate} max={new Date().toISOString().slice(0, 10)} />}<Select label="Rango de edad" name="ageGroup" defaultValue={initial?.ageGroup ?? ""} required><option value="" disabled>Selecciona un rango</option>{["0–5 años", "6–8 años", "9–12 años", "13–17 años"].map(group => <option key={group}>{group}</option>)}</Select>{connected && <Select label="Parentesco" name="relationship" required defaultValue=""><option value="" disabled>Selecciona tu parentesco</option><option value="madre">Madre</option><option value="padre">Padre</option><option value="tutor_legal">Tutor legal</option></Select>}{!connected && <Textarea label="Observaciones (opcional)" name="notes" defaultValue={initial?.notes} maxLength={300} hint="Solo como demostración; no introduzcas información clínica real." />}
      <Alert title="Tú controlas el acceso">Ningún profesional verá este perfil hasta que tú lo autorices.</Alert>{error && <Alert tone="error" title="Revisa el perfil">{error}</Alert>}<div className="family-actions">{onCancel && <Button type="button" variant="secondary" onClick={onCancel}>Atrás</Button>}<Button type="submit" loading={connected?.busy}>{connected ? "Agregar perfil" : "Guardar y continuar →"}</Button></div></form></section>;
}

/* ── Dashboard ── */
function Dashboard({ snapshot, selected, setProfileId, go }: { snapshot: FamilySnapshot; selected: FamilyProfileView; setProfileId: (id: string) => void; go: (view: FamilyView) => void }) {
  const capture = snapshot.captures.find(item => item.profileId === selected.id);
  const isPro = snapshot.subscription.plan === "pro";
  return <><SectionHead title={`Hola, ${snapshot.guardian}`} description={`Esto es lo más importante sobre ${selected.alias} hoy.`} action={<Button onClick={() => go("captura")}>Nueva evaluación →</Button>} />
    {isPro && <div className="family-pro-banner" role="status"><span className="family-plan-badge" aria-label="Plan Pro activo">PRO</span><span>DentaIA Kids Pro · Preview académico · sin cobros activos</span></div>}
    <div className="family-profile-chips" role="group" aria-label="Seleccionar perfil infantil">{snapshot.profiles.map(item => <button type="button" key={item.id} aria-pressed={selected.id === item.id} onClick={() => setProfileId(item.id)}><Avatar name={item.alias} size="sm" /><span><strong>{item.alias}</strong><small>{item.ageGroup} · dentición mixta</small></span></button>)}<button type="button" className="family-add-chip" onClick={() => go("perfiles")}>＋ Agregar perfil</button></div>
    <div className="family-dashboard-grid"><Card className="family-feature-card"><span className="family-eyebrow">SIGUIENTE PASO</span>{capture ? <><Badge tone="warning">Revisión pendiente</Badge><h2>La evaluación del {formatDate(capture.date)} espera revisión profesional</h2><p>La demostración confirma las vistas recibidas. No genera observaciones clínicas.</p><div className="family-actions"><Button onClick={() => go("resultado")}>Ver estado →</Button><Button variant="secondary" onClick={() => go("odontograma")}>Abrir odontograma</Button></div></> : <><h2>Comienza con una captura guiada</h2><p>Prepara tres fotografías de demostración.</p><Button onClick={() => go("captura")}>Empezar →</Button></>}</Card>
      <Card><span className="family-eyebrow">TU ESPACIO</span><h2>Controla lo que compartes</h2><p>Consulta o revoca el acceso profesional de cada perfil cuando quieras.</p><TinyLink onClick={() => go("permisos")}>Administrar permisos</TinyLink></Card></div>
    <div className="family-triple-grid"><Card><h3>Última evaluación</h3><div className="family-illustration" role="img" aria-label="Ilustración de una arcada dental, no fotografía clínica">✦</div><p>{capture ? `${selected.alias} · 3 fotografías de demostración` : "Sin capturas"}</p><TinyLink onClick={() => go("historial")}>Ver historial</TinyLink></Card><Card><h3>Odontograma de {selected.alias}</h3><div className="family-mini-arch" aria-hidden="true">{DENTITIONS.Temporal.upper.map(piece => <i key={piece} />)}</div><p>Representación ilustrativa, no imagen clínica.</p><TinyLink onClick={() => go("odontograma")}>Abrir</TinyLink></Card><Card><h3>Para aprender</h3><p>Explora hábitos de cepillado adecuados para tu familia.</p><Link href={learnDestination} className="family-inline-link">Ir a la vista previa de Learn →</Link></Card></div>
  </>;
}

/* ── ProfilesScreen ── */
function ProfilesScreen({ profiles, selectedId, setProfileId, updateProfile, addProfile, go, readOnly }: { profiles: FamilyProfileView[]; selectedId: string; setProfileId: (id: string) => void; updateProfile: (profile: FamilyProfileView) => void; addProfile: (profile: FamilyProfileView) => void; go: (view: FamilyView) => void; readOnly?: boolean }) {
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const current = profiles.find(item => item.id === editing);
  if (editing) return <ProfileForm key={editing} initial={current} onSave={profile => { if (editing === "new") addProfile(profile); else updateProfile(profile); setEditing(null); }} onCancel={() => setEditing(null)} />;
  return <><SectionHead eyebrow="PERFILES INFANTILES" title="Cada sonrisa tiene su espacio" description="Elige un perfil para consultar sus evaluaciones, odontograma y permisos." action={<Button onClick={() => readOnly ? go("onboarding") : setEditing("new")}>Agregar perfil ＋</Button>} />
    <div className="family-profile-grid">{profiles.map(item => <Card key={item.id} className={item.id === selectedId ? "family-profile-card selected" : "family-profile-card"}><Avatar name={item.alias} size="lg" /><Badge>{item.ageGroup}</Badge><h2>{item.alias}</h2><p>{item.birthDate ? `Nacimiento: ${formatDate(item.birthDate)}` : "Sin fecha registrada"}</p><div className="family-actions"><Button variant={item.id === selectedId ? "primary" : "secondary"} onClick={() => { setProfileId(item.id); go("panel"); }}>{item.id === selectedId ? "Perfil activo" : "Seleccionar"}</Button>{!readOnly && <Button variant="ghost" onClick={() => setEditing(item.id)}>Editar</Button>}</div></Card>)}</div>
    {readOnly ? <Alert title="Perfiles registrados">Los perfiles se guardaron con alias y rango de edad. Puedes agregar otro menor con el botón Agregar perfil.</Alert> : <Alert title="Datos mínimos">El contrato actual del PR #3 almacena alias y rango de edad. Fecha y observaciones se muestran solo en esta demo.</Alert>}</>;
}

/* ── CaptureScreen ── */
function CaptureScreen({ profile, profiles, selectProfile, go, setNotice, onCapture }: { profile: FamilyProfileView; profiles: FamilyProfileView[]; selectProfile: (id: string) => void; go: (view: FamilyView) => void; setNotice: (value: string) => void; onCapture: () => void }) {
  const [step, setStep] = useState<"consent" | "prepare" | "photos" | "review" | "done">("consent");
  const [saveConsent, setSaveConsent] = useState(false); const [analysisConsent, setAnalysisConsent] = useState(false); const [shareConsent, setShareConsent] = useState(false);
  const [files, setFiles] = useState<Partial<Record<CaptureView, File>>>({}); const [fileErrors, setFileErrors] = useState<Partial<Record<CaptureView, string>>>({});
  const [previews, setPreviews] = useState<Partial<Record<CaptureView, string>>>({}); const urls = useRef<string[]>([]); const [activeSlot, setActiveSlot] = useState(0);
  useEffect(() => () => { urls.current.forEach(url => URL.revokeObjectURL(url)); }, []);
  function releasePreviews() { urls.current.forEach(url => URL.revokeObjectURL(url)); urls.current = []; setPreviews({}); }
  function changeProfile(id: string) { releasePreviews(); setFiles({}); setFileErrors({}); selectProfile(id); }
  function choose(view: CaptureView, file?: File) { if (!file) return; const error = validateCaptureFile(file); setFileErrors(old => ({ ...old, [view]: error ?? undefined })); if (error) return; const oldUrl = previews[view]; if (oldUrl) { URL.revokeObjectURL(oldUrl); urls.current = urls.current.filter(url => url !== oldUrl); } const url = URL.createObjectURL(file); urls.current.push(url); setPreviews(old => ({ ...old, [view]: url })); setFiles(old => ({ ...old, [view]: file })); const index = captureViews.findIndex(item => item.id === view); if (index < 2) setActiveSlot(index + 1); }
  function clear(view: CaptureView) { const url = previews[view]; if (url) { URL.revokeObjectURL(url); urls.current = urls.current.filter(item => item !== url); } setFiles(old => ({ ...old, [view]: undefined })); setPreviews(old => ({ ...old, [view]: undefined })); setStep("photos"); setActiveSlot(captureViews.findIndex(item => item.id === view)); }
  function finish() { onCapture(); releasePreviews(); setStep("done"); setNotice("Captura de demostración registrada solo en memoria. No se subieron archivos."); setFiles({}); }
  const ready = captureViews.filter(item => files[item.id]).length;
  return <><SectionHead eyebrow="DENTAIA SCAN · DEMOSTRACIÓN" title={step === "prepare" ? "Prepara la cámara" : step === "photos" ? "Captura guiada" : step === "review" ? `Revisa las fotografías de ${profile.alias}` : step === "done" ? "Vistas recibidas" : "Nueva evaluación"} description={step === "review" ? "Comprueba que se vean los dientes antes de continuar." : "Tres fotografías guiadas, sin envío a servicios externos."} />
    <ol className="family-steps" aria-label="Pasos de evaluación">{["Perfil", "Consentimiento", "Preparación", "Fotografías", "Revisión"].map((label, index) => <li key={label} className={index <= ({ consent: 1, prepare: 2, photos: 3, review: 4, done: 4 }[step]) ? "current" : ""}><span>{index + 1}</span>{label}</li>)}</ol>
    {step === "consent" && <div className="family-two-col"><Card className="family-stack"><h2>¿A quién vas a evaluar?</h2><div className="family-profile-chips">{profiles.map(item => <button key={item.id} type="button" aria-pressed={item.id === profile.id} onClick={() => changeProfile(item.id)}><Avatar name={item.alias} size="sm" /><span><strong>{item.alias}</strong><small>{item.ageGroup}</small></span></button>)}</div><hr /><h3>Consentimientos para esta evaluación</h3><p>Son decisiones independientes. Puedes guardar fotos sin solicitar un análisis.</p><Checkbox label={`Guardar fotografías de ${profile.alias} en su historial privado.`} checked={saveConsent} onChange={event => setSaveConsent(event.target.checked)} /><Checkbox label="Solicitar análisis cuando el servicio esté disponible (no es un diagnóstico)." checked={analysisConsent} onChange={event => setAnalysisConsent(event.target.checked)} /><Checkbox label="Compartir automáticamente con un profesional autorizado." checked={shareConsent} onChange={event => setShareConsent(event.target.checked)} /><div className="family-actions"><Button variant="secondary" onClick={() => go("panel")}>Cancelar</Button><Button disabled={!saveConsent} onClick={() => setStep("prepare")}>Continuar →</Button></div></Card><Card className="family-muted-card"><h3>Antes de empezar</h3><ul><li>Toma unos 3 minutos.</li><li>Busca un lugar con buena luz.</li><li>Un adulto debe acompañar al niño.</li></ul><p>Esta demo no procesa imágenes ni aplica los consentimientos a una cuenta real.</p></Card></div>}
    {step === "prepare" && <><div className="family-triple-grid">{[["Luz", "Mira hacia una ventana o enciende una lámpara frente al niño."], ["Posición", "Que se siente con la cabeza apoyada y sonría mostrando los dientes."], ["Distancia", "Acerca la cámara sin tocar la boca."]].map(([title, text]) => <Card key={title}><span className="family-guide-icon" aria-hidden="true">✦</span><h2>{title}</h2><p>{text}</p></Card>)}</div><Alert title="Cámara o galería">Puedes usar el selector de cámara del dispositivo o subir fotografías desde la galería.</Alert><div className="family-actions"><Button variant="secondary" onClick={() => setStep("consent")}>Atrás</Button><Button onClick={() => setStep("photos")}>Continuar a fotos →</Button></div></>}
    {step === "photos" && <div className="family-camera"><div className="family-camera-head"><Button variant="ghost" onClick={() => setStep("prepare")}>× Salir</Button><div><span>PASO 4 DE 5 · FOTOGRAFÍA {activeSlot + 1} DE 3</span><h2>Vista {captureViews[activeSlot].label.toLowerCase()}</h2></div><span>{profile.alias}</span></div><div className="family-camera-stage"><div className="family-mouth" aria-hidden="true"><div>{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div></div><p>Acerca la cámara sin tocar la boca.</p></div><div className="family-camera-bottom"><div className="family-capture-slots">{captureViews.map((item, index) => <button type="button" key={item.id} aria-label={item.label} aria-pressed={index === activeSlot} onClick={() => setActiveSlot(index)}>{previews[item.id] ? <span className="family-slot-ready" aria-hidden="true">✓</span> : <span aria-hidden="true">▣</span>}<small>{item.label}</small></button>)}</div><div className="family-file-actions"><label className="family-file-button">Abrir cámara<input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={event => choose(captureViews[activeSlot].id, event.target.files?.[0])} /></label><label className="family-file-button secondary">Subir desde galería<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => choose(captureViews[activeSlot].id, event.target.files?.[0])} /></label></div>{fileErrors[captureViews[activeSlot].id] && <p role="alert">{fileErrors[captureViews[activeSlot].id]}</p>}<Button disabled={ready !== 3} onClick={() => setStep("review")}>Revisar {ready} de 3 fotos →</Button></div></div>}
    {step === "review" && <><div className="family-triple-grid">{captureViews.map(item => <Card key={item.id} className="family-review-card"><div className="family-photo-preview">{previews[item.id] ? <img src={previews[item.id]} alt={`Vista previa local · ${item.label}`} /> : <span>Sin fotografía</span>}</div><h3>{item.label}</h3><p>Vista cargada en este navegador.</p><Button variant="secondary" onClick={() => clear(item.id)}>Repetir foto</Button></Card>)}</div><Alert tone="warning" title="Sin análisis clínico">Esta demostración registra únicamente que se seleccionaron tres vistas. No infiere hallazgos ni diagnósticos.</Alert><div className="family-actions"><Button variant="secondary" onClick={() => setStep("photos")}>Volver a fotos</Button><Button onClick={finish}>Guardar demo →</Button></div></>}
    {step === "done" && <Card className="family-complete"><span aria-hidden="true">✓</span><h2>Las tres vistas están listas</h2><p>El historial de demostración muestra una nueva entrada pendiente de revisión. Los archivos no se enviaron ni guardaron.</p><div className="family-actions"><Button onClick={() => go("historial")}>Ver historial</Button><Button variant="secondary" onClick={() => { setStep("consent"); setSaveConsent(false); setAnalysisConsent(false); setShareConsent(false); }}>Nueva captura</Button></div></Card>}
  </>;
}

/* ── History ── */
function HistoryScreen({ snapshot, selected, go }: { snapshot: FamilySnapshot; selected: FamilyProfileView; go: (view: FamilyView) => void }) {
  const captures = snapshot.captures.filter(item => item.profileId === selected.id);
  return <><SectionHead eyebrow="EVALUACIONES" title={`Historial de ${selected.alias}`} description="Consulta las capturas de demostración y su estado de revisión." action={<Button onClick={() => go("captura")}>Nueva evaluación →</Button>} />
    {captures.length === 0 ? <EmptyState title="Aún no hay evaluaciones" description="Comienza con tres fotografías guiadas de demostración." action={<Button onClick={() => go("captura")}>Crear evaluación</Button>} /> : <div className="family-list">{captures.map(item => <Card key={item.id} className="family-history-card"><div className="family-history-icon" aria-hidden="true">▣</div><div><span className="family-eyebrow">{formatDate(item.date)}</span><h2>Evaluación de {selected.alias}</h2><p>{item.views.length} vistas registradas · contenido sintético</p></div><Badge tone={item.status === "pending" ? "warning" : "success"}>{item.status === "pending" ? "Revisión pendiente" : "Revisada"}</Badge><Button variant="secondary" onClick={() => go("resultado")}>Ver estado</Button></Card>)}</div>}
    <Alert title="Historial privado">En la integración real, las fotos se obtendrán del bucket privado del proyecto Kids con permisos vigentes. Esta demo no conserva archivos.</Alert></>;
}

/* ── Result ── */
function ResultScreen({ snapshot, selected, go }: { snapshot: FamilySnapshot; selected: FamilyProfileView; go: (view: FamilyView) => void }) {
  const capture = snapshot.captures.find(item => item.profileId === selected.id);
  return <><SectionHead eyebrow="EVALUACIONES › ESTADO" title="Estado de la evaluación" description={`${selected.alias} · ${capture ? formatDate(capture.date) : "Sin evaluación"}`} action={<Button variant="secondary" onClick={() => go("historial")}>Volver al historial</Button>} />
    {!capture ? <EmptyState title="Sin evaluación para mostrar" description="Cuando registres una captura, aparecerá aquí su estado." action={<Button onClick={() => go("captura")}>Nueva evaluación</Button>} /> : <div className="family-two-col"><Card className="family-stack"><Badge tone="warning">Pendiente de revisión profesional</Badge><h2>Se recibieron {capture.views.length} vistas de demostración</h2><p>Esta vista no presenta observaciones preliminares ni resultados clínicos. Un profesional autorizado podrá registrar una revisión cuando se integre el servicio.</p><div className="family-actions"><Button onClick={() => go("odontograma")}>Ver odontograma →</Button><Button variant="secondary" onClick={() => go("permisos")}>Compartir con profesional</Button></div></Card><Card className="family-muted-card"><h3>Qué sucede después</h3><ol><li>La familia decide con quién compartir el perfil.</li><li>Un profesional autorizado revisa la información.</li><li>Las observaciones reales aparecerían aquí.</li></ol></Card></div>}
  </>;
}

/* ── Odontogram ── */
function OdontogramScreen({ snapshot, selected, go }: { snapshot: FamilySnapshot; selected: FamilyProfileView; go: (view: FamilyView) => void }) {
  const [dentition, setDentition] = useState<Dentition>("Temporal"); const [selectedTooth, setSelectedTooth] = useState("54"); const [mode, setMode] = useState<"2d" | "3d">("2d");
  const entries = snapshot.teeth.filter(item => item.profileId === selected.id && item.tooth === selectedTooth);
  return <><SectionHead eyebrow="ODONTOGRAMA" title={`Odontograma de ${selected.alias}`} description="Toca una pieza para explorar su historial. La forma dental es ilustrativa." action={<Button variant="secondary" onClick={() => go("historial")}>Ver evaluaciones</Button>} />
    <div className="family-segments" role="group" aria-label="Vista de odontograma"><button type="button" aria-pressed={mode === "2d"} onClick={() => setMode("2d")}>2D</button><button type="button" aria-pressed={mode === "3d"} onClick={() => setMode("3d")}>3D ilustrativo</button></div>
    <div className="family-two-col family-odontogram-grid"><Card className="family-dental-card"><div className="family-actions family-dental-controls"><Select label="Dentición" value={dentition} onChange={event => { const next = event.target.value as Dentition; setDentition(next); setSelectedTooth(DENTITIONS[next].upper[0]); }}>{Object.keys(DENTITIONS).map(option => <option key={option}>{option}</option>)}</Select><Badge>{DENTITIONS[dentition].description}</Badge></div>
      {mode === "2d" ? <div className="family-arches" role="group" aria-label="Piezas dentales"><h3>Arcada superior</h3><div className="family-tooth-row">{DENTITIONS[dentition].upper.map(piece => <button key={piece} type="button" aria-pressed={selectedTooth === piece} aria-label={`Pieza ${piece}: ${toothName(piece)}`} onClick={() => setSelectedTooth(piece)}><span aria-hidden="true">♢</span>{piece}</button>)}</div><div className="family-arch-gap" /><div className="family-tooth-row">{DENTITIONS[dentition].lower.map(piece => <button key={piece} type="button" aria-pressed={selectedTooth === piece} aria-label={`Pieza ${piece}: ${toothName(piece)}`} onClick={() => setSelectedTooth(piece)}><span aria-hidden="true">♢</span>{piece}</button>)}</div><h3>Arcada inferior</h3></div> : <div className="family-3d"><DentalViewer dentition={dentition} selectedTooth={selectedTooth} onDentitionChange={setDentition} onToothChange={setSelectedTooth} /><p>Modelo ilustrativo. No reproduce la anatomía individual de {selected.alias}.</p></div>}
      </Card><Card className="family-stack"><span className="family-eyebrow">PIEZA SELECCIONADA</span><h2>Pieza {selectedTooth}</h2><p>{toothName(selectedTooth)}</p><Badge tone={entries.length ? "info" : "success"}>{entries.length ? "Con registros" : "Sin registros"}</Badge><h3>Historial de la pieza</h3>{entries.length ? <ol className="family-timeline">{entries.map(item => <li key={`${item.tooth}-${item.date}`}><strong>{item.status}</strong><span>{formatDate(item.date)} · {item.author}</span><p>{item.note}</p></li>)}</ol> : <p>No hay observaciones registradas para esta pieza.</p>}<Alert title="Representación ilustrativa">El odontograma muestra registros disponibles; no es una imagen ni una evaluación clínica.</Alert></Card></div>
  </>;
}

/* ── Permissions ── */
export function PermissionsLayout({ alias, access, form }: {
  alias: string;
  access: React.ReactNode;
  form: React.ReactNode;
}) {
  return <>
    <SectionHead eyebrow="PRIVACIDAD" title={`Acceso a la información de ${alias}`}
      description="Decide qué profesional puede consultar el historial y revoca el permiso cuando quieras." />
    <div className="family-two-col">
      <Card className="family-stack"><h2>Profesionales con acceso</h2>{access}</Card>
      <Card className="family-stack"><h2>Compartir con un profesional</h2>{form}</Card>
    </div>
  </>;
}

function PermissionsScreen({ snapshot, selected, onChange }: { snapshot: FamilySnapshot; selected: FamilyProfileView; onChange: (id: string, active: boolean) => void }) {
  const [confirmed, setConfirmed] = useState(false); const [code, setCode] = useState(""); const [error, setError] = useState(""); const [localAccess, setLocalAccess] = useState<string[]>([]);
  function grant(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (!confirmed || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(code)) { setError("Confirma el permiso e ingresa un UUID profesional válido."); return; } setLocalAccess(old => [...old, code]); setCode(""); setConfirmed(false); setError(""); }
  return <PermissionsLayout alias={selected.alias} access={<>{snapshot.access.filter(item => item.active).length === 0 && localAccess.length === 0 ? <p>No has compartido este perfil.</p> : <div className="family-list">{snapshot.access.filter(item => item.active).map(item => <div key={item.id} className="family-access-row"><Avatar name={item.name} /><div><strong>{item.name}</strong><p>{item.specialty}</p></div><Button variant="secondary" onClick={() => onChange(item.id, false)}>Revocar acceso</Button></div>)}{localAccess.map(item => <div key={item} className="family-access-row"><Avatar name="Profesional" /><div><strong>Código de demostración</strong><p>{item}</p></div><Button variant="secondary" onClick={() => setLocalAccess(old => old.filter(code => code !== item))}>Revocar acceso</Button></div>)}</div>}<Alert title="Control familiar">En el servicio Kids, el permiso se aplica solo a este perfil. Revocar impide nuevas lecturas autorizadas.</Alert></>} form={<><p>Solicita el código al odontólogo. Esta demostración solo valida su formato; no concede acceso real.</p><form onSubmit={grant} className="family-stack"><Input label="Código profesional (UUID)" value={code} onChange={event => setCode(event.target.value)} required maxLength={36} autoComplete="off" /><Checkbox label={`Autorizo el acceso al perfil de ${selected.alias} y sus evaluaciones.`} checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />{error && <Alert tone="error" title="Revisa el permiso">{error}</Alert>}<Button type="submit" disabled={!confirmed}>Compartir perfil</Button></form></>} />;
}

/* ── Account (Mi cuenta) ── */
function AccountScreen({ snapshot, go }: { snapshot: FamilySnapshot; go: (view: FamilyView) => void }) {
  const [tab, setTab] = useState<"perfil" | "plan" | "documentos">("perfil");
  return <>
    <SectionHead eyebrow="MI CUENTA" title={`Hola, ${snapshot.guardian}`} description="Administra tu perfil, plan y documentos legales." />
    <div className="family-segments" style={{ marginBottom: 24 }} role="tablist">
      {(["perfil", "plan", "documentos"] as const).map(t => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t === "perfil" ? "Perfil de tutor" : t === "plan" ? "Mi plan" : "Documentos"}</button>)}
    </div>
    {tab === "perfil" && <div className="family-two-col">
      <Card className="family-stack">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Avatar name={snapshot.guardian} size="lg" />
          <div><strong style={{ display: "block", fontSize: "1.2rem" }}>{snapshot.guardian}</strong><small style={{ color: "var(--kids-text-secondary)" }}>Tutor registrado · cuenta de demostración</small></div>
        </div>
        <Alert title="Titular de la cuenta">Como tutor, eres el titular de la cuenta y suscripción. Los menores son perfiles dependientes y no contratan planes.</Alert>
        <div className="family-actions">
          <Button variant="secondary" onClick={() => go("perfiles")}>Gestionar perfiles infantiles →</Button>
          <Button variant="ghost" onClick={() => go("permisos")}>Administrar permisos</Button>
        </div>
      </Card>
      <Card className="family-muted-card family-stack">
        <span className="family-eyebrow">PERFILES ACTIVOS</span>
        {snapshot.profiles.map(p => <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10 }}><Avatar name={p.alias} size="sm" /><div><strong>{p.alias}</strong><small style={{ display: "block", color: "var(--kids-text-secondary)" }}>{p.ageGroup}</small></div></div>)}
      </Card>
    </div>}
    {tab === "plan" && <PlanScreen snapshot={snapshot} />}
    {tab === "documentos" && <DocumentsScreen />}
  </>;
}

/* ── States (dev only, hidden from nav) ── */
function StatesScreen({ setStatus, go }: { setStatus: (status: UiStatus) => void; go: (view: FamilyView) => void }) {
  return <><SectionHead eyebrow="ESTADOS ALTERNATIVOS" title="Comprueba los estados del flujo" description="Controles de desarrollo para revisar mensajes, salidas y diseño adaptable." />
    <div className="family-triple-grid"><Card><h2>Datos del panel</h2><p>Revisa carga, error y vacío.</p><div className="family-actions"><Button variant="secondary" onClick={() => setStatus("loading")}>Carga</Button><Button variant="secondary" onClick={() => setStatus("error")}>Error</Button><Button variant="secondary" onClick={() => setStatus("empty")}>Vacío</Button></div></Card><Card><h2>Cámara denegada</h2><p>Permite el acceso en la configuración del navegador o sube fotografías desde la galería.</p><Button onClick={() => go("captura")}>Ir a captura</Button></Card><Card><h2>Sesión expirada</h2><p>Ingresa nuevamente para continuar. Los cambios guardados no se perderían.</p><Button onClick={() => go("acceso")}>Ingresar</Button></Card></div>
    <div className="family-triple-grid"><Alert tone="warning" title="Foto poco nítida">Repite la vista antes de continuar. No se infiere la calidad de imágenes en esta demo.</Alert><Alert tone="error" title="Conexión interrumpida">Conserva las fotos seleccionadas y vuelve a intentar cuando regreses.</Alert><Alert title="Sin evaluaciones">Comienza una captura guiada para ver el historial del perfil.</Alert></div>
  </>;
}

/* ── Geographic Directory ── */
type GeoState = "idle" | "requesting" | "granted" | "denied";

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function GeoDirectoryScreen({ snapshot, setNotice, onAppointment }: { snapshot: FamilySnapshot; setNotice: (msg: string) => void; onAppointment: (id: string) => void }) {
  const [mapMode, setMapMode] = useState<"lista" | "mapa">("lista");
  const [geoState, setGeoState] = useState<GeoState>("idle");
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [radiusKm, setRadiusKm] = useState(10);
  const [district, setDistrict] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("Todas");
  const [modalityFilter, setModalityFilter] = useState<"all" | "presencial" | "teleconsulta">("all");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);

  const specialties = ["Todas", ...Array.from(new Set(snapshot.directory.map(d => d.specialty)))];

  function requestGeo() {
    if (!navigator.geolocation) { setGeoState("denied"); return; }
    setGeoState("requesting");
    navigator.geolocation.getCurrentPosition(
      pos => { setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setGeoState("granted"); setNotice("Ubicación obtenida. Resultados ordenados por proximidad. No se envió tu ubicación a ningún servicio."); },
      () => { setGeoState("denied"); }
    );
  }

  const withDistance = snapshot.directory.map(d => ({
    ...d,
    distanceKm: userCoords ? haversineKm(userCoords.lat, userCoords.lng, d.coords.lat, d.coords.lng) : null,
  }));

  const filtered = withDistance
    .filter(d => d.distanceKm === null || d.distanceKm <= radiusKm)
    .filter(d => !district || d.district === district)
    .filter(d => specialtyFilter === "Todas" || d.specialty === specialtyFilter)
    .filter(d => modalityFilter === "all" || d.modalities.includes(modalityFilter))
    .filter(d => !availableOnly || d.available)
    .sort((a, b) => {
      if (a.distanceKm !== null && b.distanceKm !== null) return a.distanceKm - b.distanceKm;
      if (a.available !== b.available) return a.available ? -1 : 1;
      return 0;
    });

  const detail = detailId ? snapshot.directory.find(d => d.id === detailId) : null;

  return <>
    <SectionHead eyebrow="DIRECTORIO GEOGRÁFICO" title="Encuentra un odontólogo" description="Busca por distrito, especialidad o modalidad. Solicita acceso desde aquí." />
    <Alert title="Directorio de demostración">Los profesionales mostrados son ficticios con coordenadas sintéticas de Lima. No se realizan solicitudes reales.</Alert>

    {/* Controls */}
    <div className="family-geo-controls">
      <div className="family-geo-location">
        {geoState === "idle" && <button type="button" className="family-geo-btn" onClick={requestGeo}>📍 Usar mi ubicación</button>}
        {geoState === "requesting" && <span className="family-geo-status">Obteniendo ubicación…</span>}
        {geoState === "granted" && <span className="family-geo-status family-geo-ok">✓ Ordenado por distancia</span>}
        {geoState === "denied" && <span className="family-geo-status">Ubicación no disponible</span>}
        <span className="family-geo-sep">o</span>
        <Select label="" value={district} onChange={e => setDistrict(e.target.value)} style={{ minWidth: 180 }}>
          <option value="">Todos los distritos</option>
          {LIMA_DISTRICTS.map(d => <option key={d}>{d}</option>)}
        </Select>
        {userCoords && <label className="family-geo-radius">Radio <select aria-label="Radio de búsqueda" value={radiusKm} onChange={e => setRadiusKm(Number(e.target.value))}><option value={5}>5 km</option><option value={10}>10 km</option><option value={25}>25 km</option><option value={50}>50 km</option></select></label>}
      </div>
      <div className="family-geo-filters">
        <Select label="" value={specialtyFilter} onChange={e => setSpecialtyFilter(e.target.value)}>
          {specialties.map(s => <option key={s}>{s}</option>)}
        </Select>
        <div className="family-segments" role="group" aria-label="Modalidad">
          {(["all", "presencial", "teleconsulta"] as const).map(f => <button key={f} type="button" aria-pressed={modalityFilter === f} onClick={() => setModalityFilter(f)}>{f === "all" ? "Todas" : f === "presencial" ? "Presencial" : "Teleconsulta"}</button>)}
        </div>
        <label className="family-geo-check"><input type="checkbox" checked={availableOnly} onChange={e => setAvailableOnly(e.target.checked)} /> Solo disponibles</label>
      </div>
    </div>

    {/* Map / List toggle */}
    <div className="family-geo-tabs" role="tablist">
      <button type="button" role="tab" aria-selected={mapMode === "lista"} onClick={() => setMapMode("lista")}>☰ Lista ({filtered.length})</button>
      <button type="button" role="tab" aria-selected={mapMode === "mapa"} onClick={() => setMapMode("mapa")}>⊹ Mapa</button>
    </div>

    {mapMode === "mapa" && <GeoMapView entries={filtered} userCoords={userCoords} onSelect={setDetailId} selectedId={detailId} />}

    {mapMode === "lista" && <>
      {filtered.length === 0
        ? <EmptyState title="Sin resultados" description="Ajusta los filtros o amplía el radio para ver más profesionales." action={<Button onClick={() => { setDistrict(""); setSpecialtyFilter("Todas"); setModalityFilter("all"); setAvailableOnly(false); setRadiusKm(50); }}>Limpiar filtros</Button>} />
        : <div className="family-profile-grid" style={{ marginTop: 20 }}>
            {filtered.map(d => <GeoDirectoryCard key={d.id} entry={d} distanceKm={d.distanceKm} onDetail={() => setDetailId(d.id)} onRequest={() => { setNotice(`Solicitud de acceso a ${d.name} registrada en esta demo.`); }} onAppointment={() => onAppointment(d.id)} />)}
          </div>
      }
    </>}

    {detail && <GeoDetailPanel entry={detail} onClose={() => setDetailId(null)} onRequest={() => { setNotice(`Solicitud de acceso a ${detail.name} registrada en esta demo.`); setDetailId(null); }} onAppointment={() => { onAppointment(detail.id); setDetailId(null); }} />}
  </>;
}

function GeoMapView({ entries, userCoords, onSelect, selectedId }: { entries: ReturnType<typeof Array.prototype.map>; userCoords: { lat: number; lng: number } | null; onSelect: (id: string) => void; selectedId: string | null }) {
  const LAT_MIN = -12.19, LAT_MAX = -11.98, LNG_MIN = -77.13, LNG_MAX = -76.90;
  function project(lat: number, lng: number) {
    return { x: ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * 100, y: ((lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * 100 };
  }
  return <div className="family-geo-map" role="region" aria-label="Mapa de distritos de Lima con marcadores de profesionales — datos sintéticos de demostración">
    <p className="family-geo-map-note">Mapa ilustrativo · coordenadas sintéticas · no representa calles reales</p>
    {/* District labels */}
    {[{ label: "Miraflores", lat: -12.12, lng: -77.03 }, { label: "San Borja", lat: -12.10, lng: -77.00 }, { label: "San Isidro", lat: -12.10, lng: -77.04 }, { label: "Surco", lat: -12.15, lng: -76.98 }, { label: "Lince", lat: -12.08, lng: -77.04 }].map(d => {
      const p = project(d.lat, d.lng);
      return <span key={d.label} className="family-geo-district-label" style={{ left: `${p.x}%`, top: `${100 - p.y}%` }}>{d.label}</span>;
    })}
    {/* User pin */}
    {userCoords && (() => { const p = project(userCoords.lat, userCoords.lng); return <span className="family-geo-user-pin" style={{ left: `${p.x}%`, top: `${100 - p.y}%` }} title="Tu ubicación">📍</span>; })()}
    {/* Professional pins */}
    {(entries as Array<DirectoryEntry & { distanceKm: number | null }>).map(d => {
      const p = project(d.coords.lat, d.coords.lng);
      return <button key={d.id} type="button" className={`family-geo-pin ${!d.available ? "unavailable" : ""} ${selectedId === d.id ? "selected" : ""}`} style={{ left: `${p.x}%`, top: `${100 - p.y}%` }} title={d.name} aria-pressed={selectedId === d.id} onClick={() => onSelect(d.id)}>
        <span aria-hidden="true">+</span>
        <span className="family-geo-pin-label">{d.name.split(" ").slice(-1)[0]}</span>
      </button>;
    })}
  </div>;
}

function GeoDirectoryCard({ entry, distanceKm, onDetail, onRequest, onAppointment }: { entry: DirectoryEntry; distanceKm: number | null; onDetail: () => void; onRequest: () => void; onAppointment: () => void }) {
  const [requested, setRequested] = useState(false);
  return <Card className={`family-stack ${!entry.available ? "family-muted-card" : ""}`}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
      <Avatar name={entry.name} size="lg" />
      <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
        <Badge tone={entry.available ? "success" : "info"}>{entry.available ? "Disponible" : "Sin horario"}</Badge>
        {entry.copVerified && <Badge tone="info">COP · dato demo</Badge>}
      </div>
    </div>
    <div>
      <h2 style={{ margin: "4px 0 2px" }}>{entry.name}</h2>
      <p style={{ margin: 0, fontSize: ".85rem" }}>{entry.specialty}</p>
      <p style={{ margin: "2px 0 0", fontSize: ".78rem", color: "var(--kids-text-secondary)" }}>{entry.institution} · {entry.district}{distanceKm !== null ? ` · ${distanceKm.toFixed(1)} km` : ""}</p>
    </div>
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      {entry.modalities.map(m => <Badge key={m}>{m === "presencial" ? "Presencial" : "Teleconsulta"}</Badge>)}
    </div>
    {requested
      ? <Badge tone="success">Solicitud enviada (demo)</Badge>
      : <div className="family-actions">
          <Button variant="ghost" onClick={onDetail}>Ver ficha →</Button>
          <Button disabled={!entry.available} onClick={() => { setRequested(true); onRequest(); }}>Solicitar acceso</Button>
          {entry.available && <Button variant="secondary" onClick={onAppointment}>Cita</Button>}
        </div>
    }
  </Card>;
}

function GeoDetailPanel({ entry, onClose, onRequest, onAppointment }: { entry: DirectoryEntry; onClose: () => void; onRequest: () => void; onAppointment: () => void }) {
  const [requested, setRequested] = useState(false);
  return <div className="family-geo-detail-overlay" role="dialog" aria-modal="true" aria-label={`Ficha de ${entry.name}`}>
    <div className="family-geo-detail-panel">
      <button className="family-geo-detail-close" onClick={onClose} aria-label="Cerrar">✕</button>
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
        <Avatar name={entry.name} size="lg" />
        <div>
          <h2 style={{ margin: "0 0 4px" }}>{entry.name}</h2>
          <p style={{ margin: 0 }}>{entry.specialty}</p>
          <p style={{ margin: "4px 0 0", fontSize: ".82rem", color: "var(--kids-text-secondary)" }}>{entry.institution}</p>
        </div>
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
        <Badge tone={entry.available ? "success" : "info"}>{entry.available ? "Disponible" : "Sin horario"}</Badge>
        {entry.copVerified && <Badge tone="info">COP · dato demo</Badge>}
        {entry.modalities.map(m => <Badge key={m}>{m}</Badge>)}
      </div>
      <div style={{ marginTop: 10 }}>
        <p style={{ margin: "0 0 4px", fontSize: ".85rem" }}><strong>Distrito:</strong> {entry.district}</p>
        <p style={{ margin: 0, fontSize: ".82rem", color: "var(--kids-text-secondary)" }}>Las coordenadas son sintéticas para esta demostración. No representa un consultorio real.</p>
      </div>
      <Alert title="Acciones independientes">La solicitud de acceso clínico, la cita y la autorización al perfil son pasos separados. Ninguna acción aquí genera acceso real.</Alert>
      {requested
        ? <Badge tone="success">Solicitud de acceso enviada (demo)</Badge>
        : <div className="family-actions" style={{ marginTop: 8 }}>
            <Button disabled={!entry.available} onClick={() => { setRequested(true); onRequest(); }}>Solicitar acceso al perfil</Button>
            {entry.available && <Button variant="secondary" onClick={onAppointment}>Solicitar cita</Button>}
          </div>
      }
    </div>
  </div>;
}

/* ── Appointments ── */
function AppointmentsScreen({ snapshot, selected, setSnapshot, go, preferredProfessionalId, clearPreferred }: { snapshot: FamilySnapshot; selected: FamilyProfileView; setSnapshot: React.Dispatch<React.SetStateAction<FamilySnapshot>>; go: (v: FamilyView) => void; preferredProfessionalId: string | null; clearPreferred: () => void }) {
  const [creating, setCreating] = useState(Boolean(preferredProfessionalId));
  const apts = snapshot.appointments.filter(a => a.profileId === selected.id);
  if (creating) return <AppointmentForm profiles={snapshot.profiles} directory={snapshot.directory} selectedProfileId={selected.id} preferredProfessionalId={preferredProfessionalId} onSave={apt => { setSnapshot(old => ({ ...old, appointments: [apt, ...old.appointments] })); setCreating(false); clearPreferred(); }} onCancel={() => { setCreating(false); clearPreferred(); }} />;
  return <>
    <SectionHead eyebrow="CITAS" title={`Citas de ${selected.alias}`} description="Solicitudes de consulta presencial y teleconsulta." action={<Button onClick={() => setCreating(true)}>Solicitar cita ＋</Button>} />
    <Alert title="Gestión de citas — demostración">Las citas se gestionan en memoria. No se envían solicitudes reales al profesional.</Alert>
    {apts.length === 0
      ? <EmptyState title="Sin citas registradas" description="Solicita una consulta con un odontólogo del directorio." action={<Button onClick={() => go("directorio")}>Ir al directorio →</Button>} />
      : <div className="family-list">{apts.map(a => <AppointmentCard key={a.id} apt={a} onCancel={id => setSnapshot(old => ({ ...old, appointments: old.appointments.map(x => x.id === id ? { ...x, status: "cancelled" as const } : x) }))} />)}</div>
    }
  </>;
}

function AppointmentCard({ apt, onCancel }: { apt: FamilyAppointment; onCancel: (id: string) => void }) {
  const toneMap = { pending: "warning", confirmed: "success", cancelled: "info" } as const;
  const labelMap = { pending: "Pendiente", confirmed: "Confirmada", cancelled: "Cancelada" };
  return <Card className="family-history-card">
    <div className="family-history-icon" aria-hidden="true">{apt.modality === "teleconsulta" ? "◫" : "⊹"}</div>
    <div style={{ flex: 1, minWidth: 200 }}><span className="family-eyebrow">{formatDate(apt.requestedDate)}{apt.requestedTime ? ` · ${apt.requestedTime}` : ""}</span><h2 style={{ margin: "3px 0" }}>{apt.professionalName}</h2><p style={{ margin: 0 }}>{appointmentTypeLabel[apt.type]} · {apt.modality}</p></div>
    <Badge tone={toneMap[apt.status]}>{labelMap[apt.status]}</Badge>
    {apt.status !== "cancelled" && <Button variant="secondary" onClick={() => onCancel(apt.id)}>Cancelar</Button>}
    {apt.modality === "teleconsulta" && apt.status === "confirmed" && <Button variant="secondary" disabled title="Disponible cuando se integre teleconsulta">Unirse (próximamente)</Button>}
  </Card>;
}

function AppointmentForm({ profiles, directory, selectedProfileId, preferredProfessionalId, onSave, onCancel }: { profiles: FamilyProfileView[]; directory: DirectoryEntry[]; selectedProfileId: string; preferredProfessionalId: string | null; onSave: (a: FamilyAppointment) => void; onCancel: () => void }) {
  const [profileId, setProfileId] = useState(selectedProfileId);
  const [profId, setProfId] = useState(preferredProfessionalId ?? directory.find(d => d.available)?.id ?? "");
  const [type, setType] = useState<"first_visit" | "teleconsult" | "emergency">("first_visit");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const prof = directory.find(d => d.id === profId);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!date || !profId) return;
    onSave({ id: `apt-f-${Date.now()}`, profileId, profileAlias: profiles.find(p => p.id === profileId)?.alias ?? "Perfil", professionalId: profId, professionalName: prof?.name ?? "", type, requestedDate: date, requestedTime: time || undefined, status: "pending", modality: type === "teleconsult" ? "teleconsulta" : "presencial" });
  }
  return <section className="family-profile-form family-stack">
    <span className="family-eyebrow">NUEVA SOLICITUD DE CITA</span>
    <h1>Solicitar cita · demostración</h1>
    <Alert title="Demo">Esta solicitud se guarda en memoria. No se envía al profesional.</Alert>
    <form onSubmit={submit} className="family-stack">
      <Select label="Perfil" value={profileId} onChange={e => setProfileId(e.target.value)} required>{profiles.map(p => <option key={p.id} value={p.id}>{p.alias} · {p.ageGroup}</option>)}</Select>
      <Select label="Profesional" value={profId} onChange={e => setProfId(e.target.value)} required>{directory.filter(d => d.available).map(d => <option key={d.id} value={d.id}>{d.name} · {d.specialty}</option>)}</Select>
      <Select label="Tipo de consulta" value={type} onChange={e => setType(e.target.value as typeof type)} required><option value="first_visit">Primera visita (presencial)</option><option value="teleconsult">Teleconsulta</option><option value="emergency">Urgencia</option></Select>
      <Input label="Fecha solicitada" type="date" value={date} onChange={e => setDate(e.target.value)} required min={new Date().toISOString().slice(0, 10)} />
      <Input label="Hora preferida (opcional)" type="time" value={time} onChange={e => setTime(e.target.value)} />
      <div className="family-actions"><Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button><Button type="submit">Solicitar cita →</Button></div>
    </form>
  </section>;
}

/* ── Plan Comparison ── */
const COMPARE_ROWS = [
  { label: "Perfiles infantiles", family_free: "Hasta 2", family_pro: "Hasta 5", prof_free: "—", prof_pro: "—" },
  { label: "Captura fotográfica guiada", family_free: "✓", family_pro: "✓", prof_free: "—", prof_pro: "—" },
  { label: "Historial de evaluaciones", family_free: "✓", family_pro: "✓", prof_free: "—", prof_pro: "—" },
  { label: "Odontograma 2D", family_free: "Ilustrativo", family_pro: "Interactivo", prof_free: "✓", prof_pro: "✓" },
  { label: "Control de acceso profesional", family_free: "✓", family_pro: "✓", prof_free: "—", prof_pro: "—" },
  { label: "Expediente clínico completo", family_free: "—", family_pro: "—", prof_free: "Básico", prof_pro: "✓" },
  { label: "Análisis ML automático", family_free: "—", family_pro: "⏳", prof_free: "—", prof_pro: "⏳" },
  { label: "Teleconsultas integradas", family_free: "—", family_pro: "⏳", prof_free: "—", prof_pro: "⏳" },
  { label: "Asistente Denti (IA)", family_free: "—", family_pro: "⏳", prof_free: "—", prof_pro: "⏳" },
  { label: "Exportación de historial", family_free: "—", family_pro: "⏳", prof_free: "—", prof_pro: "⏳" },
  { label: "Pacientes/familias", family_free: "1 familia", family_pro: "1 familia", prof_free: "5 pac.", prof_pro: "Ilimitados" },
];

function PlanComparisonTable() {
  return (
    <div className="plan-compare-wrap">
      <Alert tone="warning" title="Preview académico — Tabla orientativa">
        Los precios, límites y funcionalidades definitivos se comunicarán al lanzamiento. Esta tabla no constituye oferta comercial.
      </Alert>
      <div className="plan-compare-scroll">
        <table className="plan-compare-table" aria-label="Comparación de planes DentaIA Kids">
          <thead>
            <tr>
              <th scope="col">Funcionalidad</th>
              <th scope="col" className="plan-col-family">Familia Free</th>
              <th scope="col" className="plan-col-family-pro">Familia Pro</th>
              <th scope="col" className="plan-col-prof">Prof. Free</th>
              <th scope="col" className="plan-col-prof-pro">Prof. Pro</th>
            </tr>
          </thead>
          <tbody>
            {COMPARE_ROWS.map(row => (
              <tr key={row.label}>
                <td>{row.label}</td>
                <td className={row.family_free === "—" ? "plan-cell-no" : "plan-cell-yes"}>{row.family_free}</td>
                <td className={row.family_pro === "—" ? "plan-cell-no" : "plan-cell-yes"}>{row.family_pro}</td>
                <td className={row.prof_free === "—" ? "plan-cell-no" : "plan-cell-yes"}>{row.prof_free}</td>
                <td className={row.prof_pro === "—" ? "plan-cell-no" : "plan-cell-yes"}>{row.prof_pro}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ fontSize: ".76rem", color: "var(--kids-text-secondary)", margin: "8px 0 0" }}>
        ✓ disponible · ⏳ pendiente de integración · — no aplica a este rol
      </p>
    </div>
  );
}

/* ── Plan ── */
function PlanScreen({ snapshot }: { snapshot: FamilySnapshot }) {
  const [view, setView] = useState<KidsPlan>(snapshot.subscription.plan);
  const [showComparison, setShowComparison] = useState(false);
  const ICON: Record<string, string> = { active: "✓", pending: "⏳", unavailable: "—" };

  if (showComparison) {
    return (
      <div className="family-stack" style={{ marginTop: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span className="family-eyebrow">COMPARACIÓN DE PLANES</span>
          <Button variant="ghost" onClick={() => setShowComparison(false)}>← Volver a mi plan</Button>
        </div>
        <PlanComparisonTable />
      </div>
    );
  }

  if (view === "pro") {
    return <div className="family-stack" style={{ marginTop: 12 }}>
      <Alert tone="warning" title="Preview académico — Sin cobros activos">Los precios y condiciones definitivos se comunicarán al lanzamiento. No se realizan cobros.</Alert>
      <div className="family-plan-pro-card">
        <div className="family-plan-pro-header">
          <div>
            <span style={{ display: "block", fontSize: ".7rem", letterSpacing: ".12em", color: "rgba(255,255,255,.7)", fontWeight: 800, textTransform: "uppercase", marginBottom: 4 }}>PLAN ACTIVO · PREVIEW ACADÉMICO</span>
            <h2 style={{ color: "#fff", margin: "0 0 4px", fontSize: "1.5rem" }}>DentaIA Kids Pro</h2>
            <p style={{ color: "rgba(255,255,255,.75)", margin: 0, fontSize: ".85rem" }}>Cobertura para toda la familia · los menores heredan el plan del tutor</p>
          </div>
          <span className="family-plan-badge" aria-label="Plan Pro">PRO</span>
        </div>
        <div className="family-plan-body">
          <ul className="family-plan-feature-list">
            {PRO_FAMILY_FEATURES.map(f => <li key={f.label} className={`family-plan-feature ${f.status}`}><span className="family-plan-feature-icon">{ICON[f.status]}</span><span>{f.label}{f.status === "pending" && <small> · Pendiente de integración</small>}</span></li>)}
          </ul>
          <Alert title="Cobertura de menores">Los perfiles infantiles no contratan planes. La cobertura Pro se aplica a toda la familia bajo el tutor registrado.</Alert>
        </div>
      </div>
      <Card className="family-muted-card"><span style={{ display: "block", fontSize: ".7rem", letterSpacing: ".12em", color: "var(--kids-text-secondary)", fontWeight: 800, textTransform: "uppercase", marginBottom: 8 }}>HERRAMIENTAS DE DESARROLLO</span><div className="family-actions"><Button onClick={() => setView("free")}>Ver experiencia Free →</Button><Button variant="ghost" onClick={() => setShowComparison(true)}>Comparar todos los planes →</Button></div></Card>
    </div>;
  }
  return <div className="family-stack" style={{ marginTop: 12 }}>
    <Alert tone="warning" title="Vista de desarrollo — Simulando Plan Free">En el perfil de demo el plan activo es Pro. Usa el selector al final para volver.</Alert>
    <Card><div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}><div><span className="family-eyebrow">PLAN ACTIVO</span><h2 style={{ margin: "4px 0" }}>DentaIA Kids Free</h2><p style={{ margin: 0 }}>Acceso básico para familias.</p></div><Badge tone="success">Free · Activo</Badge></div>
      <ul className="family-plan-feature-list" style={{ marginTop: 14 }}>{FREE_FAMILY_FEATURES.map(f => <li key={f.label} className={`family-plan-feature ${f.status}`}><span className="family-plan-feature-icon">{ICON[f.status]}</span>{f.label}</li>)}</ul>
      <div style={{ marginTop: 12 }}><Button variant="secondary" disabled>Actualizar a Pro (próximamente)</Button></div>
    </Card>
    <Card className="family-muted-card"><div className="family-actions"><Button onClick={() => setView("pro")}>Ver experiencia Pro →</Button><Button variant="ghost" onClick={() => setShowComparison(true)}>Comparar todos los planes →</Button></div></Card>
  </div>;
}

/* ── Documents ── */
function DocumentsScreen() {
  const [accepted, setAccepted] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  return <>
    <SectionHead eyebrow="DOCUMENTOS" title="Documentos legales y consentimientos" description="Revisa y gestiona los documentos de tu cuenta familiar." />
    <Alert title="Documentos en preparación — Borradores">Estos documentos están pendientes de revisión legal. No constituyen acuerdos vigentes. Ninguna aceptación aquí tiene validez contractual.</Alert>
    <div className="family-list" style={{ marginTop: 16 }}>
      {FAMILY_DOCS.map(d => <div key={d.id}>
        <Card className="family-history-card">
          <div className="family-history-icon" aria-hidden="true">▤</div>
          <div style={{ flex: 1, minWidth: 160 }}><strong>{d.label}</strong><p style={{ margin: "2px 0 0", fontSize: ".8rem" }}>{d.category} · {d.version} · {formatDate(d.date)}</p></div>
          <Badge tone={accepted[d.id] ? "success" : "warning"}>{accepted[d.id] ? "Aceptado" : "Pendiente"}</Badge>
          <Button variant="ghost" onClick={() => setExpanded(e => e === d.id ? null : d.id)}>{expanded === d.id ? "Cerrar" : "Ver"}</Button>
        </Card>
        {expanded === d.id && <div style={{ padding: "12px 16px 14px", background: "#f8fafb", borderRadius: "0 0 10px 10px", border: "1px solid var(--kids-border-default)", borderTop: "none" }}>
          <p style={{ fontSize: ".82rem", margin: "0 0 10px", lineHeight: 1.6 }}><strong>Borrador · {d.category}.</strong> Este documento está en elaboración. El texto definitivo sustituirá este borrador antes del lanzamiento del servicio. No tiene validez legal en su estado actual.</p>
          {accepted[d.id]
            ? <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Badge tone="success">Aceptado en esta sesión</Badge><Button variant="ghost" onClick={() => setAccepted(a => ({ ...a, [d.id]: false }))}>Revocar aceptación</Button></div>
            : <Button variant="secondary" onClick={() => setAccepted(a => ({ ...a, [d.id]: true }))}>Marcar como leído (demo)</Button>
          }
          <p style={{ fontSize: ".73rem", color: "var(--kids-text-secondary)", margin: "8px 0 0" }}>La aceptación aquí es solo visual y no persiste entre sesiones.</p>
        </div>}
      </div>)}
    </div>
  </>;
}
