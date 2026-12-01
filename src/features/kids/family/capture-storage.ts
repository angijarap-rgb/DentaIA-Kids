import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { captureViews, type CaptureView } from "./capture";

export const CAPTURE_BUCKET = "kids-qa-captures";

export function captureObjectPath(profileId: string, captureId: string, view: CaptureView) {
  return `${profileId}/${captureId}/${view}`;
}

export async function storeTestCapture(client: SupabaseClient<Database>, profileId: string, captureId: string, files: Partial<Record<CaptureView, File>>, storageConsent: boolean) {
  if (!storageConsent) throw new Error("Missing storage consent");
  if (!captureViews.every(({ id }) => files[id])) throw new Error("Missing capture views");
  const created = await client.from("kids_captures").insert({ id: captureId, profile_id: profileId });
  if (created.error) {
    if (created.error.code !== "23505") throw created.error;
    const { data, error } = await client.from("kids_captures").select("submitted_at")
      .eq("id", captureId).eq("profile_id", profileId).single();
    if (error) throw error;
    if (data.submitted_at) return;
  }

  const bucket = client.storage.from(CAPTURE_BUCKET);
  for (const { id } of captureViews) {
    const file = files[id];
    if (!file) throw new Error("Missing capture view");
    const { error } = await bucket.upload(captureObjectPath(profileId, captureId, id), file, {
      contentType: file.type, cacheControl: "0", upsert: true,
    });
    if (error) throw error;
  }

  const { error } = await client.rpc("kids_submit_capture_with_consent", { capture: captureId, storage_consent: storageConsent });
  if (error) throw error;
}
