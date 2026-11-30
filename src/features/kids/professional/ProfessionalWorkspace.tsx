"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { Alert, Badge, Button, Card } from "@/design-system/components";
import type { Database } from "@/lib/supabase/database.types";
import type { FamilyProfile } from "../family/model";
import styles from "../family/family.module.css";
import WorkspaceNav from "../family/WorkspaceNav";
import { PatientsScreen } from "../professional-preview/ProfessionalPreview";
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
      setSelected(previous => data.some(profile => profile.id === previous) ? previous : "");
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
          <div><Button variant="secondary" onClick={() => { setError(false); setProfiles(undefined); setSelected(""); setRevision(value => value + 1); }}>Actualizar accesos</Button></div>
          {error && <Alert tone="error" title="Accesos no disponibles">Vuelve a cargar los perfiles.</Alert>}
          {!profiles && !error && <p role="status">Comprobando accesos…</p>}
      </Card>
      {profiles && <div className="prof-preview prof-preview-embedded">
        <PatientsScreen connected patients={profiles.map(({ id, alias, age_group }) => ({ id, alias, ageGroup: age_group }))}
          selectedId={selected} go={(view, id) => {
            if (view === "expediente" && id) setSelected(id);
          }} />
      </div>}
      {selected && <section aria-label="Expediente clínico" className={styles.stack}>
        <h2>Expediente clínico · {profiles?.find(profile => profile.id === selected)?.alias}</h2>
        <CareRecord key={selected} client={client} profileId={selected} professional />
      </section>}
    </div>
  </div>;
}
