const HOSTED_KIDS_ORIGIN = "https://axsflvlmihrplpzrhqjj.supabase.co";

export function getKidsSupabaseConfig(url: string | undefined, key: string | undefined, legacyUrl?: string, sharedKey?: string) {
  if (!url && !key && legacyUrl?.replace(/\/$/, "") === HOSTED_KIDS_ORIGIN) {
    return getKidsSupabaseConfig(HOSTED_KIDS_ORIGIN, sharedKey);
  }
  if (!url || !key?.startsWith("sb_publishable_")) return null;

  try {
    const endpoint = new URL(url);
    const isLocal = endpoint.protocol === "http:"
      && ["127.0.0.1", "localhost"].includes(endpoint.hostname);
    const isHosted = endpoint.protocol === "https:" && /^[a-z0-9]+\.supabase\.co$/.test(endpoint.hostname);
    if ((!isLocal && !isHosted) || endpoint.username || endpoint.password
      || endpoint.pathname !== "/" || endpoint.search || endpoint.hash) return null;

    if (endpoint.origin !== HOSTED_KIDS_ORIGIN && legacyUrl && new URL(legacyUrl).origin === endpoint.origin) return null;
    return { url: endpoint.origin, publishableKey: key };
  } catch {
    return null;
  }
}
