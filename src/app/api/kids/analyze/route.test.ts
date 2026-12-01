/**
 * Pruebas negativas del proxy ML.
 * Verifican que imágenes NO se reenvían a Railway sin autenticación, autorización,
 * correspondencia de perfil/captura, consentimiento y habilitación explícita.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";

// Mock de Supabase para controlar auth sin contactar el servicio real
const mockGetUser = vi.fn();
const mockFrom = vi.fn();
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: { getUser: mockGetUser },
    from: mockFrom,
  }),
}));

// Mock de fetch global para verificar que nunca se llame a Railway
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

// Variables de entorno mínimas para que el módulo las lea al importar
vi.stubEnv("DENTAIA_KIDS_ML_URL", "http://ml.example.invalid");
vi.stubEnv("DENTAIA_KIDS_ML_API_KEY", "test-ml-key");
vi.stubEnv("NEXT_PUBLIC_KIDS_SUPABASE_URL", "https://test.supabase.co");
vi.stubEnv("NEXT_PUBLIC_KIDS_SUPABASE_PUBLISHABLE_KEY", "test-publishable-key");

// Importación dinámica para que capture los env vars stubados
let POST: (req: NextRequest) => Promise<Response>;
beforeEach(async () => {
  vi.resetModules();
  const mod = await import("./route");
  POST = mod.POST;
  mockFetch.mockReset();
  mockGetUser.mockReset();
  mockFrom.mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

function makeJpeg(sizeBytes: number = 100): File {
  const buf = new Uint8Array(sizeBytes);
  buf[0] = 0xff; buf[1] = 0xd8; // JPEG magic
  return new File([buf], "test.jpg", { type: "image/jpeg" });
}

function requestWithImage(opts: {
  auth?: string;
  image?: File;
  profileId?: string;
  captureId?: string;
} = {}): NextRequest {
  const form = new FormData();
  form.append("image", opts.image ?? makeJpeg());
  if (opts.profileId) form.append("profile_id", opts.profileId);
  if (opts.captureId) form.append("capture_id", opts.captureId);
  return new NextRequest("http://localhost/api/kids/analyze", {
    method: "POST",
    headers: opts.auth ? { Authorization: opts.auth } : {},
    body: form,
  });
}

/** Mock estándar: perfil válido + captura con consentimiento y profile_id correcto. */
function mockValidProfileAndCapture(profileId = "prof-1", captureId = "cap-1") {
  mockFrom.mockImplementation((table: string) => {
    if (table === "kids_family_profiles") {
      return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { id: profileId }, error: null }) }) }) };
    }
    if (table === "kids_captures") {
      return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { id: captureId, profile_id: profileId, storage_consent_at: "2026-11-30T10:00:00Z" }, error: null }) }) }) };
    }
    return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }) };
  });
}

// ─── Autenticación ───────────────────────────────────────────────────────────

describe("proxy ML — autenticación", () => {

  it("bloquea sin Authorization y nunca llama a Railway", async () => {
    const req = requestWithImage();
    const res = await POST(req);
    expect(res.status).toBe(401);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("bloquea token inválido (Supabase rechaza) y nunca llama a Railway", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null }, error: new Error("Invalid token") });
    const req = requestWithImage({ auth: "Bearer token.invalido" });
    const res = await POST(req);
    expect(res.status).toBe(401);
    expect(mockFetch).not.toHaveBeenCalled();
  });
});

// ─── Validación de imagen ─────────────────────────────────────────────────────

describe("proxy ML — validación de imagen", () => {

  it("bloquea tipo MIME inválido (PDF) aunque el token sea válido", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    const pdf = new File([new Uint8Array(100)], "scan.pdf", { type: "application/pdf" });
    const req = requestWithImage({ auth: "Bearer valid.token", image: pdf });
    const res = await POST(req);
    expect(res.status).toBe(415);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("bloquea imagen SVG aunque el token sea válido", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    const svg = new File(["<svg/>"], "photo.svg", { type: "image/svg+xml" });
    const req = requestWithImage({ auth: "Bearer valid.token", image: svg });
    const res = await POST(req);
    expect(res.status).toBe(415);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("bloquea imagen superior a 8 MB y nunca llama a Railway", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    const big = makeJpeg(8 * 1024 * 1024 + 1);
    const req = requestWithImage({ auth: "Bearer valid.token", image: big });
    const res = await POST(req);
    expect(res.status).toBe(413);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("devuelve 400 si no se envía ningún campo image", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    const form = new FormData();
    form.append("age", "8");
    const req = new NextRequest("http://localhost/api/kids/analyze", {
      method: "POST",
      headers: { Authorization: "Bearer valid.token" },
      body: form,
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    expect(mockFetch).not.toHaveBeenCalled();
  });
});

// ─── Autorización de perfil y captura ────────────────────────────────────────

describe("proxy ML — autorización fail-closed", () => {

  it("bloquea cuando profile_id está ausente (sin contexto de autorización)", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    const req = requestWithImage({ auth: "Bearer valid.token", captureId: "cap-1" });
    const res = await POST(req);
    expect(res.status).toBe(400);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("bloquea cuando capture_id está ausente (sin consentimiento verificable)", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    const req = requestWithImage({ auth: "Bearer valid.token", profileId: "prof-1" });
    const res = await POST(req);
    expect(res.status).toBe(400);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("bloquea cuando tanto profile_id como capture_id están ausentes", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    const req = requestWithImage({ auth: "Bearer valid.token" });
    const res = await POST(req);
    expect(res.status).toBe(400);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("bloquea acceso a perfil ajeno (RLS deniega) y nunca llama a Railway", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    mockFrom.mockImplementation((table: string) => {
      if (table === "kids_family_profiles") {
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: { code: "PGRST116" } }) }) }) };
      }
      return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }) };
    });
    const req = requestWithImage({ auth: "Bearer valid.token", profileId: "ajeno-uuid", captureId: "cap-1" });
    const res = await POST(req);
    expect(res.status).toBe(403);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("bloquea cuando la captura no pertenece al perfil autorizado", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    mockFrom.mockImplementation((table: string) => {
      if (table === "kids_family_profiles") {
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { id: "prof-1" }, error: null }) }) }) };
      }
      if (table === "kids_captures") {
        // Captura pertenece a otro perfil
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { id: "cap-1", profile_id: "otro-perfil-uuid", storage_consent_at: "2026-11-30T10:00:00Z" }, error: null }) }) }) };
      }
      return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }) };
    });
    const req = requestWithImage({ auth: "Bearer valid.token", profileId: "prof-1", captureId: "cap-1" });
    const res = await POST(req);
    expect(res.status).toBe(403);
    expect(mockFetch).not.toHaveBeenCalled();
  });
});

