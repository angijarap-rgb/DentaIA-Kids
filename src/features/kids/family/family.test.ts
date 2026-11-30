import { describe, expect, it } from "vitest";
import { MAX_CAPTURE_BYTES, simulateKidsInference, validateCaptureFile } from "./capture";
import { getKidsSupabaseConfig } from "./config";
import { canUseFamilyPortal, canUseProfessionalPortal } from "./model";

describe("autorización familiar", () => {
  const confirmed = { email_confirmed_at: "2026-11-29T16:00:00Z" };
  it("permite el autorregistro familiar confirmado sin permitir autoasignar roles privilegiados", () => {
    expect(canUseFamilyPortal({ ...confirmed, app_metadata: {} })).toBe(true);
    expect(canUseFamilyPortal({ ...confirmed, app_metadata: { kids_role: "family" } })).toBe(true);
    for (const role of ["professional", "admin", "suspended", null]) {
      expect(canUseFamilyPortal({ ...confirmed, app_metadata: { kids_role: role } })).toBe(false);
    }
    expect(canUseFamilyPortal({ app_metadata: {} })).toBe(false);
    expect(canUseFamilyPortal({ ...confirmed, is_anonymous: true, app_metadata: {} })).toBe(false);
    expect(canUseProfessionalPortal({ ...confirmed, app_metadata: { kids_role: "professional" } })).toBe(true);
    expect(canUseProfessionalPortal({ ...confirmed, app_metadata: { kids_role: "family" } })).toBe(false);
    expect(canUseProfessionalPortal({ app_metadata: { kids_role: "professional" } })).toBe(false);

  });
});

describe("configuración independiente", () => {
  const local = "http://127.0.0.1:54321";
  const key = "sb_publishable_synthetic_fixture";
  it("permite un proyecto Supabase dedicado o una instancia local", () => {
    expect(getKidsSupabaseConfig(local, key, "https://legacy.supabase.co")).toEqual({ url: local, publishableKey: key });
    expect(getKidsSupabaseConfig("https://kidsqa.supabase.co", key)).not.toBeNull();
  });
  it("rechaza el mismo proyecto heredado, claves privadas o destinos arbitrarios", () => {
    expect(getKidsSupabaseConfig(local, key, local + "/")).toBeNull();
    expect(getKidsSupabaseConfig(local, "sb_secret_synthetic_fixture")).toBeNull();
    expect(getKidsSupabaseConfig("https://kidsqa.example.org", key)).toBeNull();
    expect(getKidsSupabaseConfig("https://kidsqa.supabase.co/nested", key)).toBeNull();
    const kidsUrl = "https://axsflvlmihrplpzrhqjj.supabase.co";
    expect(getKidsSupabaseConfig(undefined, undefined, kidsUrl + "/", key)).toEqual({ url: kidsUrl, publishableKey: key });
    expect(getKidsSupabaseConfig(undefined, undefined, "https://legacy.supabase.co", key)).toBeNull();
    expect(getKidsSupabaseConfig(kidsUrl, undefined, kidsUrl, key)).toBeNull();
    expect(getKidsSupabaseConfig(undefined, key)).toBeNull();
  });
});

describe("captura de prueba", () => {
  it("valida los formatos y límites antes de abrir imágenes", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(validateCaptureFile({ type, size: MAX_CAPTURE_BYTES })).toBeNull();
    }
    expect(validateCaptureFile({ type: "image/svg+xml", size: 42 })).toMatch(/JPG/);
    expect(validateCaptureFile({ type: "image/png", size: 0 })).toMatch(/8 MB/);
    expect(validateCaptureFile({ type: "image/png", size: MAX_CAPTURE_BYTES + 1 })).toMatch(/8 MB/);
  });
  it("devuelve vistas normalizadas sin fabricar hallazgos", () => {
    expect(simulateKidsInference({ views: ["left", "front", "left"] })).toEqual({
      source: "mock", status: "simulated", receivedViews: ["front", "left"], findings: [],
    });
  });
});
