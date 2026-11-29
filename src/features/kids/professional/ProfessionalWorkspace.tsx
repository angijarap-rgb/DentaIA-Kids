"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { Alert, Badge, Button, Card, Select } from "@/design-system/components";
import type { Database } from "@/lib/supabase/database.types";
import type { FamilyProfile } from "../family/model";
import styles from "../family/family.module.css";
import WorkspaceNav from "../family/WorkspaceNav";
import CareRecord from "./CareRecord";

export default function ProfessionalWorkspace({ client, userId }: { client: SupabaseClient<Database>; userId: string }) {
  const [profiles, setProfiles] = useState<FamilyProfile[]>();
  const [selected, setSelected] = useState("");
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const { data, error } = await client.from("kids_family_profiles").select("id, alias, age_group")
        .order("alias").abortSignal(controller.signal);
      if (controller.signal.aborted) return;
      if (error) throw error;
      setProfiles(data);
      setSelected(previous => data.some(profile => profile.id === previous) ? previous : data[0]?.id ?? "");
    }
    void load().catch(() => {
      if (!controller.signal.aborted) {
        setProfiles(undefined);
        setSelected("");
        setError(true);
      }
    });
    return () => controller.abort();
  }, [client, revision]);

  return <div className={styles.workspace}>
    <WorkspaceNav professional hasProfile={Boolean(selected)} />
    <div className={styles.stack}>
      <Card id="perfiles" className={styles.stack}>
          <Badge tone="warning">Pruebas con datos sintéticos</Badge>
          <h2>Perfiles compartidos</h2>
          <p>Comparte este código con una familia para que te habilite acceso al perfil que seleccione.</p>
          <code className={styles.code}>{userId}</code>
          <div><Button variant="secondary" onClick={() => { setError(false); setRevision(value => value + 1); }}>Actualizar accesos</Button></div>
          {error && <Alert tone="error" title="Accesos no disponibles">Vuelve a cargar los perfiles.</Alert>}
          {!profiles && !error && <p role="status">Comprobando accesos…</p>}
          {profiles?.length === 0 && <p>Por ahora ninguna familia te ha otorgado acceso.</p>}
          {!!profiles?.length && <Select label="Perfil compartido" value={selected} onChange={event => setSelected(event.target.value)}>
            {profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.alias} · {profile.age_group}</option>)}
          </Select>}
      </Card>
      {selected && <CareRecord key={selected} client={client} profileId={selected} professional />}
    </div>
  </div>;
}
