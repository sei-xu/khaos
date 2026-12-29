import { describe, expect, it } from 'vitest';
import {
  buildPhotonRequest,
  buildGoogleAutocompleteRequest,
  buildGoogleDetailsRequest,
  classifyCep,
  mapPhotonResponse,
  mapGoogleAutocompleteResponse,
  mapGoogleDetailsResponse,
  mapBrasilApiCepResponse,
  resolveProviderConfig,
} from './placeAutocomplete.ts';

describe('resolveProviderConfig', () => {
  it('is provider_unconfigured when the provider name is unknown', () => {
    expect(resolveProviderConfig('bogus', {})).toEqual({
      kind: 'provider_unconfigured',
    });
  });

  it('defaults to photon with the public endpoint when no URL is set', () => {
    expect(resolveProviderConfig('photon', {})).toEqual({
      kind: 'photon',
      baseUrl: 'https://photon.komoot.io',
    });
  });

  it('uses PLACE_AUTOCOMPLETE_PHOTON_URL when set', () => {
    expect(
      resolveProviderConfig('photon', {
        PLACE_AUTOCOMPLETE_PHOTON_URL: 'https://photon.example.com',
      })
    ).toEqual({ kind: 'photon', baseUrl: 'https://photon.example.com' });
  });

  it('is provider_unconfigured for google without an api key', () => {
    expect(resolveProviderConfig('google', {})).toEqual({
      kind: 'provider_unconfigured',
    });
  });

  it('is google with the key when GOOGLE_PLACES_API_KEY is set', () => {
    expect(
      resolveProviderConfig('google', { GOOGLE_PLACES_API_KEY: 'key123' })
    ).toEqual({ kind: 'google', apiKey: 'key123' });
  });

  it('is provider_none for "none" or an unset env var', () => {
    expect(resolveProviderConfig('none', {})).toEqual({ kind: 'none' });
    expect(resolveProviderConfig(undefined, {})).toEqual({ kind: 'none' });
  });
});

describe('buildPhotonRequest', () => {
  it('builds a querystring with q, lang and limit', () => {
    const url = buildPhotonRequest('https://photon.komoot.io', 'Acme', 5);
    expect(url).toBe('https://photon.komoot.io/api/?q=Acme&lang=pt&limit=5');
  });
});

describe('mapPhotonResponse', () => {
  it('maps a feature to a suggestion with name separated from address', () => {
    const body = {
      features: [
        {
          properties: {
            osm_id: 42,
            name: 'Acme Office',
            street: 'Rua A',
            housenumber: '10',
            city: 'São Paulo',
            state: 'SP',
          },
          geometry: { coordinates: [-46.6, -23.5] },
        },
      ],
    };
    expect(mapPhotonResponse(body)).toEqual([
      {
        id: 'photon:42',
        name: 'Acme Office',
        address: 'Rua A, 10, São Paulo, SP',
        lat: -23.5,
        lng: -46.6,
        attribution: '© OpenStreetMap contributors',
      },
    ]);
  });

  it('falls back to an empty list on malformed JSON instead of throwing', () => {
    expect(mapPhotonResponse(null)).toEqual([]);
    expect(mapPhotonResponse({})).toEqual([]);
    expect(mapPhotonResponse({ features: 'nope' })).toEqual([]);
  });

  it('skips a feature with no usable name or address', () => {
    const body = {
      features: [{ properties: {}, geometry: { coordinates: [1, 2] } }],
    };
    expect(mapPhotonResponse(body)).toEqual([]);
  });
});

describe('buildGoogleAutocompleteRequest', () => {
  it('includes the session token, language and region', () => {
    const req = buildGoogleAutocompleteRequest('key123', 'Acme', 'tok-1');
    expect(req.url).toBe(
      'https://places.googleapis.com/v1/places:autocomplete'
    );
    expect(req.headers['X-Goog-Api-Key']).toBe('key123');
    expect(JSON.parse(req.body)).toEqual({
      input: 'Acme',
      sessionToken: 'tok-1',
      languageCode: 'pt-BR',
      regionCode: 'BR',
    });
  });
});

