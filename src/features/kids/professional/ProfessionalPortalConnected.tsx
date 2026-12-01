"use client";

import { useEffect, useState } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { Alert, Button, Card } from "@/design-system/components";
import type { Database } from "@/lib/supabase/database.types";
import ProfessionalPreview from "../professional-preview/ProfessionalPreview";
import CareRecord from "./CareRecord";
import type { PatientRecord, EvaluationItem } from "../professional-preview/model";
import styles from "../family/family.module.css";

export default function ProfessionalPortalConnected({ client, user, onSignOut }: {
  client: SupabaseClient<Database>;
  user: User;
  onSignOut: () => void;
}) {
  const [patients, setPatients] = useState<PatientRecord[] | null>(null);
  const [evaluations, setEvaluations] = useState<EvaluationItem[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoadError(false);

    async function load() {
      try {
        // Load profiles this professional has access to via RLS
        const profilesResult = await client
          .from("kids_family_profiles")
          .select("id, alias, age_group")
          .order("alias")
          .abortSignal(controller.signal);

        if (controller.signal.aborted) return;
        if (profilesResult.error) throw profilesResult.error;

        const profileIds = profilesResult.data.map(p => p.id);

        // Load captures for those profiles
        const capturesResult = profileIds.length > 0
          ? await client.from("kids_captures")
              .select("id, profile_id, created_at, submitted_at, reviewed_at, review_note")
              .in("profile_id", profileIds)
              .order("created_at", { ascending: false })
              .abortSignal(controller.signal)
          : { data: [], error: null };

        if (controller.signal.aborted) return;
        if (capturesResult.error) throw capturesResult.error;

        const profileMap = new Map(profilesResult.data.map(p => [p.id, p]));

        const loadedPatients: PatientRecord[] = profilesResult.data.map(profile => {
          const profileCaptures = (capturesResult.data ?? []).filter(c => c.profile_id === profile.id);
          const pending = profileCaptures.filter(c => !c.reviewed_at).length;
          const lastCapture = profileCaptures[0];
          return {
            id: profile.id,
            alias: profile.alias,
            ageGroup: profile.age_group,
            dentition: "Mixta" as const,
            sharedBy: "Familia",
            lastCaptureDate: lastCapture?.submitted_at?.slice(0, 10) ?? lastCapture?.created_at?.slice(0, 10),
            pendingReviews: pending,
          };
        });

        const loadedEvaluations: EvaluationItem[] = (capturesResult.data ?? []).map(capture => {
          const profile = profileMap.get(capture.profile_id);
          return {
            id: capture.id,
            patientId: capture.profile_id,
            patientAlias: profile?.alias ?? "Perfil",
            date: (capture.submitted_at ?? capture.created_at).slice(0, 10),
            status: capture.reviewed_at ? "reviewed" : "pending" as const,
            viewCount: 3,
            note: capture.review_note ?? undefined,
          };
        });

        setPatients(loadedPatients);
        setEvaluations(loadedEvaluations);
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
      }
    }

    void load();
    return () => controller.abort();
  }, [client, user.id, revision]);

  async function onMarkReviewed(captureId: string, note: string): Promise<void> {
    const { error } = await client.rpc("kids_review_capture", { capture: captureId, note });
    if (error) throw error;
  }

  if (loadError) return <Card className={styles.stack}>
    <Alert tone="error" title="Pacientes no disponibles">No pudimos cargar los perfiles compartidos.</Alert>
    <Button onClick={() => { setLoadError(false); setRevision(v => v + 1); }}>Volver a cargar</Button>
  </Card>;

  if (!patients) return <p role="status">Cargando tu portal profesional…</p>;

  return <ProfessionalPreview key={`${user.id}:${patients.map(patient => patient.id).sort().join(",")}`} connected={{
    userId: user.id,
    userEmail: (user.user_metadata?.display_name as string | undefined) || user.email || "",
    patients,
    evaluations,
    onSignOut,
    onReload: () => { setPatients(null); setEvaluations([]); setRevision(v => v + 1); },
    onMarkReviewed,
    recordSlot: (profileId) => <CareRecord
      key={profileId}
      client={client}
      profileId={profileId}
      professional
      revision={revision}
    />,
  }} />;
}
