// Server side of address autocomplete: hides the provider API key (when
// there is one) from the browser, the same precedent as
// anthropic-proxy/index.ts. Two routes:
//
//   GET /place-autocomplete/suggest?q=<query>&sessionToken=<token>
//   GET /place-autocomplete/details?id=<provider id>&sessionToken=<token>
//
// `id` for /details is the opaque id a /suggest result returned (prefixed
// by provider: "google:...", "photon:...", "cep:..."), not a raw
// provider-native id.
//
// Provider is chosen by PLACE_AUTOCOMPLETE_PROVIDER ('photon' | 'google' |
// 'none', default 'photon'). All the request/response shaping lives in
// _shared/placeAutocomplete.ts so it can be unit tested; this file is only
// routing, auth and fetch calls.
//
// Deploy:  supabase functions deploy place-autocomplete
//          (also the target of the Supabase GitHub integration deploy test)
// Configure:
//   supabase secrets set PLACE_AUTOCOMPLETE_PROVIDER=photon
//   supabase secrets set PLACE_AUTOCOMPLETE_PHOTON_URL=https://your-instance  # optional
//   supabase secrets set GOOGLE_PLACES_API_KEY=...                           # if provider=google
//
// Auth: verify_jwt is OFF for this function (see supabase/config.toml), same
// reason and same anon-key check as anthropic-proxy.

import {
  buildGoogleAutocompleteRequest,
  buildGoogleDetailsRequest,
  buildPhotonRequest,
  classifyCep,
  mapBrasilApiCepResponse,
  mapGoogleAutocompleteResponse,
  mapGoogleDetailsResponse,
  mapPhotonResponse,
  resolveProviderConfig,
  type PlaceDetails,
  type Suggestion,
} from '../_shared/placeAutocomplete.ts';

const SUGGESTION_LIMIT = 6;
const BRASILAPI_CEP_BASE = 'https://brasilapi.com.br/api/cep/v2';
const VIACEP_BASE = 'https://viacep.com.br/ws';

function corsHeaders(req: Request): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers':
      req.headers.get('access-control-request-headers') ||
      'authorization, content-type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
  };
}

