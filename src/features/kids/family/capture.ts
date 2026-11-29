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
