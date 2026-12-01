/** Contrato exclusivo de presentación. Ningún dato sale del navegador. */

export type ProfView =
  | "acceso" | "verificacion" | "dashboard" | "pacientes"
  | "expediente" | "evaluaciones" | "revision" | "odontograma"
  | "historial" | "agenda" | "estados" | "denti" | "cuenta";

export type VerificationStatus = "pending" | "verified" | "rejected";
export type EvalStatus = "pending" | "reviewed" | "requires_correction";

/** Planes de suscripción del portal profesional. Tutores/familia usan planes separados. */
export type ProfSubscriptionPlan = "free" | "pro";
export type ProfSubscriptionMode = "academic_preview" | "active" | "inactive";

export type ProfSubscription = {
  plan: ProfSubscriptionPlan;
  mode: ProfSubscriptionMode;
  activeSince?: string;
};
export type AppointmentType = "first_visit" | "followup" | "emergency";
export type AgendaView = "day" | "week" | "month";
export type AccountView = "perfil" | "plan" | "documentos";
export type TimeSlot = { start: string; end: string; available: boolean };
export type AvailabilityRule = { dayOfWeek: 0|1|2|3|4|5|6; slots: TimeSlot[] };

export type ProfessionalProfile = {
  id: string;
  name: string;
  specialty: string;
  copNumber: string;
  institution?: string;
  verificationStatus: VerificationStatus;
  subscription: ProfSubscription;
};

export type PatientRecord = {
  id: string;
  alias: string;
  ageGroup: string;
  dentition: "Temporal" | "Mixta" | "Permanente";
  sharedBy: string;
  lastCaptureDate?: string;
  pendingReviews: number;
};

export type EvaluationItem = {
  id: string;
  patientId: string;
  patientAlias: string;
  date: string;
  status: EvalStatus;
  viewCount: number;
  note?: string;
};

export type ClinicalNoteEntry = {
  id: string;
  evaluationId: string;
  patientId: string;
  patientAlias: string;
  date: string;
  tooth: string;
  finding: string;
  severity: "observacion" | "leve" | "moderado" | "severo";
  note: string;
  author: string;
};

export type AppointmentRequest = {
  id: string;
  patientId: string;
  patientAlias: string;
  type: AppointmentType;
  requestedDate: string;
  requestedTime?: string;
  status: "pending" | "confirmed" | "cancelled";
  guardian: string;
};

export type ProfessionalSnapshot = {
  professional: ProfessionalProfile;
  patients: PatientRecord[];
  evaluations: EvaluationItem[];
  notes: ClinicalNoteEntry[];
  appointments: AppointmentRequest[];
};

/** Callbacks para conectar con los servicios Kids tras integración. */
export type ProfessionalActions = {
  onLogin?: (email: string, password: string) => Promise<void>;
  onRegister?: (email: string, password: string, copNumber: string) => Promise<void>;
  onSubmitReview?: (evalId: string, notes: Omit<ClinicalNoteEntry, "id" | "date" | "author">[]) => Promise<void>;
  onConfirmAppointment?: (appointmentId: string) => Promise<void>;
};

/* ── ML Pipeline types (contrato v2.0 — sin inferencia real en demo) ── */
export type MLQualityStatus = "accepted" | "rejected" | "uncertain";

export type MLToothInstance = {
  instance_id: number;
  bbox: [number, number, number, number];
  score: number;
  fdi: string;
  fdi_candidates: string[];
  arch: "upper" | "lower";
  arch_position: number;
  review_status: "pending_professional_review";
  professionalFdi?: string;
};

export type MLFinding = {
  detection_id: number;
  label: string;
  label_es: string;
  score: number;
  bbox: [number, number, number, number];
  associated_tooth_instance_id?: number;
  professionalDecision?: "confirmed" | "rejected";
};

export type MLLesionFinding = {
  finding_id: number;
  source: "unet";
  lesion_class: null;
  bbox_pixels: [number, number, number, number];
  area_pixels: number;
  association_type: string;
  associated_tooth_instance_id: number | null;
};

export type MLAnalysisResult = {
  schema_version: "1.0";
  run_id: string;
  image_id?: string;
  analysis_status: "complete" | "partial" | "quality_rejected" | "error";
  quality: {
    quality_status: MLQualityStatus;
    quality_disagreement: boolean;
    acceptance_probability: number;
    rejection_probability: number;
    rejection_reasons: string[];
  };
  dental_instances: MLToothInstance[];
  detections: MLFinding[];
  lesion_findings: MLLesionFinding[];
  fdi_summary: { total_teeth: number; assigned: number; ambiguous: number; unassigned: number; dentition: string };
  depth_available: boolean;
  partial_result: boolean;
  errors: Record<string, string>;
  model_versions: Record<string, string>;
  analysis_limitations: string[];
  professional_review_required: true;
  processing_time_ms: Record<string, number>;
};

