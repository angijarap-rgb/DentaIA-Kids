export const captureViews = [
  { id: "front", label: "Frontal" },
  { id: "right", label: "Lateral derecha" },
  { id: "left", label: "Lateral izquierda" },
] as const;

export type CaptureView = typeof captureViews[number]["id"];
export const CAPTURE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_CAPTURE_BYTES = 8 * 1024 * 1024;

export function validateCaptureFile(file: Pick<File, "type" | "size">) {
  if (!CAPTURE_MIME_TYPES.some(type => type === file.type)) return "Selecciona una imagen JPG, PNG o WebP.";
  if (file.size <= 0 || file.size > MAX_CAPTURE_BYTES) return "La imagen debe pesar entre 1 byte y 8 MB.";
  return null;
}

// Contrato interno de QA. El contrato HTTP se acordará con la responsable de ML.
export type KidsMockRequest = { views: readonly CaptureView[] };

export type KidsMockResponse = {
  source: "mock";
  status: "simulated";
  receivedViews: readonly CaptureView[];
  findings: readonly [];
};

export function simulateKidsInference({ views }: KidsMockRequest): KidsMockResponse {
  return {
    source: "mock",
    status: "simulated",
    receivedViews: captureViews.map(view => view.id).filter(id => views.includes(id)),
    findings: [],
  };
}

// ML API contract v1.0 — docs/ml-contract/API_INTEGRATION.md
export type KidsDentalInstance = {
  instance_id: number;
  bbox: [number, number, number, number];
  confidence: number;
  fdi_number: number | null;
  arch: "upper" | "lower" | null;
};

export type KidsDetection = {
  detection_id: number;
  class_name: string;
  confidence: number;
  bbox: [number, number, number, number];
};

export type KidsAnalysisResult = {
  schema_version: string;
  run_id: string;
  image_id: string;
  analysis_status: "complete" | "partial" | "quality_rejected" | "error";
  quality: { quality_status: string; acceptance_probability: number };
  dental_instances: KidsDentalInstance[];
  detections: KidsDetection[];
  fdi_summary: Record<string, { detections: string[]; lesions: string[] }>;
  partial_result: boolean;
  errors: Record<string, string>;
  analysis_limitations: string[];
  professional_review_required: true;
};

export type KidsAnalysisState =
  | { phase: "idle" }
  | { phase: "running" }
  | { phase: "done"; result: KidsAnalysisResult }
  | { phase: "unavailable"; reason: string }
  | { phase: "error"; message: string };

export async function requestKidsAnalysis(
  image: File,
  options: { age?: number; profileId?: string; captureId?: string },
): Promise<KidsAnalysisResult> {
  const form = new FormData();
  form.append("image", image);
  if (options.age !== undefined) form.append("age", String(options.age));
  if (options.profileId) form.append("profile_id", options.profileId);
  if (options.captureId) form.append("capture_id", options.captureId);

  const resp = await fetch("/api/kids/analyze", { method: "POST", body: form });
  if (resp.status === 503) throw new UnavailableError("ML service not configured");
  if (resp.status === 502) throw new UnavailableError("ML service unreachable");
  if (!resp.ok) {
    const body: { error?: string } = await resp.json().catch(() => ({}));
    throw new Error(body.error ?? `ML error ${resp.status}`);
  }
  return resp.json() as Promise<KidsAnalysisResult>;
}

export class UnavailableError extends Error {
  readonly unavailable = true;
  constructor(message: string) { super(message); this.name = "UnavailableError"; }
}
