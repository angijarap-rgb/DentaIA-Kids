"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Alert, Button, Card, Input, Select } from "@/design-system/components";
import type { Database } from "@/lib/supabase/database.types";
import CareRecord from "../professional/CareRecord";
import WorkspaceNav from "./WorkspaceNav";
import ShareAccess from "./ShareAccess";
import CaptureReview from "./CaptureReview";
import { ageGroups, type FamilyProfile } from "./model";
import styles from "./family.module.css";

const fields = "id, alias, age_group";

export default function FamilyWorkspace({ client }: { client: SupabaseClient<Database> }) {
  const [profiles, setProfiles] = useState<FamilyProfile[] | null>(null);
  const [selected, setSelected] = useState("");
  const [recordRevision, setRecordRevision] = useState(0);
  const [retry, setRetry] = useState(0);
  const [readError, setReadError] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    request.current = controller;
    async function load() {
      try {
        const { data, error } = await client.from("kids_family_profiles").select(fields)
          .order("created_at").order("id").abortSignal(controller.signal);
        if (controller.signal.aborted) return;
        if (error) throw error;
        setProfiles(data);
      } catch {
        if (!controller.signal.aborted) setReadError(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [client, retry]);

  async function createProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const controller = request.current;
    if (!controller || saving.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const alias = String(data.get("alias") || "").trim();
    const ageGroup = ageGroups.find(group => group === data.get("ageGroup"));
    setSaved(false);
    if ([...alias].length < 2 || [...alias].length > 40 || !ageGroup) {
      setSaveError("Ingresa un alias de 2 a 40 caracteres y selecciona un rango de edad.");
      return;
    }
    saving.current = true;
    setBusy(true);
    setSaveError("");
    try {
      const { data: profile, error } = await client.from("kids_family_profiles")
        .insert({ alias, age_group: ageGroup }).select(fields).abortSignal(controller.signal).single();
      if (controller.signal.aborted) return;
      if (error) throw error;
      setProfiles(previous => [...(previous ?? []), profile]);
      setSelected(profile.id);
      setSaved(true);
      form.reset();
    } catch {
      if (!controller.signal.aborted) setSaveError("No pudimos guardar el perfil. Vuelve a intentarlo.");
    } finally {
      saving.current = false;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  if (readError) return <Card className={styles.stack}>
    <Alert tone="error" title="Perfiles no disponibles">No pudimos cargar tus perfiles.</Alert>
    <Button onClick={() => { setReadError(false); setRetry(value => value + 1); }}>Volver a cargar</Button>
  </Card>;

  if (!profiles) return <p role="status">Cargando tus perfiles…</p>;

  const profile = profiles.find(item => item.id === (selected || profiles[0]?.id));

  return <div className={styles.workspace}>
    <WorkspaceNav hasProfile={Boolean(profile)} />
    <div className={styles.stack}>
      <Card id="perfiles" className={styles.stack}>
        <h2>Perfiles infantiles</h2>
        {profiles.length
          ? <ul className={styles.profiles}>{profiles.map(item => <li key={item.id}>{item.alias} · {item.age_group}</li>)}</ul>
          : <p>Crea un perfil para comenzar la prueba de captura.</p>}
        <form className={styles.stack} onSubmit={createProfile}>
          <Input label="Alias del perfil" name="alias" hint="Para las pruebas, usa un alias ficticio." required minLength={2} maxLength={40} />
          <Select label="Rango de edad" name="ageGroup" required defaultValue="">
            <option value="" disabled>Selecciona un rango</option>
            {ageGroups.map(group => <option key={group}>{group}</option>)}
          </Select>
          <div className={styles.actions}><Button loading={busy} type="submit">Agregar perfil</Button></div>
        </form>
        {saved && <p role="status">Perfil guardado.</p>}
        {saveError && <Alert tone="error" title="Perfil infantil">{saveError}</Alert>}
      </Card>
      {profile && <>
        <Card id="captura" className={styles.stack}>
          <h2>Captura de prueba</h2>
          <Select label="Perfil para la captura" value={profile.id} onChange={event => setSelected(event.target.value)}>
            {profiles.map(item => <option key={item.id} value={item.id}>{item.alias} · {item.age_group}</option>)}
          </Select>
          <CaptureReview key={profile.id} client={client} profileId={profile.id} onSaved={() => setRecordRevision(value => value + 1)} />
        </Card>
        <ShareAccess key={`share-${profile.id}`} client={client} profileId={profile.id} alias={profile.alias} />
        <CareRecord key={`record-${profile.id}`} client={client} profileId={profile.id} revision={recordRevision} />
      </>}
    </div>
  </div>;
}
