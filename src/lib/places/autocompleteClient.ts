// Browser-side client for the place-autocomplete Edge Function. Thin on
// purpose: all the provider-specific shaping lives server-side
// (supabase/functions/_shared/placeAutocomplete.ts) so the key, when there
// is one, never reaches the browser — same precedent as
// src/lib/chat/client.ts's anthropic-proxy baseURL.

export interface ExternalSuggestion {
  id: string;
  name: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
  attribution?: string;
}

export interface ExternalDetails {
  name: string;
  address: string;
  lat: number | null;
  lng: number | null;
}

interface SuggestResponse {
  provider: 'photon' | 'google' | 'none' | 'provider_unconfigured';
  suggestions: ExternalSuggestion[];
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
// The publishable key, not VITE_SUPABASE_ANON_KEY: the function compares the
// bearer token with its SUPABASE_ANON_KEY, which holds the publishable key
// (same as src/lib/chat/client.ts). The legacy JWT gets a 401.
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const FUNCTION_BASE = `${supabaseUrl}/functions/v1/place-autocomplete`;

async function callFunction<T>(
  path: string,
  params: Record<string, string>,
  signal: AbortSignal
): Promise<T | null> {
  const url = new URL(`${FUNCTION_BASE}${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value);
  }
  try {
    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${supabasePublishableKey}` },
      signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    // Network error, abort, or unreachable server: the caller treats this
    // exactly like "no provider configured" — never a broken field.
    return null;
  }
}

// Returns an empty list (never throws) on any failure — the caller falls
// back to local-only suggestions.
export async function fetchAddressSuggestions(
  query: string,
  sessionToken: string,
  signal: AbortSignal
): Promise<ExternalSuggestion[]> {
  const result = await callFunction<SuggestResponse>(
    '/suggest',
    { q: query, sessionToken },
    signal
  );
  return result?.suggestions ?? [];
}

export async function fetchAddressDetails(
  id: string,
  sessionToken: string,
  signal: AbortSignal
): Promise<ExternalDetails | null> {
  const result = await callFunction<{ details: ExternalDetails | null }>(
    '/details',
    { id, sessionToken },
    signal
  );
  return result?.details ?? null;
}
