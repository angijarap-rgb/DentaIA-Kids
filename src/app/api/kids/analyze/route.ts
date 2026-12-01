import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const ML_URL = process.env.DENTAIA_KIDS_ML_URL;
const ML_KEY = process.env.DENTAIA_KIDS_ML_API_KEY;
const KIDS_URL = process.env.NEXT_PUBLIC_KIDS_SUPABASE_URL;
const KIDS_KEY = process.env.NEXT_PUBLIC_KIDS_SUPABASE_PUBLISHABLE_KEY;

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

// Fail-closed: ML processing disabled until the full authorization pipeline is complete.
// Requirements before enabling: explicit ML consent persisted per capture, rate limiting,
// response schema validation, DB persistence, and coordination with Angie.
// Enable explicitly in code (NOT via env var) after all controls are verified.
const ML_PROCESSING_ENABLED = false as boolean;

export async function POST(req: NextRequest) {
  if (!ML_URL || !ML_KEY) {
    return NextResponse.json({ error: "ML service not configured" }, { status: 503 });
  }

  // --- Autenticación ---
  const authHeader = req.headers.get("Authorization");
  const accessToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!accessToken) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  if (!KIDS_URL || !KIDS_KEY) {
    return NextResponse.json({ error: "Auth service not configured" }, { status: 503 });
  }

  const supabase = createClient(KIDS_URL, KIDS_KEY, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) {
    return NextResponse.json({ error: "Invalid or expired session" }, { status: 401 });
  }

  // --- Parseo del formulario ---
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form" }, { status: 400 });
  }

  const image = form.get("image");
  if (!(image instanceof File)) {
    return NextResponse.json({ error: "image field required" }, { status: 400 });
  }

  // --- Validación de tamaño y tipo MIME ---
  if (image.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Image exceeds 8 MB limit" }, { status: 413 });
  }
  if (!ALLOWED_MIME.has(image.type)) {
    return NextResponse.json({ error: "Only JPEG, PNG or WebP images are accepted" }, { status: 415 });
  }

  const rawAge = form.get("age");
  const age = rawAge ? parseInt(String(rawAge), 10) : 10;
  const profileId = form.get("profile_id") ? String(form.get("profile_id")) : undefined;
  const captureId = form.get("capture_id") ? String(form.get("capture_id")) : undefined;

  // --- Fail-closed: profile_id y capture_id son obligatorios ---
  // Sin ambos no existe contexto de autorización ni consentimiento verificable.
  if (!profileId || !captureId) {
    return NextResponse.json(
      { error: "profile_id and capture_id are required for ML processing" },
      { status: 400 },
    );
  }

  // --- Verificar propiedad del perfil (vía RLS) ---
  const { data: profile, error: profileError } = await supabase
    .from("kids_family_profiles")
    .select("id")
    .eq("id", profileId)
    .single();
  if (profileError || !profile) {
    return NextResponse.json({ error: "Profile not found or access denied" }, { status: 403 });
  }

  // --- Verificar captura: propiedad, correspondencia con perfil y consentimiento ---
  const { data: capture, error: captureErr } = await supabase
    .from("kids_captures")
    .select("id, profile_id, storage_consent_at")
    .eq("id", captureId)
    .single();
  if (captureErr || !capture) {
    return NextResponse.json({ error: "Capture not found or access denied" }, { status: 403 });
  }
  // La captura debe pertenecer al perfil autorizado.
  if (capture.profile_id !== profileId) {
    return NextResponse.json({ error: "Capture does not belong to the authorized profile" }, { status: 403 });
  }
  // Consentimiento de almacenamiento obligatorio antes de cualquier procesamiento.
  if (!capture.storage_consent_at) {
    return NextResponse.json({ error: "Storage consent required before ML processing" }, { status: 403 });
  }

  // --- Fail-closed: procesamiento ML deshabilitado hasta completar controles ---
  // Habilitar aquí (no vía env var) cuando estén implementados:
  //   1. Consentimiento ML explícito persistido por captura (campo separado de storage_consent_at)
  //   2. Rate limiting por usuario
  //   3. Validación del esquema de respuesta Railway
  //   4. Persistencia de resultados ML en DB (coordinado con Angie)
  if (!ML_PROCESSING_ENABLED) {
    return NextResponse.json(
      {
        error: "ML processing not yet enabled on this deployment",
        professional_review_required: true,
      },
      { status: 503 },
    );
  }

  const upstream = new FormData();
  upstream.append("image", image);
  upstream.append("request_data", JSON.stringify({
    age: Number.isFinite(age) ? age : 10,
    image_id: captureId ?? crypto.randomUUID(),
    visit_id: captureId,
    request_id: crypto.randomUUID(),
    intraoral_view: "periapical",
    analysis_mode: "experimental",
    include_depth: false,
    // profileId es un UUID opaco — no revela datos del paciente al servicio ML.
    patient_ref: profileId,
  }));

  let resp: Response;
  try {
    resp = await fetch(`${ML_URL}/v1/analyze`, {
      method: "POST",
      headers: { Authorization: `Bearer ${ML_KEY}` },
      body: upstream,
      signal: AbortSignal.timeout(60_000),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "ML service unreachable";
    return NextResponse.json({ error: message }, { status: 502 });
  }

  if (!resp.ok) {
    // No exponer detalles internos del servicio ML al cliente.
    return NextResponse.json({ error: "Analysis service error" }, { status: 502 });
  }

  const result = await resp.json();
  // Safety: professional_review_required siempre true — sin excepción.
  result.professional_review_required = true;
  return NextResponse.json(result);
}
