"use client";

import Link from "next/link";
import { Icono } from "@/components/Identidad";
import { createClient, type Session, type SupabaseClient, type User } from "@supabase/supabase-js";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Alert, Button, Card, Input } from "@/design-system/components";
import type { Database } from "@/lib/supabase/database.types";
import FamilyPortalConnected from "./FamilyPortalConnected";
import ProfessionalPortalConnected from "../professional/ProfessionalPortalConnected";
import { canUseFamilyPortal, canUseProfessionalPortal } from "./model";
import styles from "./family.module.css";

let browserClient: SupabaseClient<Database> | undefined;

type ProfStatus = "approved" | "pending" | "rejected" | "none";

// Estado derivado de app_metadata (proviene de auth.users.raw_app_meta_data via getUser()).
// Solo se usa para detectar 'approved' y 'rejected' (establecidos por kids_admin_review_professional).
// 'pending' se confirma también consultando kids_professional_registration_status() en DB.
function getProfStatusFromMeta(user: User): ProfStatus {
  const role = (user.app_metadata as Record<string, string>)?.kids_role;
  if (role === "professional") return "approved";
  if (role === "professional_rejected") return "rejected";
  return "none";
}

function RegistrationSteps({ step, labels }: { step: 1 | 2 | 3; labels: [string, string, string] }) {
  return (
    <ol className={styles.steps} aria-label="Pasos del registro">
      {labels.map((label, i) => {
        const n = (i + 1) as 1 | 2 | 3;
        const done = n < step;
        const active = n === step;
        return (
          <li key={n} className={[styles.stepItem, done ? styles.stepDone : "", active ? styles.stepActive : ""].filter(Boolean).join(" ")}>
            <span className={styles.stepBadge} aria-hidden>{done ? "✓" : n}</span>
            <span>{label}</span>
            {n < 3 && <span className={styles.stepArrow} aria-hidden>›</span>}
          </li>
        );
      })}
    </ol>
  );
}

