import { NextRequest, NextResponse } from "next/server";

const ML_URL = process.env.DENTAIA_KIDS_ML_URL;
const ML_KEY = process.env.DENTAIA_KIDS_ML_API_KEY;

export async function POST(req: NextRequest) {
  if (!ML_URL || !ML_KEY) {
    return NextResponse.json({ error: "ML service not configured" }, { status: 503 });
  }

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

  const rawAge = form.get("age");
  const age = rawAge ? parseInt(String(rawAge), 10) : 10;
  const profileId = form.get("profile_id") ? String(form.get("profile_id")) : undefined;
  const captureId = form.get("capture_id") ? String(form.get("capture_id")) : undefined;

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
    ...(profileId ? { patient_ref: profileId } : {}),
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
    const body = await resp.json().catch(() => ({}));
    return NextResponse.json(body, { status: resp.status });
  }

  const result = await resp.json();
  // Safety: enforce contract — professional_review_required must be true
  result.professional_review_required = true;
  return NextResponse.json(result);
}