describe('mapGoogleAutocompleteResponse', () => {
  it('maps suggestions to id/name/address', () => {
    const body = {
      suggestions: [
        {
          placePrediction: {
            placeId: 'abc123',
            structuredFormat: {
              mainText: { text: 'Acme Office' },
              secondaryText: { text: 'Rua A, 10, São Paulo' },
            },
          },
        },
      ],
    };
    expect(mapGoogleAutocompleteResponse(body)).toEqual([
      {
        id: 'google:abc123',
        name: 'Acme Office',
        address: 'Rua A, 10, São Paulo',
        attribution: 'Powered by Google',
      },
    ]);
  });

  it('falls back to an empty list on malformed JSON', () => {
    expect(mapGoogleAutocompleteResponse(null)).toEqual([]);
    expect(mapGoogleAutocompleteResponse({ suggestions: 'nope' })).toEqual([]);
  });
});

describe('buildGoogleDetailsRequest', () => {
  it('closes the session with the same session token', () => {
    const req = buildGoogleDetailsRequest('key123', 'abc123', 'tok-1');
    expect(req.url).toBe(
      'https://places.googleapis.com/v1/places/abc123?sessionToken=tok-1'
    );
    expect(req.headers['X-Goog-Api-Key']).toBe('key123');
    expect(req.headers['X-Goog-FieldMask']).toBe(
      'displayName,formattedAddress,location'
    );
  });
});

describe('mapGoogleDetailsResponse', () => {
  it('maps a place to name/address/lat/lng', () => {
    const body = {
      displayName: { text: 'Acme Office' },
      formattedAddress: 'Rua A, 10, São Paulo',
      location: { latitude: -23.5, longitude: -46.6 },
    };
    expect(mapGoogleDetailsResponse(body)).toEqual({
      name: 'Acme Office',
      address: 'Rua A, 10, São Paulo',
      lat: -23.5,
      lng: -46.6,
    });
  });

  it('returns null on malformed JSON', () => {
    expect(mapGoogleDetailsResponse(null)).toBeNull();
    expect(mapGoogleDetailsResponse({})).toBeNull();
  });
});

describe('classifyCep', () => {
  it('recognizes an 8-digit query, with or without punctuation', () => {
    expect(classifyCep('01310-100')).toBe('01310100');
    expect(classifyCep('01310100')).toBe('01310100');
  });

  it('rejects anything that is not exactly 8 digits', () => {
    expect(classifyCep('0131010')).toBeNull();
    expect(classifyCep('Acme office')).toBeNull();
    expect(classifyCep('013101000')).toBeNull();
  });
});

describe('mapBrasilApiCepResponse', () => {
  it('maps a CEP result to a suggestion, coordinates when present', () => {
    const body = {
      cep: '01310100',
      street: 'Avenida Paulista',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
      location: { coordinates: { latitude: '-23.5', longitude: '-46.6' } },
    };
    expect(mapBrasilApiCepResponse(body)).toEqual({
      id: 'cep:01310100',
      name: 'Avenida Paulista',
      address: 'Avenida Paulista, Bela Vista, São Paulo, SP',
      lat: -23.5,
      lng: -46.6,
    });
  });

  it('omits lat/lng when the response has no coordinates', () => {
    const body = {
      cep: '01310100',
      street: 'Avenida Paulista',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
    };
    expect(mapBrasilApiCepResponse(body)).toEqual({
      id: 'cep:01310100',
      name: 'Avenida Paulista',
      address: 'Avenida Paulista, Bela Vista, São Paulo, SP',
      lat: null,
      lng: null,
    });
  });

  it('returns null on malformed JSON', () => {
    expect(mapBrasilApiCepResponse(null)).toBeNull();
    expect(mapBrasilApiCepResponse({})).toBeNull();
  });
});