export default function FamilyPortal({ url, publishableKey, professional = false, registerInitially = false }: {
  url: string; publishableKey: string; professional?: boolean; registerInitially?: boolean;
}) {
  const [client, setClient] = useState<SupabaseClient<Database>>();
  const [user, setUser] = useState<User | null>();
  const [authError, setAuthError] = useState("");
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"login" | "register" | "recover">(registerInitially ? "register" : "login");
  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");
  const [guardian, setGuardian] = useState(false);
  const [terms, setTerms] = useState(false);
  const [copAccept, setCopAccept] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  // Estado de registro profesional consultado desde PostgreSQL (no de user_metadata).
  const [dbProfStatus, setDbProfStatus] = useState<ProfStatus | null>(null);
  const [profLoadError, setProfLoadError] = useState(false);
  const [profRevision, setProfRevision] = useState(0);
  const submitting = useRef(false);

  useEffect(() => {
    const sdk = browserClient ??= createClient<Database>(url, publishableKey, {
      auth: {
        flowType: "pkce",
        storageKey: `dentaia-kids-family-${new URL(url).host}`,
      },
    });
    setClient(sdk);
    let active = true;
    let revision = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let verifiedId: string | undefined;

    function syncUser(session: Session | null) {
      const request = ++revision;
      clearTimeout(timer);
      setAuthError("");
      if (!session) {
        verifiedId = undefined;
        setUser(null);
        return;
      }
      if (session.user.id !== verifiedId) setUser(undefined);
      // Ejecutar fuera del callback del SDK para evitar bloquear el cliente Auth.
      timer = setTimeout(async () => {
        try {
          const { data, error } = await sdk.auth.getUser(session.access_token);
          if (error) throw error;
          if (!active || request !== revision) return;
          verifiedId = data.user?.id;
          setUser(data.user);
        } catch {
          if (!active || request !== revision) return;
          verifiedId = undefined;
          setUser(null);
          setAuthError("No pudimos comprobar tu sesión.");
        }
      }, 0);
    }

    const { data: { subscription } } = sdk.auth.onAuthStateChange((_event, session) => syncUser(session));
    return () => {
      active = false;
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [url, publishableKey, retry]);

  useEffect(() => {
    if (!user || !client || !professional) return;
    let active = true;
    const metaStatus = getProfStatusFromMeta(user);
    setDbProfStatus(null);
    setProfLoadError(false);
    if (metaStatus === "approved") { setDbProfStatus("approved"); return; }
    void client.rpc("kids_professional_registration_status").then(({ data, error }) => {
      if (!active) return;
      if (error) { setProfLoadError(true); return; }
      setDbProfStatus(data?.[0]?.status ?? "none");
    });
    return () => { active = false; };
  }, [user, client, professional, profRevision]);

  async function submitProfessional(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client || submitting.current) return;
    const form = new FormData(event.currentTarget);
    submitting.current = true;
    setBusy(true);
    setFormError("");
    try {
      const { error } = await client.rpc("kids_register_professional", {
        p_display_name: String(form.get("displayName") ?? "").trim(),
        p_specialty: String(form.get("specialty") ?? "").trim(),
        p_cop_number: String(form.get("copNumber") ?? "").trim(),
        p_institution: String(form.get("institution") ?? "").trim() || null,
        p_cop_accuracy_consent: form.get("copConsent") === "on",
      });
      if (error) throw error;
      setProfRevision(v => v + 1);
    } catch { setFormError("No pudimos enviar la solicitud. Revisa tus datos o inténtalo nuevamente."); }
    finally { submitting.current = false; setBusy(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client || submitting.current) return;
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const displayName = String(form.get("displayName") || "").trim();
    const copNumber = String(form.get("copNumber") || "").trim();
    const specialty = String(form.get("specialty") || "").trim();
    const institution = String(form.get("institution") || "").trim();
    submitting.current = true;
    setBusy(true);
    setNotice("");
    setFormError("");

    try {
      if (mode === "recover") {
        const { error } = await client.auth.resetPasswordForEmail(email, {
          redirectTo: new URL(professional ? "/profesional/kids" : "/familia", window.location.origin).href,
        });
        if (error) throw error;
        setNotice("Si esta dirección tiene cuenta, recibirás un correo con el enlace de recuperación. Ábrelo desde este mismo navegador.");
      } else if (mode === "register") {
        const consentDate = new Date().toISOString();
        const metadata = professional
          ? {
              display_name: displayName || undefined,
              cop_number: copNumber || undefined,
              specialty: specialty || undefined,
              institution: institution || undefined,
              kids_role_requested: "professional",
              cop_registration_pending: true,
              registration_date: consentDate,
            }
          : {
              display_name: displayName || undefined,
              guardian_consent: true,
              terms_consent: true,
              consent_date: consentDate,
            };
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: new URL(professional ? "/profesional/kids" : "/familia", window.location.origin).href,
            data: metadata,
          },
        });
        if (error) throw error;
        if (!data.session) {
          setPendingEmail(email);
          setPendingConfirm(true);
        }
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch {
      setFormError(
        mode === "register"
          ? "No pudimos completar el registro. Revisa los datos o inténtalo más tarde."
          : mode === "recover"
          ? "No pudimos enviar el correo de recuperación. Inténtalo más tarde."
          : "No pudimos iniciar sesión. Verifica el correo, la contraseña y la confirmación de tu cuenta."
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  async function signOut() {
    if (!client || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setFormError("");
    try {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) throw error;
      setNotice("");
      setPendingConfirm(false);
    } catch {
      setFormError("No pudimos cerrar la sesión. Vuelve a intentarlo.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  if (authError) return <Card className={styles.stack}>
    <Alert tone="error" title="Sesión no disponible">{authError}</Alert>
    <Button onClick={() => setRetry(value => value + 1)}>Volver a comprobar</Button>
  </Card>;

  if (!client || user === undefined) return <p role="status">Comprobando tu sesión…</p>;

  if (user) {
    if (professional && canUseProfessionalPortal(user)) {
      return <ProfessionalPortalConnected key={user.id} client={client} user={user} onSignOut={signOut} />;
    }
    if (!professional && canUseFamilyPortal(user)) {
      return <FamilyPortalConnected key={user.id} client={client} user={user} onSignOut={signOut} />;
    }
    if (professional) {
      // Mientras se consulta la DB, mostrar el estado de app_metadata como carga inicial.
      if (profLoadError) return <Card className={styles.stack}><Alert tone="error" title="Solicitud no disponible">No pudimos consultar el estado.</Alert><Button onClick={() => setProfRevision(v => v + 1)}>Reintentar</Button><Button variant="ghost" onClick={signOut}>Cerrar sesión</Button></Card>;
      if (dbProfStatus === null) return <p role="status">Consultando solicitud…</p>;
      const profStatus = dbProfStatus;
      if (profStatus === "none" && user.user_metadata?.kids_role_requested === "professional") return <Card className={styles.stack}>
        <h2>Confirma tu solicitud profesional</h2>
        {formError && <Alert tone="error" title="Registro">{formError}</Alert>}
        <form className={styles.stack} onSubmit={submitProfessional}>
          <Input label="Nombre completo" name="displayName" defaultValue={user.user_metadata?.display_name} required minLength={2} maxLength={120} />
          <Input label="Especialidad" name="specialty" defaultValue={user.user_metadata?.specialty} required minLength={2} maxLength={80} />
          <Input label="Número COP" name="copNumber" defaultValue={user.user_metadata?.cop_number} required pattern="[0-9]{4,6}" />
          <Input label="Institución (opcional)" name="institution" defaultValue={user.user_metadata?.institution} maxLength={120} />
          <label className={styles.checkLabel}><input type="checkbox" name="copConsent" required /> Confirmo que el COP corresponde a mi registro vigente (versión 1.0).</label>
          <Button type="submit" loading={busy}>Enviar solicitud</Button>
        </form><Button variant="ghost" onClick={signOut}>Cerrar sesión</Button>
      </Card>;
      if (profStatus === "pending") {
        return <Card className={styles.stack}>
          <RegistrationSteps step={2} labels={["Solicitud enviada", "Verificación COP", "Acceso activo"]} />
          <Alert title="Verificación COP en curso">
            Hemos recibido tu solicitud. El equipo DentaIA Kids verificará tu número COP manualmente. Este proceso puede tardar hasta 48 horas hábiles.
          </Alert>
          <p>Cuando tu número COP sea verificado recibirás acceso al portal profesional. No es necesario que hagas nada más.</p>
          <Button variant="ghost" onClick={signOut} loading={busy}>Cerrar sesión</Button>
        </Card>;
      }
      if (profStatus === "rejected") {
        return <Card className={styles.stack}>
          <Alert tone="error" title="Verificación no aprobada">
            No pudimos completar la verificación de tu número COP. Por favor revisa los datos ingresados o contacta al equipo de soporte de DentaIA Kids.
          </Alert>
          <Button variant="ghost" onClick={signOut} loading={busy}>Cerrar sesión</Button>
        </Card>;
      }
    }
    return <Card className={styles.stack}>
      <Alert tone="warning" title="Acceso restringido">El portal requiere el rol correspondiente y una cuenta con correo confirmado.</Alert>
      <Button variant="secondary" onClick={signOut} loading={busy}>Cerrar sesión</Button>
    </Card>;
  }

  // Paso 2: confirmación de correo pendiente (después de registro exitoso)
  if (pendingConfirm) {
    const stepLabels: [string, string, string] = professional
      ? ["Datos enviados", "Confirma tu correo", "Verificación COP"]
      : ["Cuenta creada", "Confirma tu correo", "Agrega un perfil"];
    return <div className={styles.authLayout}>
      <Card className={styles.stack}>
        <RegistrationSteps step={2} labels={stepLabels} />
        <h2>Confirma tu correo</h2>
        <p>Te enviamos un enlace de confirmación a <strong>{pendingEmail}</strong>. Ábrelo desde este mismo navegador para activar tu cuenta.</p>
        {professional
          ? <Alert title="Siguiente paso">Después de confirmar tu correo, inicia sesión y envía tu solicitud para que el equipo Kids verifique tu número COP. Te avisaremos cuando el acceso profesional esté activo.</Alert>
          : <Alert title="Siguiente paso">Una vez confirmada la cuenta, inicia sesión y agrega al menos un perfil de menor para comenzar a usar el portal.</Alert>}
        <div className={styles.actions}>
          <Button type="button" variant="ghost" onClick={() => {
            setPendingConfirm(false);
            setMode("login");
            setNotice("");
            setFormError("");
          }}>Ir a iniciar sesión</Button>
        </div>
      </Card>
      <aside className={styles.authContext}>
        <Icono nombre={professional ? "clinica" : "diente"} size={39} />
        <h2>{professional ? "Acceso profesional verificado manualmente" : "Una cuenta para toda la familia"}</h2>
        <p>{professional ? "El acceso se habilita tras la verificación manual del número COP por el equipo DentaIA Kids." : "Gestiona los perfiles de tus hijos y elige con qué profesionales compartir sus evaluaciones."}</p>
      </aside>
    </div>;
  }

  const registerDisabled = mode === "register" && (professional ? !copAccept : (!guardian || !terms));

  return <div className={styles.authLayout}>
    <Card className={styles.stack}>
      {mode === "register" && (
        <RegistrationSteps step={1} labels={
          professional
            ? ["Datos profesionales", "Confirma tu correo", "Verificación COP"]
            : ["Crea tu cuenta", "Confirma tu correo", "Agrega un perfil"]
        } />
      )}
      <h2>
        {mode === "register" ? (professional ? "Solicitar acceso profesional" : "Crea tu cuenta familiar") :
         mode === "recover" ? "Recuperar contraseña" : "Inicia sesión"}
      </h2>
      <p>
        {professional
          ? mode === "register"
            ? "El acceso profesional Kids es habilitado manualmente por el equipo DentaIA tras verificar el número COP. No es automático."
            : "Ingresa con la cuenta profesional habilitada por el equipo."
          : mode === "register"
            ? "Este espacio está dirigido a la persona adulta responsable de los perfiles."
            : mode === "recover"
            ? "Te enviaremos un correo con un enlace de acceso si la dirección está registrada."
            : "Este espacio está dirigido a la persona adulta responsable de los perfiles."}
      </p>
      {notice && <Alert title={mode === "recover" ? "Correo enviado" : "Confirma tu correo"}>{notice}</Alert>}
      {formError && <Alert tone="error" title="Acceso">{formError}</Alert>}
      <form className={styles.stack} onSubmit={submit}>
        {mode === "register" && <Input label={professional ? "Nombre completo" : "Nombre completo del tutor"} name="displayName" required minLength={2} placeholder={professional ? "Dra. Carmen Valdivia" : "Nombre y apellido"} autoComplete="name" />}
        {mode === "register" && professional && <>
          <Input label="Especialidad" name="specialty" required placeholder="Odontopediatría" autoComplete="off" />
          <Input label="Número COP" name="copNumber" required pattern="\d{4,6}" placeholder="12345" hint="4–6 dígitos. La verificación es manual y puede tardar hasta 48 h." autoComplete="off" />
          <Input label="Institución (opcional)" name="institution" placeholder="Clínica Dental Miraflores" autoComplete="organization" />
        </>}
        <Input label="Correo electrónico" name="email" type="email" autoComplete="email" required />
        {mode !== "recover" && <Input label="Contraseña" name="password" type="password" required
          minLength={mode === "register" ? 10 : undefined}
          hint={mode === "register" ? "Mínimo 10 caracteres." : undefined}
          autoComplete={mode === "register" ? "new-password" : "current-password"} />}
        {mode === "register" && !professional && <>
          <label className={styles.checkLabel}>
            <input type="checkbox" checked={guardian} onChange={e => setGuardian(e.target.checked)} />
            Soy madre, padre o tutor legal de los menores que registraré.
          </label>
          <label className={styles.checkLabel}>
            <input type="checkbox" checked={terms} onChange={e => setTerms(e.target.checked)} />
            Acepto los términos y la política de privacidad de datos pediátricos.
          </label>
        </>}
        {mode === "register" && professional && <>
          <Alert title="Verificación COP requerida">
            El acceso profesional se activa manualmente. Tras crear la cuenta, el equipo Kids verificará tu número COP y habilitará el rol. No se autoasignan privilegios profesionales.
          </Alert>
          <label className={styles.checkLabel}>
            <input type="checkbox" checked={copAccept} onChange={e => setCopAccept(e.target.checked)} />
            Confirmo que soy profesional habilitado y que el número COP corresponde a mi registro vigente.
          </label>
        </>}
        <div className={styles.actions}>
          <Button type="submit" loading={busy} disabled={registerDisabled}>
            {mode === "register" ? (professional ? "Solicitar acceso" : "Crear cuenta") :
             mode === "recover" ? "Enviar correo" : "Ingresar"}
          </Button>
          {mode !== "recover" && <Button type="button" variant="ghost" disabled={busy} onClick={() => {
            setMode(mode === "register" ? "login" : "register");
            setNotice("");
            setFormError("");
            setGuardian(false);
            setTerms(false);
            setCopAccept(false);
          }}>{mode === "register" ? "Volver a iniciar sesión" : "Registrarme"}</Button>}
          {mode === "login" && !professional && <Button type="button" variant="ghost" disabled={busy} onClick={() => {
            setMode("recover");
            setNotice("");
            setFormError("");
          }}>¿Olvidaste tu contraseña?</Button>}
          {mode === "recover" && <Button type="button" variant="ghost" disabled={busy} onClick={() => {
            setMode("login");
            setNotice("");
            setFormError("");
          }}>Volver a ingresar</Button>}
        </div>
      </form>
      <Link href={professional ? "/familia" : "/profesional/kids"}>{professional ? "Acceso familiar" : "Acceso profesional Kids"}</Link>
    </Card>
    <aside className={styles.authContext}>
      <Icono nombre={professional ? "clinica" : "diente"} size={39} />
      <h2>{professional ? "Tu consulta, con la información ordenada" : "Una cuenta para toda la familia"}</h2>
      <p>{professional ? "Consulta los perfiles que te compartan y revisa sus evaluaciones desde un mismo lugar." : "Administra los perfiles de tus hijos y elige con qué profesionales compartir sus evaluaciones."}</p>
    </aside>
  </div>;
}
