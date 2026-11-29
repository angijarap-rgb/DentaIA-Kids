"use client";

import Link from "next/link";
import { Icono } from "@/components/Identidad";
import { createClient, type Session, type SupabaseClient, type User } from "@supabase/supabase-js";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Alert, Button, Card, Input } from "@/design-system/components";
import type { Database } from "@/lib/supabase/database.types";
import FamilyWorkspace from "./FamilyWorkspace";
import ProfessionalWorkspace from "../professional/ProfessionalWorkspace";
import { canUseFamilyPortal, canUseProfessionalPortal } from "./model";
import styles from "./family.module.css";

let browserClient: SupabaseClient<Database> | undefined;

export default function FamilyPortal({ url, publishableKey, professional = false, registerInitially = false }: {
  url: string; publishableKey: string; professional?: boolean; registerInitially?: boolean;
}) {
  const [client, setClient] = useState<SupabaseClient<Database>>();
  const [user, setUser] = useState<User | null>();
  const [authError, setAuthError] = useState("");
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState(false);
  const [registering, setRegistering] = useState(registerInitially);
  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");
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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client || submitting.current) return;
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    submitting.current = true;
    setBusy(true);
    setNotice("");
    setFormError("");

    try {
      if (registering) {
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: new URL("/familia", window.location.origin).href },
        });
        if (error) throw error;
        if (!data.session) setNotice("Revisa tu correo para confirmar la cuenta. Abre el enlace en este mismo navegador.");
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch {
      setFormError(registering
        ? "No pudimos completar el registro. Revisa los datos o inténtalo más tarde."
        : "No pudimos iniciar sesión. Verifica el correo, la contraseña y la confirmación de tu cuenta.");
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

  if (user) return <>
    <div className={styles.actions}><Button variant="secondary" onClick={signOut} loading={busy}>Cerrar sesión</Button></div>
    {formError && <Alert tone="error" title="Sesión">{formError}</Alert>}
    {professional && canUseProfessionalPortal(user) && <ProfessionalWorkspace key={user.id} client={client} userId={user.id} />}
    {!professional && canUseFamilyPortal(user) && <FamilyWorkspace key={user.id} client={client} />}
    {!(professional ? canUseProfessionalPortal(user) : canUseFamilyPortal(user)) && (
      <Alert tone="warning" title="Acceso restringido">El portal requiere el rol correspondiente y una cuenta con correo confirmado.</Alert>
    )}
  </>;

  return <div className={styles.authLayout}>
    <Card className={styles.stack}>
      <h2>{registering ? "Crea tu cuenta familiar" : "Inicia sesión"}</h2>
      <p>{professional ? "Ingresa con la cuenta profesional habilitada por el equipo." : "Este espacio está dirigido a la persona adulta responsable de los perfiles."}</p>
      {notice && <Alert title="Confirma tu correo">{notice}</Alert>}
      {formError && <Alert tone="error" title="Acceso">{formError}</Alert>}
      <form className={styles.stack} onSubmit={submit}>
        <Input label="Correo electrónico" name="email" type="email" autoComplete="email" required />
        <Input label="Contraseña" name="password" type="password" required
          minLength={registering ? 8 : undefined} autoComplete={registering ? "new-password" : "current-password"} />
        <div className={styles.actions}>
          <Button type="submit" loading={busy}>{registering ? "Crear cuenta" : "Ingresar"}</Button>
          {!professional && <Button type="button" variant="ghost" disabled={busy} onClick={() => {
            setRegistering(value => !value);
            setNotice("");
            setFormError("");
          }}>{registering ? "Volver a iniciar sesión" : "Registrarme"}</Button>}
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