/** Fixture sintético — sin análisis ML real. Solo para demostración visual. */
export const demoMLResult: MLAnalysisResult = {
  schema_version: "1.0",
  run_id: "demo-run-xxxxxxxx",
  image_id: "demo-image-001",
  analysis_status: "partial",
  quality: {
    quality_status: "uncertain",
    quality_disagreement: true,
    acceptance_probability: 0.997,
    rejection_probability: 0.003,
    rejection_reasons: ["low_contrast"],
  },
  dental_instances: ([
    { instance_id: 1, bbox: [120, 80, 200, 180] as [number,number,number,number], score: 0.98, fdi: "54", fdi_candidates: ["54", "64"], arch: "upper" as const, arch_position: 4 },
    { instance_id: 2, bbox: [210, 80, 290, 180] as [number,number,number,number], score: 0.95, fdi: "53", fdi_candidates: ["53", "63"], arch: "upper" as const, arch_position: 3 },
    { instance_id: 3, bbox: [300, 85, 380, 185] as [number,number,number,number], score: 0.91, fdi: "52", fdi_candidates: ["52", "61"], arch: "upper" as const, arch_position: 2 },
    { instance_id: 4, bbox: [390, 80, 470, 180] as [number,number,number,number], score: 0.89, fdi: "51", fdi_candidates: ["51", "61"], arch: "upper" as const, arch_position: 1 },
    { instance_id: 5, bbox: [130, 220, 210, 320] as [number,number,number,number], score: 0.94, fdi: "84", fdi_candidates: ["84", "74"], arch: "lower" as const, arch_position: 4 },
    { instance_id: 6, bbox: [220, 215, 300, 315] as [number,number,number,number], score: 0.92, fdi: "83", fdi_candidates: ["83", "73"], arch: "lower" as const, arch_position: 3 },
  ] as Omit<MLToothInstance, "review_status">[]).map(t => ({ ...t, review_status: "pending_professional_review" as const })),
  detections: [
    { detection_id: 1, label: "caries", label_es: "Posibles signos de caries", score: 0.72, bbox: [135, 95, 185, 155], associated_tooth_instance_id: 1 },
    { detection_id: 2, label: "calculus", label_es: "Posible tártaro dental", score: 0.61, bbox: [220, 220, 275, 295], associated_tooth_instance_id: 5 },
  ],
  lesion_findings: [],
  fdi_summary: { total_teeth: 6, assigned: 5, ambiguous: 1, unassigned: 0, dentition: "mixed" },
  depth_available: false,
  partial_result: true,
  errors: {
    dentadetect: "checkpoint not found",
    dentadepth: "weights not downloaded",
  },
  model_versions: { dentatoothseg: "iop-v2-imagenet", dentaquality: "quality-v1-imagenet" },
  analysis_limitations: [
    "No clinical or pediatric validation performed",
    "Results require professional review before any clinical use",
    "Models trained on adult dentition (IOP-Compass). Pediatric generalization not validated.",
    "DentaLesionSeg disabled (unverified dataset license)",
  ],
  professional_review_required: true,
  processing_time_ms: { dentaquality_rules: 7.1, dentaquality_nn: 8.6, dentatoothseg: 968.2, total: 983.9 },
};

