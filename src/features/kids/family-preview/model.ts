/** Contrato exclusivo de presentación. Ningún dato sale del navegador. */
export type FamilyView = "acceso" | "onboarding" | "panel" | "perfiles" | "captura" | "historial" | "resultado" | "odontograma" | "permisos" | "estados";
export type CaptureView = "front" | "right" | "left";
export type UiStatus = "idle" | "loading" | "error" | "empty" | "success";
export type FamilyProfileView = { id: string; alias: string; ageGroup: string; birthDate?: string; notes?: string };
export type CaptureViewModel = { id: string; profileId: string; date: string; status: "pending" | "reviewed"; views: readonly CaptureView[]; reviewNote?: string };
export type ToothEntryView = { tooth: string; date: string; status: string; note: string; author: string };
export type ProfessionalAccessView = { id: string; name: string; specialty: string; active: boolean };
export type FamilySnapshot = { guardian: string; profiles: FamilyProfileView[]; captures: CaptureViewModel[]; teeth: ToothEntryView[]; access: ProfessionalAccessView[] };

/** Callbacks a conectar después con los servicios Kids del PR #3. */
export type FamilyActions = {
  onRegister?: (email: string, password: string) => Promise<void>;
  onLogin?: (email: string, password: string) => Promise<void>;
  onRecover?: (email: string) => Promise<void>;
  onCreateProfile?: (profile: Omit<FamilyProfileView, "id">) => Promise<FamilyProfileView>;
  onUpdateProfile?: (profile: FamilyProfileView) => Promise<void>;
  onSubmitCapture?: (profileId: string, files: Partial<Record<CaptureView, File>>) => Promise<void>;
  onSetProfessionalAccess?: (profileId: string, professionalId: string, enabled: boolean) => Promise<void>;
};

export const captureViews = [
  { id: "front", label: "Frontal", hint: "Dientes de frente, boca abierta" },
  { id: "right", label: "Lateral derecha", hint: "Muestra los dientes del lado derecho" },
  { id: "left", label: "Lateral izquierda", hint: "Muestra los dientes del lado izquierdo" },
] as const;
export const captureMimeTypes = ["image/jpeg", "image/png", "image/webp"] as const;
export const maxCaptureBytes = 8 * 1024 * 1024;
export function validateCaptureFile(file: Pick<File, "type" | "size">): string | null {
  if (!captureMimeTypes.some(type => type === file.type)) return "Elige una imagen JPG, PNG o WebP.";
  if (file.size < 1 || file.size > maxCaptureBytes) return "La imagen debe pesar entre 1 byte y 8 MB.";
  return null;
}

export const demoFamily: FamilySnapshot = {
  guardian: "Carla",
  profiles: [
    { id: "demo-sofia", alias: "Sofía", ageGroup: "6–8 años", birthDate: "2020-03-12" },
    { id: "demo-mateo", alias: "Mateo", ageGroup: "9–12 años", birthDate: "2017-08-09" },
  ],
  captures: [{ id: "demo-captura-1", profileId: "demo-sofia", date: "2026-11-18", status: "pending", views: ["front", "right", "left"] }],
  teeth: [{ tooth: "54", date: "2026-09-20", status: "Registro familiar de demostración", note: "Ejemplo de nota sintética. Sin evaluación clínica.", author: "Tutor de demostración" }],
  access: [{ id: "demo-profesional", name: "Dra. Lucía Rojas", specialty: "Odontopediatría · ejemplo ficticio", active: true }],
};
