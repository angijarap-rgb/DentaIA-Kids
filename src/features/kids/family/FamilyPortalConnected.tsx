"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { User } from "@supabase/supabase-js";
import { Alert, Button, Card, Input } from "@/design-system/components";
import type { Database } from "@/lib/supabase/database.types";
import FamilyPreview, { ProfileForm } from "../family-preview/FamilyPreview";
import CaptureReview from "./CaptureReview";
import ShareAccess from "./ShareAccess";
import CareRecord from "../professional/CareRecord";
import { ageGroups } from "./model";
import { demoFamily } from "../family-preview/model";
import type { FamilySnapshot, FamilyProfileView, CaptureViewModel } from "../family-preview/model";
import styles from "./family.module.css";

const AGE_GROUP_TO_NUMBER: Record<string, number> = {
  "0–5 años": 3, "6–8 años": 7, "9–12 años": 10, "13–17 años": 15,
};

export default function FamilyPortalConnected({ client, user, onSignOut }: {
  client: SupabaseClient<Database>;
  user: User;
  onSignOut: () => void;
}) {
  const [snapshot, setSnapshot] = useState<FamilySnapshot | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [revision, setRevision] = useState(0);
  // null = loading, false = incompleto, true = completado
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);
  const [hasGuardian, setHasGuardian] = useState<boolean | null>(null);
  const [registrationError, setRegistrationError] = useState("");
  const [registrationBusy, setRegistrationBusy] = useState(false);
  const [registrationRevision, setRegistrationRevision] = useState(0);
  const saving = useRef(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    let active = true;
    setHasGuardian(null);
    setOnboardingDone(null);
    async function check() {
      const { data, error } = await client.rpc("kids_family_onboarding_status");
      if (!active) return;
      if (error || !data?.[0]) { setRegistrationError("No pudimos comprobar tu registro."); return; }
      const row = data[0];
      setHasGuardian(row.has_guardian_profile);
      if (row.has_guardian_profile && row.has_minor_profiles && !row.onboarding_completed_at) {
        const completed = await client.rpc("kids_complete_family_onboarding");
        if (!active) return;
        if (completed.error) { setRegistrationError("No pudimos completar tu registro."); return; }
        setOnboardingDone(true);
      } else setOnboardingDone(Boolean(row.has_guardian_profile && row.has_minor_profiles && row.onboarding_completed_at));
    }
    void check();
    return () => { active = false; };
  }, [user.id, client, registrationRevision]);

  async function saveGuardian(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current) return;
    const form = new FormData(event.currentTarget);
    saving.current = true; setRegistrationBusy(true); setRegistrationError("");
    try {
      const { error } = await client.rpc("kids_save_guardian_profile", {
        p_display_name: String(form.get("displayName") ?? "").trim(),
        p_guardian_consent: form.get("guardian") === "on",
        p_terms_consent: form.get("terms") === "on",
        p_consent_version: "1.0",
      });
      if (error) throw error;
      setRegistrationRevision(v => v + 1);
    } catch { setRegistrationError("No pudimos guardar tu registro. Inténtalo nuevamente."); }
    finally { saving.current = false; setRegistrationBusy(false); }
  }

  useEffect(() => {
    const controller = new AbortController();
    request.current = controller;
    setLoadError(false);

    async function load() {
      try {
        const [profilesResult, capturesResult, teethResult, accessResult] = await Promise.allSettled([
          client.from("kids_family_profiles").select("id, alias, age_group, created_at")
            .order("created_at").abortSignal(controller.signal),
          client.from("kids_captures").select("id, profile_id, created_at, submitted_at, reviewed_at, review_note")
            .order("created_at", { ascending: false }).abortSignal(controller.signal),
          client.from("kids_tooth_history").select("id, profile_id, tooth, status, note, created_at, professional_id")
            .order("created_at", { ascending: false }).abortSignal(controller.signal),
          client.from("kids_professional_access").select("profile_id, professional_id, created_at")
            .abortSignal(controller.signal),
        ]);

        if (controller.signal.aborted) return;

        if (profilesResult.status === "rejected") throw profilesResult.reason;
        if (profilesResult.value.error) throw profilesResult.value.error;

        const profilesData = profilesResult.status === "fulfilled" ? (profilesResult.value.data ?? []) : [];
        const capturesData = capturesResult.status === "fulfilled" && !capturesResult.value.error ? (capturesResult.value.data ?? []) : [];
        const teethData = teethResult.status === "fulfilled" && !teethResult.value.error ? (teethResult.value.data ?? []) : [];
        const accessData = accessResult.status === "fulfilled" && !accessResult.value.error ? (accessResult.value.data ?? []) : [];

        const profiles: FamilyProfileView[] = profilesData.map(item => ({
          id: item.id,
          alias: item.alias,
          ageGroup: item.age_group,
        }));

        const captures: CaptureViewModel[] = capturesData.map(item => ({
          id: item.id,
          profileId: item.profile_id,
          date: (item.submitted_at ?? item.created_at).slice(0, 10),
          status: item.reviewed_at ? "reviewed" : "pending",
          views: ["front", "right", "left"] as const,
          reviewNote: item.review_note ?? undefined,
        }));

        const teeth = teethData.map(item => ({
          profileId: item.profile_id,
          tooth: String(item.tooth),
          date: item.created_at.slice(0, 10),
          status: item.status,
          note: item.note ?? "",
          author: item.professional_id ? `Profesional ${item.professional_id.slice(0, 8)}` : "Profesional",
        }));

        const access = accessData
          .filter(item => item.professional_id !== null)
          .map(item => ({
            id: item.professional_id as string,
            name: `Profesional ${(item.professional_id as string).slice(0, 8)}`,
            specialty: "Odontología pediátrica",
            active: true,
          }));

        const guardianName = (user.user_metadata?.display_name as string | undefined)
          || user.email?.split("@")[0]
          || "Tutor";

        setSnapshot({
          guardian: guardianName,
          profiles,
          captures,
          teeth,
          access,
          subscription: { plan: "pro", mode: "academic_preview" },
          appointments: [],
          directory: demoFamily.directory,
        });
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
      }
    }

    void load();
    return () => controller.abort();
  }, [client, user.id, revision]);

  async function onCreateProfile(alias: string, ageGroup: string, relationship: string): Promise<string | null> {
    if (saving.current) return null;
    const validGroup = ageGroups.find(g => g === ageGroup);
    if (!validGroup || !["madre", "padre", "tutor_legal"].includes(relationship)) return null;
    saving.current = true;
    try {
      const { data, error } = await client.from("kids_family_profiles")
        .insert({ alias, age_group: validGroup, guardian_relationship: relationship })
        .select("id").single();
      if (error) throw error;
      const completed = await client.rpc("kids_complete_family_onboarding");
      if (completed.error) {
        setRegistrationError("El perfil se guardó, pero no se pudo completar el registro. Reintenta la comprobación.");
        return null;
      }
      setOnboardingDone(true);
      return data.id;
    } catch {
      return null;
    } finally {
      saving.current = false;
    }
  }

  if (loadError) return <Card className={styles.stack}>
    <Alert tone="error" title="Perfiles no disponibles">No pudimos cargar tus perfiles. Comprueba la conexión.</Alert>
    <Button onClick={() => { setLoadError(false); setRevision(v => v + 1); }}>Volver a cargar</Button>
  </Card>;

  if (registrationError) return <Card className={styles.stack}>
    <Alert tone="error" title="Registro">{registrationError}</Alert>
    <Button onClick={() => { setRegistrationError(""); setRegistrationRevision(v => v + 1); setRevision(v => v + 1); }}>Reintentar comprobación</Button>
    <Button variant="ghost" onClick={onSignOut}>Cerrar sesión</Button>
  </Card>;
  if (hasGuardian === null || onboardingDone === null) return <p role="status">Comprobando registro…</p>;
  if (!hasGuardian) return <Card className={styles.stack}>
    <h2>Confirma los datos del responsable</h2>
    <form className={styles.stack} onSubmit={saveGuardian}>
      <Input label="Nombre completo" name="displayName" defaultValue={user.user_metadata?.display_name} required minLength={2} maxLength={120} />
      <label className={styles.checkLabel}><input name="guardian" type="checkbox" required /> Declaro ser mayor de edad y responsable legal.</label>
      <label className={styles.checkLabel}><input name="terms" type="checkbox" required /> Acepto los términos y la política de privacidad de la prueba académica (versión 1.0).</label>
      <Button type="submit" loading={registrationBusy}>Confirmar y continuar</Button>
    </form><Button variant="ghost" onClick={onSignOut}>Cerrar sesión</Button>
  </Card>;
  if (!onboardingDone) return <Card className={styles.stack}>
    <Alert title="Completa tu registro">Agrega al menos un perfil de menor. Usa datos sintéticos.</Alert>
    <ProfileForm onboarding connected={{ busy: registrationBusy, onSubmit: async (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      setRegistrationBusy(true);
      const id = await onCreateProfile(String(form.get("alias") ?? "").trim(), String(form.get("ageGroup") ?? ""), String(form.get("relationship") ?? ""));
      setRegistrationBusy(false);
      if (id) setRevision(v => v + 1);
      else setRegistrationError(old => old || "No pudimos crear el perfil. Reintenta la comprobación.");
    } }} />
    <Button variant="ghost" onClick={onSignOut}>Cerrar sesión</Button>
  </Card>;

  if (!snapshot) return <p role="status">Cargando tu portal familiar…</p>;
  if (snapshot.profiles.length === 0) return <Card className={styles.stack}>
    <Alert tone="error" title="Perfil no disponible">El registro figura como completo, pero no pudimos cargar un perfil de menor autorizado.</Alert>
    <Button onClick={() => { setRegistrationRevision(v => v + 1); setRevision(v => v + 1); }}>Reintentar comprobación</Button>
    <Button variant="ghost" onClick={onSignOut}>Cerrar sesión</Button>
  </Card>;

  return <FamilyPreview connected={{
    snapshot,
    userEmail: user.email ?? "",
    onSignOut,
    onCreateProfile,
    onReload: () => setRevision(v => v + 1),
    captureSlot: (profileId, ageGroup) => <CaptureReview
      key={profileId}
      client={client}
      profileId={profileId}
      age={AGE_GROUP_TO_NUMBER[ageGroup]}
      onSaved={() => setRevision(v => v + 1)}
    />,
    permissionsSlot: (profileId, alias) => <ShareAccess
      key={profileId}
      client={client}
      profileId={profileId}
      alias={alias}
    />,
    historySlot: (profileId) => <CareRecord
      key={profileId}
      client={client}
      profileId={profileId}
      revision={revision}
    />,
  }} />;
}