// ─── Consentimiento de captura ────────────────────────────────────────────────

describe("proxy ML — consentimiento de captura", () => {

  it("bloquea capture_id ajeno (captura de otro usuario, RLS deniega)", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    mockFrom.mockImplementation((table: string) => {
      if (table === "kids_family_profiles") {
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { id: "prof-1" }, error: null }) }) }) };
      }
      if (table === "kids_captures") {
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: { code: "PGRST116" } }) }) }) };
      }
      return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }) };
    });
    const req = requestWithImage({ auth: "Bearer valid.token", profileId: "prof-1", captureId: "captura-ajena-uuid" });
    const res = await POST(req);
    expect(res.status).toBe(403);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("bloquea captura sin storage_consent_at (consentimiento no registrado)", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    mockFrom.mockImplementation((table: string) => {
      if (table === "kids_family_profiles") {
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { id: "prof-1" }, error: null }) }) }) };
      }
      if (table === "kids_captures") {
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { id: "cap-1", profile_id: "prof-1", storage_consent_at: null }, error: null }) }) }) };
      }
      return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }) };
    });
    const req = requestWithImage({ auth: "Bearer valid.token", profileId: "prof-1", captureId: "cap-1" });
    const res = await POST(req);
    expect(res.status).toBe(403);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("bloquea consentimiento de almacenamiento revocado (storage_consent_at: null)", async () => {
    // null se trata como consentimiento ausente, independientemente de si fue revocado
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    mockFrom.mockImplementation((table: string) => {
      if (table === "kids_family_profiles") {
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { id: "prof-1" }, error: null }) }) }) };
      }
      if (table === "kids_captures") {
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { id: "cap-revoked", profile_id: "prof-1", storage_consent_at: null }, error: null }) }) }) };
      }
      return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }) };
    });
    const req = requestWithImage({ auth: "Bearer valid.token", profileId: "prof-1", captureId: "cap-revoked" });
    const res = await POST(req);
    expect(res.status).toBe(403);
    expect(mockFetch).not.toHaveBeenCalled();
  });
});

// ─── Fail-closed: inferencia deshabilitada ────────────────────────────────────

describe("proxy ML — fail-closed (inferencia deshabilitada)", () => {

  it("Railway no recibe imágenes aunque credenciales ML estén configuradas y autorización sea completa", async () => {
    // Escenario: todo válido (auth, perfil, captura con consent, credenciales ML)
    // → Railway NUNCA debe recibir la solicitud mientras ML_PROCESSING_ENABLED = false
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    mockValidProfileAndCapture("prof-1", "cap-valid");
    const req = requestWithImage({ auth: "Bearer valid.token", profileId: "prof-1", captureId: "cap-valid" });
    const res = await POST(req);
    expect(res.status).toBe(503);
    expect(mockFetch).not.toHaveBeenCalled();
    const body = await res.json();
    expect(body.professional_review_required).toBe(true);
  });

  it("la respuesta 503 fail-closed no expone detalles internos del servicio", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    mockValidProfileAndCapture();
    const req = requestWithImage({ auth: "Bearer valid.token", profileId: "prof-1", captureId: "cap-1" });
    const res = await POST(req);
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(JSON.stringify(body)).not.toContain("Railway");
    expect(JSON.stringify(body)).not.toContain("DENTAIA_KIDS_ML");
    expect(JSON.stringify(body)).not.toContain("http://ml.example");
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("professional_review_required siempre true en respuesta fail-closed", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    mockValidProfileAndCapture();
    const req = requestWithImage({ auth: "Bearer valid.token", profileId: "prof-1", captureId: "cap-1" });
    const res = await POST(req);
    const body = await res.json();
    expect(body.professional_review_required).toBe(true);
  });
});

// ─── Sin credenciales configuradas ───────────────────────────────────────────

describe("proxy ML — sin credenciales configuradas", () => {
  it("devuelve 503 cuando DENTAIA_KIDS_ML_URL no está configurada", async () => {
    vi.resetModules();
    vi.stubEnv("DENTAIA_KIDS_ML_URL", "");
    const { POST: postUnconfigured } = await import("./route");
    const form = new FormData();
    form.append("image", makeJpeg());
    const req = new NextRequest("http://localhost/api/kids/analyze", {
      method: "POST",
      headers: { Authorization: "Bearer token" },
      body: form,
    });
    const res = await postUnconfigured(req);
    expect(res.status).toBe(503);
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
