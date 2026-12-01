// The proxy must use the caller's authenticated Supabase session when reading consent.
export type KidsMlConsent = {
  id: string;
  capture_id: string;
  granted_at: string;
  consent_version: string;
  revoked_at: string | null;
};

export type KidsMlProcessingStatus = "complete" | "partial" | "quality_rejected" | "error";
export type KidsMlReviewDecision = "confirmed" | "rejected";
export type KidsMlObservation = { tooth: number; note: string };

export type KidsMlModelVersion = {
  module: string;
  enabled: boolean;
  run_id?: string | null;
  sha256_prefix?: string | null;
  checkpoint_name?: string | null;
};

export type KidsMlLabResponse = {
  schema_version: "1.0";
  run_id: string;
  image_id: string;
  analysis_status: KidsMlProcessingStatus;
  model_versions: KidsMlModelVersion[];
  professional_review_required: true;
};

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function authorizeKidsAnalysis(captureId: string, consent: KidsMlConsent | null, imageId: string) {
  if (!consent || consent.capture_id !== captureId || consent.revoked_at !== null ||
      !uuid.test(captureId) || !uuid.test(consent.id) || !uuid.test(imageId)) {
    throw new Error("Active ML consent is required");
  }
  return { captureId, consentId: consent.id, imageId };
}

export function kidsMlPersistenceArgs(
  authorization: ReturnType<typeof authorizeKidsAnalysis>,
  response: KidsMlLabResponse,
) {
  if (response.image_id !== authorization.imageId) {
    throw new Error("ML response does not match the authorized image");
  }
  return {
    p_capture_id: authorization.captureId,
    p_raw_response: { ...response, _authorized_consent_id: authorization.consentId },
  };
}
