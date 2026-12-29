// Pure request/response mapping for place-autocomplete's three providers
// (Photon/OSM, Google Places API New, BrasilAPI CEP), pulled out of
// index.ts the same way location.ts already is — so this logic can be
// tested with vitest instead of only by hand in the deployed function.
// See the file header of supabase/functions/place-autocomplete/index.ts
// for how these are wired together.

export interface Suggestion {
  id: string;
  name: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
  attribution?: string;
}

export interface PlaceDetails {
  name: string;
  address: string;
  lat: number | null;
  lng: number | null;
}

export type ProviderConfig =
  | { kind: 'photon'; baseUrl: string }
  | { kind: 'google'; apiKey: string }
  | { kind: 'none' }
  | { kind: 'provider_unconfigured' };

const DEFAULT_PHOTON_URL = 'https://photon.komoot.io';

// Decides which provider is actually usable from env — a missing key or
// an unrecognized provider name both degrade to a state the client treats
// the same way (camada local only, no error surfaced). See
// AddressAutocomplete.tsx for that client-side handling.
export function resolveProviderConfig(
  provider: string | undefined,
  env: Record<string, string | undefined>
): ProviderConfig {
  switch (provider) {
    case undefined:
    case 'none':
      return { kind: 'none' };
    case 'photon':
      return {
        kind: 'photon',
        baseUrl: env.PLACE_AUTOCOMPLETE_PHOTON_URL || DEFAULT_PHOTON_URL,
      };
    case 'google':
      return env.GOOGLE_PLACES_API_KEY
        ? { kind: 'google', apiKey: env.GOOGLE_PLACES_API_KEY }
        : { kind: 'provider_unconfigured' };
    default:
      return { kind: 'provider_unconfigured' };
  }
}

// --- Photon (komoot, OSM data) ---------------------------------------

export function buildPhotonRequest(
  baseUrl: string,
  query: string,
  limit: number
): string {
  const params = new URLSearchParams({
    q: query,
    lang: 'pt',
    limit: String(limit),
  });
  return `${baseUrl}/api/?${params.toString()}`;
}

interface PhotonFeature {
  properties?: {
    osm_id?: number | string;
    name?: string;
    street?: string;
    housenumber?: string;
    city?: string;
    state?: string;
  };
  geometry?: { coordinates?: [number, number] };
}

function formatPhotonAddress(
  p: NonNullable<PhotonFeature['properties']>
): string {
  const parts = [
    [p.street, p.housenumber].filter(Boolean).join(', '),
    p.city,
    p.state,
  ].filter((part): part is string => Boolean(part && part.length));
  return parts.join(', ');
}

export function mapPhotonResponse(body: unknown): Suggestion[] {
  if (!body || typeof body !== 'object') return [];
  const features = (body as { features?: unknown }).features;
  if (!Array.isArray(features)) return [];

  const out: Suggestion[] = [];
  for (const feature of features as PhotonFeature[]) {
    const props = feature?.properties;
    if (!props) continue;
    const address = formatPhotonAddress(props);
    const name = props.name || address;
    if (!name) continue;
    const coords = feature.geometry?.coordinates;
    out.push({
      id: `photon:${props.osm_id ?? name}`,
      name,
      address: address || name,
      lat: coords ? coords[1] : null,
      lng: coords ? coords[0] : null,
      attribution: '© OpenStreetMap contributors',
    });
  }
  return out;
}

// --- Google Places API (New) ------------------------------------------

const GOOGLE_PLACES_BASE = 'https://places.googleapis.com/v1';

export interface HttpRequest {
  url: string;
  headers: Record<string, string>;
  body: string;
}

// sessionToken is the Autocomplete-session-usage SKU's whole trick: billed
// requests become free as long as the same token is later closed with a
// Place Details call (buildGoogleDetailsRequest) — see the plan's provider
// research for the free-tier condition this encodes.
export function buildGoogleAutocompleteRequest(
  apiKey: string,
  query: string,
  sessionToken: string
): HttpRequest {
  return {
    url: `${GOOGLE_PLACES_BASE}/places:autocomplete`,
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
    },
    body: JSON.stringify({
      input: query,
      sessionToken,
      languageCode: 'pt-BR',
      regionCode: 'BR',
    }),
  };
}

export function mapGoogleAutocompleteResponse(body: unknown): Suggestion[] {
  if (!body || typeof body !== 'object') return [];
  const suggestions = (body as { suggestions?: unknown }).suggestions;
  if (!Array.isArray(suggestions)) return [];

  const out: Suggestion[] = [];
  for (const s of suggestions) {
    const pred = (s as { placePrediction?: Record<string, unknown> })
      ?.placePrediction;
    const placeId = pred?.placeId;
    const structured = pred?.structuredFormat as
      | { mainText?: { text?: string }; secondaryText?: { text?: string } }
      | undefined;
    const name = structured?.mainText?.text;
    if (typeof placeId !== 'string' || !name) continue;
    out.push({
      id: `google:${placeId}`,
      name,
      address: structured?.secondaryText?.text || '',
      // Google's ToS for Places Autocomplete require attribution in the UI
      // ("Powered by Google") whenever its predictions are shown — see the
      // attribution footer in AddressAutocomplete.tsx.
      attribution: 'Powered by Google',
    });
  }
  return out;
}

export function buildGoogleDetailsRequest(
  apiKey: string,
  placeId: string,
  sessionToken: string
): HttpRequest {
  return {
    // placeId and sessionToken both come from the client (the /details
    // query string), so they are encoded instead of interpolated raw: an
    // id with a slash or a `?` would otherwise retarget the request path,
    // and a token with `&` would inject query params — both carrying the
    // API key along.
    url: `${GOOGLE_PLACES_BASE}/places/${encodeURIComponent(
      placeId
    )}?sessionToken=${encodeURIComponent(sessionToken)}`,
    headers: {
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'displayName,formattedAddress,location',
    },
    body: '',
  };
}

export function mapGoogleDetailsResponse(body: unknown): PlaceDetails | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as {
    displayName?: { text?: string };
    formattedAddress?: string;
    location?: { latitude?: number; longitude?: number };
  };
  if (!b.displayName?.text || !b.formattedAddress) return null;
  return {
    name: b.displayName.text,
    address: b.formattedAddress,
    lat: b.location?.latitude ?? null,
    lng: b.location?.longitude ?? null,
  };
}

// --- CEP shortcut (BrasilAPI, fallback ViaCEP — both keyless) ---------

// A query that normalizes to exactly 8 digits is almost certainly a CEP,
// not a street/POI name — this is the signal that routes to the CEP
// lookup instead of (or alongside) the chosen provider.
export function classifyCep(query: string): string | null {
  const digits = query.replace(/\D/g, '');
  return digits.length === 8 && /^\d+$/.test(query.replace(/[\s-]/g, ''))
    ? digits
    : null;
}

export function mapBrasilApiCepResponse(body: unknown): Suggestion | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as {
    cep?: string;
    street?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
    location?: {
      coordinates?: { latitude?: string | number; longitude?: string | number };
    };
  };
  if (!b.cep || !b.street) return null;
  const address = [b.street, b.neighborhood, b.city, b.state]
    .filter((part): part is string => Boolean(part && part.length))
    .join(', ');
  const coords = b.location?.coordinates;
  return {
    id: `cep:${b.cep}`,
    name: b.street,
    address,
    lat: coords?.latitude != null ? Number(coords.latitude) : null,
    lng: coords?.longitude != null ? Number(coords.longitude) : null,
  };
}
