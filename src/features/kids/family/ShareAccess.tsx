"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Alert, Button, Checkbox, Input } from "@/design-system/components";
import type { Database } from "@/lib/supabase/database.types";
import { PermissionsLayout } from "../family-preview/FamilyPreview";
import styles from "./family.module.css";

const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export default function ShareAccess({ client, profileId, alias }: { client: SupabaseClient<Database>; profileId: string; alias: string }) {
  const [codes, setCodes] = useState<string[]>();
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const saving = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const { data, error } = await client.from("kids_professional_access").select("professional_id")
        .eq("profile_id", profileId).order("created_at").abortSignal(controller.signal);
      if (controller.signal.aborted) return;
      if (error) throw error;
      setCodes(data.map(item => item.professional_id));
    }
    void load().catch(() => { if (!controller.signal.aborted) setError("No pudimos consultar los accesos."); });
    return () => controller.abort();
  }, [client, profileId, revision]);

  async function change(code: string, enabled: boolean, form?: HTMLFormElement) {
    if (saving.current) return;
    setError("");
    setMessage("");
    if (!UUID.test(code) || (enabled && !confirmed)) {
      setError("Ingresa un código profesional válido y confirma el permiso.");
      return;
    }
    saving.current = true;
    setBusy(true);
    try {
      const { error } = await client.rpc("kids_set_professional_access", { profile: profileId, professional: code, enabled });
      if (error) throw error;
      form?.reset();
      setConfirmed(false);
      setMessage(enabled ? "Acceso concedido." : "Acceso revocado.");
      setRevision(value => value + 1);
    } catch {
      setError("No pudimos actualizar el acceso. Verifica el código e inténtalo de nuevo.");
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    void change(String(new FormData(form).get("code") || "").trim(), true, form);
  }

  return <section id="permisos">
    <PermissionsLayout alias={alias} form={<>
      <p>El permiso se aplica solo a este perfil y sus evaluaciones.</p>
      <form className={styles.stack} onSubmit={submit}>
        <Input label="Código profesional" name="code" required maxLength={36} autoComplete="off" />
        <Checkbox label="Autorizo al odontólogo a acceder a este perfil y sus evaluaciones." checked={confirmed}
          onChange={event => setConfirmed(event.target.checked)} />
        <div><Button type="submit" loading={busy} disabled={!confirmed}>Compartir perfil</Button></div>
      </form>
      {message && <p role="status">{message}</p>}
      {error && <Alert tone="error" title="Acceso profesional">{error}</Alert>}
    </>} access={<>
      {!codes && !error && <p role="status">Consultando accesos…</p>}
      {codes?.length === 0 && <p>Este perfil todavía no se ha compartido.</p>}
      {codes?.map(code => <div className={styles.actions} key={code}><code className={styles.code}>{code}</code>
        <Button variant="secondary" type="button" disabled={busy} onClick={() => void change(code, false)}>Revocar acceso</Button>
      </div>)}
    </>} />
  </section>;
}
