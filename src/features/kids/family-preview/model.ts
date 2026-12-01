/** Contrato exclusivo de presentación. Ningún dato sale del navegador. */
export type FamilyView = "acceso" | "onboarding" | "panel" | "perfiles" | "captura" | "historial" | "resultado" | "odontograma" | "permisos" | "directorio" | "citas" | "plan" | "documentos" | "cuenta" | "estados";

export type KidsPlan = "free" | "pro";
export type KidsSubscriptionMode = "academic_preview" | "active" | "inactive";
export type KidsSubscription = { plan: KidsPlan; mode: KidsSubscriptionMode; activeSince?: string };

export type FamilyAppointmentType = "first_visit" | "teleconsult" | "emergency";
export type FamilyAppointmentStatus = "pending" | "confirmed" | "cancelled";
export type FamilyAppointment = {
  id: string;
  profileId: string;
  profileAlias: string;
  professionalId: string;
  professionalName: string;
  type: FamilyAppointmentType;
  requestedDate: string;
  requestedTime?: string;
  status: FamilyAppointmentStatus;
  modality: "presencial" | "teleconsulta";
};

export type DirectoryEntry = {
  id: string;
  name: string;
  specialty: string;
  institution: string;
  district: string;
  modalities: ("presencial" | "teleconsulta")[];
  available: boolean;
  copVerified: boolean;
  coords: { lat: number; lng: number };
};

export type CaptureView = "front" | "right" | "left";
export type UiStatus = "idle" | "loading" | "error" | "empty" | "success";
export type FamilyProfileView = { id: string; alias: string; ageGroup: string; birthDate?: string; notes?: string };
export type CaptureViewModel = { id: string; profileId: string; date: string; status: "pending" | "reviewed"; views: readonly CaptureView[]; reviewNote?: string };
export type ToothEntryView = { profileId: string; tooth: string; date: string; status: string; note: string; author: string };
export type ProfessionalAccessView = { id: string; name: string; specialty: string; active: boolean };
export type FamilySnapshot = {
  guardian: string;
  profiles: FamilyProfileView[];
  captures: CaptureViewModel[];
  teeth: ToothEntryView[];
  access: ProfessionalAccessView[];
  subscription: KidsSubscription;
  appointments: FamilyAppointment[];
  directory: DirectoryEntry[];
};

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

export const appointmentTypeLabel: Record<FamilyAppointmentType, string> = {
  first_visit: "Primera visita",
  teleconsult: "Teleconsulta",
  emergency: "Urgencia",
};

export const LIMA_DISTRICTS = [
  "Miraflores", "San Borja", "San Isidro", "Surco", "La Molina",
  "Jesús María", "Lince", "Barranco", "Pueblo Libre", "Magdalena",
];

export const FREE_FAMILY_FEATURES: { label: string; status: "active" | "unavailable" }[] = [
  { label: "Hasta 2 perfiles infantiles", status: "active" },
  { label: "Captura guiada fotográfica", status: "active" },
  { label: "Historial de evaluaciones", status: "active" },
  { label: "Odontograma 2D ilustrativo", status: "active" },
  { label: "Control de acceso profesional", status: "active" },
  { label: "Hasta 5 perfiles infantiles", status: "unavailable" },
  { label: "Análisis ML automático (cuando disponible)", status: "unavailable" },
  { label: "Teleconsultas integradas", status: "unavailable" },
  { label: "Denti Family (asistente IA)", status: "unavailable" },
  { label: "Alertas preventivas personalizadas", status: "unavailable" },
];

export const PRO_FAMILY_FEATURES: { label: string; status: "active" | "pending" }[] = [
  { label: "Hasta 5 perfiles infantiles", status: "active" },
  { label: "Captura guiada fotográfica", status: "active" },
  { label: "Historial de evaluaciones", status: "active" },
  { label: "Odontograma 2D interactivo", status: "active" },
  { label: "Control de acceso profesional", status: "active" },
  { label: "Análisis ML automático (cuando disponible)", status: "pending" },
  { label: "Teleconsultas integradas", status: "pending" },
  { label: "Denti Family (asistente IA)", status: "pending" },
  { label: "Alertas preventivas personalizadas", status: "pending" },
  { label: "Exportación del historial pediátrico", status: "pending" },
];