export const demoProf: ProfessionalSnapshot = {
  professional: {
    id: "demo-prof-001",
    name: "Dra. Carmen Valdivia",
    specialty: "Odontopediatría",
    copNumber: "12345",
    institution: "Clínica Dental Miraflores",
    verificationStatus: "pending",
    subscription: { plan: "pro", mode: "academic_preview" },
  },
  patients: [
    { id: "pat-001", alias: "Sofía M.", ageGroup: "6–8 años", dentition: "Mixta", sharedBy: "Ana Morales", lastCaptureDate: "2026-11-25", pendingReviews: 1 },
    { id: "pat-002", alias: "Lucas P.", ageGroup: "6–8 años", dentition: "Mixta", sharedBy: "Jorge Paredes", lastCaptureDate: "2026-11-20", pendingReviews: 1 },
    { id: "pat-003", alias: "Valentina R.", ageGroup: "9–12 años", dentition: "Permanente", sharedBy: "Rosa Ramos", lastCaptureDate: "2026-10-15", pendingReviews: 0 },
  ],
  evaluations: [
    { id: "eval-001", patientId: "pat-001", patientAlias: "Sofía M.", date: "2026-11-25", status: "pending", viewCount: 3 },
    { id: "eval-002", patientId: "pat-002", patientAlias: "Lucas P.", date: "2026-11-20", status: "pending", viewCount: 3 },
    { id: "eval-003", patientId: "pat-001", patientAlias: "Sofía M.", date: "2026-10-30", status: "reviewed", viewCount: 3, note: "Revisión de seguimiento registrada." },
    { id: "eval-004", patientId: "pat-003", patientAlias: "Valentina R.", date: "2026-10-15", status: "requires_correction", viewCount: 2, note: "Las vistas laterales no son nítidas. Se solicitó repetición." },
  ],
  notes: [
    { id: "note-001", evaluationId: "eval-003", patientId: "pat-001", patientAlias: "Sofía M.", date: "2026-10-31", tooth: "54", finding: "Seguimiento preventivo", severity: "observacion", note: "Sin hallazgos a destacar en la pieza. Continuar higiene habitual.", author: "Dra. Carmen Valdivia" },
    { id: "note-002", evaluationId: "eval-003", patientId: "pat-001", patientAlias: "Sofía M.", date: "2026-10-31", tooth: "61", finding: "Observación preventiva", severity: "observacion", note: "Revisar en próxima cita. Hábito de succión reportado por tutor.", author: "Dra. Carmen Valdivia" },
  ],
  appointments: [
    { id: "apt-001", patientId: "pat-001", patientAlias: "Sofía M.", type: "followup", requestedDate: "2026-12-05", requestedTime: "10:00", status: "pending", guardian: "Ana Morales" },
    { id: "apt-002", patientId: "pat-003", patientAlias: "Valentina R.", type: "first_visit", requestedDate: "2026-12-10", requestedTime: "09:30", status: "confirmed", guardian: "Rosa Ramos" },
    { id: "apt-003", patientId: "pat-002", patientAlias: "Lucas P.", type: "emergency", requestedDate: "2026-11-30", requestedTime: "14:00", status: "confirmed", guardian: "Jorge Paredes" },
    { id: "apt-004", patientId: "pat-001", patientAlias: "Sofía M.", type: "first_visit", requestedDate: "2026-12-02", requestedTime: "11:00", status: "pending", guardian: "Ana Morales" },
    { id: "apt-005", patientId: "pat-002", patientAlias: "Lucas P.", type: "followup", requestedDate: "2026-12-08", requestedTime: "15:30", status: "pending", guardian: "Jorge Paredes" },
  ],
};

/** Funcionalidades por plan profesional — fuente única de verdad. */
export type PlanFeature = { label: string; status: "active" | "pending" | "unavailable" };

export const FREE_PROF_FEATURES: PlanFeature[] = [
  { label: "Hasta 5 pacientes activos", status: "active" },
  { label: "Revisión básica de evaluaciones", status: "active" },
  { label: "Odontograma 2D", status: "active" },
  { label: "Historial de notas básico", status: "active" },
  { label: "Agenda y solicitudes", status: "active" },
  { label: "Perfil profesional verificado (COP)", status: "active" },
  { label: "Pacientes ilimitados", status: "unavailable" },
  { label: "Visor ML con capas de análisis", status: "unavailable" },
  { label: "Asistente Denti Clinical (IA)", status: "unavailable" },
  { label: "Teleconsulta integrada", status: "unavailable" },
  { label: "Exportación PDF del historial", status: "unavailable" },
];

export const PRO_PROF_FEATURES: PlanFeature[] = [
  { label: "Pacientes ilimitados", status: "active" },
  { label: "Revisión de evaluaciones", status: "active" },
  { label: "Expediente clínico completo", status: "active" },
  { label: "Odontograma 2D interactivo", status: "active" },
  { label: "Historial de notas clínicas", status: "active" },
  { label: "Agenda y gestión de solicitudes", status: "active" },
  { label: "Perfil profesional verificado (COP)", status: "active" },
  { label: "Visor fotográfico con capas de análisis ML", status: "pending" },
  { label: "Asistente Denti Clinical (IA)", status: "pending" },
  { label: "Teleconsulta integrada", status: "pending" },
  { label: "Exportación PDF del historial clínico", status: "pending" },
];

export const appointmentTypeLabel: Record<AppointmentType, string> = {
  first_visit: "Primera visita",
  followup: "Seguimiento",
  emergency: "Urgencia",
};

export const appointmentModality: Record<AppointmentType, string> = {
  first_visit: "Presencial",
  followup: "Teleconsulta",
  emergency: "Presencial · Urgente",
};

export const severityLabel: Record<ClinicalNoteEntry["severity"], string> = {
  observacion: "Observación",
  leve: "Hallazgo leve",
  moderado: "Hallazgo moderado",
  severo: "Hallazgo severo",
};

export const severityTone: Record<ClinicalNoteEntry["severity"], "info" | "success" | "warning" | "error"> = {
  observacion: "info",
  leve: "success",
  moderado: "warning",
  severo: "error",
};