function json(body: unknown, status: number, cors: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

const FETCH_TIMEOUT_MS = 3000;

async function lookupCep(cep: string): Promise<Suggestion | null> {
  try {
    const res = await fetch(`${BRASILAPI_CEP_BASE}/${cep}`, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (res.ok) {
      const mapped = mapBrasilApiCepResponse(await res.json());
      if (mapped) return mapped;
    }
  } catch {
    // fall through to ViaCEP
  }
  try {
    const res = await fetch(`${VIACEP_BASE}/${cep}/json/`, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const body = await res.json();
    if (!body || body.erro) return null;
    return mapBrasilApiCepResponse({
      cep: body.cep?.replace('-', ''),
      street: body.logradouro,
      neighborhood: body.bairro,
      city: body.localidade,
      state: body.uf,
    });
  } catch {
    return null;
  }
}

async function handleSuggest(
  query: string,
  sessionToken: string,
  env: Record<string, string | undefined>,
  cors: Record<string, string>
): Promise<Response> {
  const suggestions: Suggestion[] = [];

  const config = resolveProviderConfig(
    env.PLACE_AUTOCOMPLETE_PROVIDER || 'photon',
    env
  );

  // 'none' means "no outbound network calls at all" — the CEP shortcut is
  // itself an outbound call (BrasilAPI/ViaCEP), so it has to respect that
  // same opt-out instead of always firing regardless of provider config.
  if (config.kind === 'none' || config.kind === 'provider_unconfigured') {
    return json({ provider: config.kind, suggestions }, 200, cors);
  }

  const cep = classifyCep(query);
  if (cep) {
    const cepSuggestion = await lookupCep(cep);
    if (cepSuggestion) suggestions.push(cepSuggestion);
  }

  try {
    if (config.kind === 'photon') {
      const res = await fetch(
        buildPhotonRequest(config.baseUrl, query, SUGGESTION_LIMIT),
        { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) }
      );
      if (res.ok) suggestions.push(...mapPhotonResponse(await res.json()));
    } else if (config.kind === 'google') {
      const req = buildGoogleAutocompleteRequest(
        config.apiKey,
        query,
        sessionToken
      );
      const res = await fetch(req.url, {
        method: 'POST',
        headers: req.headers,
        body: req.body,
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (res.ok)
        suggestions.push(...mapGoogleAutocompleteResponse(await res.json()));
    }
  } catch {
    // Provider unreachable or network error: degrade to local-only, same
    // as provider_unconfigured — never surfaced as an error to the client.
  }

  return json({ provider: config.kind, suggestions }, 200, cors);
}

async function handleDetails(
  id: string,
  sessionToken: string,
  env: Record<string, string | undefined>,
  cors: Record<string, string>
): Promise<Response> {
  if (id.startsWith('cep:')) {
    const cep = classifyCep(id.slice('cep:'.length));
    if (!cep) return json({ details: null }, 200, cors);
    const suggestion = await lookupCep(cep);
    if (!suggestion) return json({ details: null }, 200, cors);
    const details: PlaceDetails = {
      name: suggestion.name,
      address: suggestion.address,
      lat: suggestion.lat ?? null,
      lng: suggestion.lng ?? null,
    };
    return json({ details }, 200, cors);
  }

  if (id.startsWith('google:')) {
    // Resolved from env, not hard-coded to 'google': /details is reachable
    // by anyone holding the (public) anon key, so a leftover
    // GOOGLE_PLACES_API_KEY under PLACE_AUTOCOMPLETE_PROVIDER=photon|none
    // would otherwise still drive billed Place Details calls — breaking the
    // same "no outbound provider calls at all" opt-out handleSuggest honours.
    const config = resolveProviderConfig(
      env.PLACE_AUTOCOMPLETE_PROVIDER || 'photon',
      env
    );
    if (config.kind !== 'google') return json({ details: null }, 200, cors);
    const placeId = id.slice('google:'.length);
    const req = buildGoogleDetailsRequest(config.apiKey, placeId, sessionToken);
    try {
      const res = await fetch(req.url, {
        headers: req.headers,
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (!res.ok) return json({ details: null }, 200, cors);
      return json(
        { details: mapGoogleDetailsResponse(await res.json()) },
        200,
        cors
      );
    } catch {
      return json({ details: null }, 200, cors);
    }
  }

  // Photon suggestions already carry name/address/lat/lng in full — no
  // separate details lookup needed or supported for that provider.
  return json({ details: null }, 200, cors);
}

Deno.serve(async (req: Request) => {
  const CORS_HEADERS = corsHeaders(req);
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: CORS_HEADERS });
  }

  const expectedAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const presentedToken = (req.headers.get('authorization') || '').replace(
    /^Bearer\s+/i,
    ''
  );
  if (!expectedAnonKey || presentedToken !== expectedAnonKey) {
    return json(
      { error: 'Missing or invalid authorization.' },
      401,
      CORS_HEADERS
    );
  }

  const url = new URL(req.url);
  const route = url.pathname.replace(/^\/place-autocomplete/, '');
  const sessionToken = url.searchParams.get('sessionToken') || '';
  const env = Deno.env.toObject();

  if (route === '/suggest') {
    const query = (url.searchParams.get('q') || '').trim();
    if (query.length < 3) {
      return json({ provider: 'none', suggestions: [] }, 200, CORS_HEADERS);
    }
    return handleSuggest(query, sessionToken, env, CORS_HEADERS);
  }

  if (route === '/details') {
    const id = url.searchParams.get('id') || '';
    if (!id) return json({ details: null }, 200, CORS_HEADERS);
    return handleDetails(id, sessionToken, env, CORS_HEADERS);
  }

  return json({ error: 'Not found.' }, 404, CORS_HEADERS);
});
