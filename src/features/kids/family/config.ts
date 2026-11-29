export function getKidsSupabaseConfig(url: string | undefined, key: string | undefined, legacyUrl?: string) {
  if (!url || !key?.startsWith("sb_publishable_")) return null;

  try {
    const endpoint = new URL(url);
    const isLocal = endpoint.protocol === "http:"
      && ["127.0.0.1", "localhost"].includes(endpoint.hostname);
    const isHosted = endpoint.protocol === "https:" && /^[a-z0-9]+\.supabase\.co$/.test(endpoint.hostname);
    if ((!isLocal && !isHosted) || endpoint.username || endpoint.password
      || endpoint.pathname !== "/" || endpoint.search || endpoint.hash) return null;

    if (legacyUrl && new URL(legacyUrl).origin === endpoint.origin) return null;
    return { url: endpoint.origin, publishableKey: key };
  } catch {
    return null;
  }
}