export const FAMILY_DOCS = [
  { id: "terms",    label: "Términos de uso familiar",                   category: "Legal",      version: "v0.1 · Borrador", date: "2026-11-01" },
  { id: "privacy",  label: "Política de privacidad de datos pediátricos", category: "Privacidad", version: "v0.1 · Borrador", date: "2026-11-01" },
  { id: "consent",  label: "Consentimiento de captura fotográfica",       category: "Captura",    version: "v0.1 · Borrador", date: "2026-11-01" },
  { id: "ml",       label: "Uso de asistencia por IA en datos infantiles", category: "IA",        version: "v0.1 · Borrador", date: "2026-11-15" },
  { id: "access",   label: "Política de acceso profesional autorizado",   category: "Acceso",     version: "v0.1 · Borrador", date: "2026-11-15" },
];

export const demoFamily: FamilySnapshot = {
  guardian: "Carla",
  subscription: { plan: "pro", mode: "academic_preview" },
  profiles: [
    { id: "demo-sofia", alias: "Sofía", ageGroup: "6–8 años", birthDate: "2020-03-12" },
    { id: "demo-mateo", alias: "Mateo", ageGroup: "9–12 años", birthDate: "2017-08-09" },
  ],
  captures: [{ id: "demo-captura-1", profileId: "demo-sofia", date: "2026-11-18", status: "pending", views: ["front", "right", "left"] }],
  teeth: [{ profileId: "demo-sofia", tooth: "54", date: "2026-09-20", status: "Registro familiar de demostración", note: "Ejemplo de nota sintética. Sin evaluación clínica.", author: "Tutor de demostración" }],
  access: [{ id: "demo-profesional", name: "Dra. Lucía Rojas", specialty: "Odontopediatría · ejemplo ficticio", active: true }],
  appointments: [
    { id: "apt-f-001", profileId: "demo-sofia", profileAlias: "Sofía", professionalId: "demo-profesional", professionalName: "Dra. Lucía Rojas", type: "first_visit", requestedDate: "2026-12-05", requestedTime: "10:00", status: "confirmed", modality: "presencial" },
    { id: "apt-f-002", profileId: "demo-mateo", profileAlias: "Mateo", professionalId: "demo-profesional", professionalName: "Dra. Lucía Rojas", type: "teleconsult", requestedDate: "2026-12-10", requestedTime: "11:30", status: "pending", modality: "teleconsulta" },
    { id: "apt-f-003", profileId: "demo-sofia", profileAlias: "Sofía", professionalId: "dir-002", professionalName: "Dr. Andrés Levano", type: "emergency", requestedDate: "2026-12-02", requestedTime: "09:00", status: "confirmed", modality: "presencial" },
  ],
  directory: [
    { id: "dir-001", name: "Dra. Lucía Rojas", specialty: "Odontopediatría", institution: "Clínica Dental Miraflores", district: "Miraflores", modalities: ["presencial", "teleconsulta"], available: true, copVerified: true, coords: { lat: -12.1219, lng: -77.0297 } },
    { id: "dir-002", name: "Dr. Andrés Levano", specialty: "Odontología General", institution: "Centro Médico San Borja", district: "San Borja", modalities: ["presencial"], available: true, copVerified: true, coords: { lat: -12.0955, lng: -77.0003 } },
    { id: "dir-003", name: "Dra. Patricia Chávez", specialty: "Ortodoncia Infantil", institution: "OrthoKids Lima", district: "Surco", modalities: ["teleconsulta"], available: false, copVerified: true, coords: { lat: -12.1515, lng: -76.9803 } },
    { id: "dir-004", name: "Dra. Carmen Flores", specialty: "Odontopediatría", institution: "Clínica Pediátrica San Isidro", district: "San Isidro", modalities: ["presencial", "teleconsulta"], available: true, copVerified: true, coords: { lat: -12.0989, lng: -77.0369 } },
    { id: "dir-005", name: "Dr. Marco Vásquez", specialty: "Odontología General", institution: "Centro Dental Lince", district: "Lince", modalities: ["presencial"], available: true, copVerified: false, coords: { lat: -12.0824, lng: -77.0369 } },
  ],
};
