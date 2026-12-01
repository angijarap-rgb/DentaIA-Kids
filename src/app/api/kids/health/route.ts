import { NextResponse } from "next/server";

const ML_URL = process.env.DENTAIA_KIDS_ML_URL;
const ML_KEY = process.env.DENTAIA_KIDS_ML_API_KEY;

export async function GET() {
  if (!ML_URL || !ML_KEY) {
    return NextResponse.json({ configured: false, status: "unconfigured" });
  }

  try {
    const [live, ready] = await Promise.allSettled([
      fetch(`${ML_URL}/health/live`, { signal: AbortSignal.timeout(5_000) }),
      fetch(`${ML_URL}/health/ready`, {
        signal: AbortSignal.timeout(5_000),
        headers: { Authorization: `Bearer ${ML_KEY}` },
      }),
    ]);

    const liveOk = live.status === "fulfilled" && live.value.ok;
    const readyOk = ready.status === "fulfilled" && ready.value.ok;

    return NextResponse.json({
      configured: true,
      live: liveOk,
      ready: readyOk,
      status: liveOk && readyOk ? "ready" : liveOk ? "starting" : "unavailable",
    });
  } catch {
    return NextResponse.json({ configured: true, live: false, ready: false, status: "unavailable" });
  }
}
