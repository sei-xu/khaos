import { describe, expect, it } from 'vitest';
import { rankLocalPlaceMatches } from './suggest';
import type { Place } from '../types';

function place(overrides: Partial<Place>): Place {
  return {
    id: overrides.id ?? 'id',
    name: overrides.name ?? 'Place',
    address: overrides.address ?? null,
    lat: null,
    lng: null,
    kind: 'other',
    radius_m: 150,
    google_place_id: null,
    field_id: null,
    project_id: null,
    deleted_at: null,
    ...overrides,
  } as Place;
}

describe('rankLocalPlaceMatches', () => {
  it('matches by name', () => {
    const places = [place({ id: '1', name: 'Acme Office' })];
    expect(rankLocalPlaceMatches(places, 'acme', 10).map((p) => p.id)).toEqual([
      '1',
    ]);
  });

  it('matches by address', () => {
    const places = [
      place({ id: '1', name: 'Home', address: 'Rua das Flores, 100' }),
    ];
    expect(
      rankLocalPlaceMatches(places, 'flores', 10).map((p) => p.id)
    ).toEqual(['1']);
  });

  it('is case and accent insensitive', () => {
    const places = [place({ id: '1', name: 'Açaí da Praça' })];
    expect(
      rankLocalPlaceMatches(places, 'ACAI DA PRACA', 10).map((p) => p.id)
    ).toEqual(['1']);
  });

  it('ranks name-prefix over address-prefix over word-start over substring', () => {
    const places = [
      place({ id: 'substring', name: 'The Substringplace' }),
      place({ id: 'word', name: 'Downtown Placeholder' }),
      place({ id: 'addr-prefix', name: 'Z', address: 'Placeville Rd' }),
      place({ id: 'name-prefix', name: 'Place One' }),
    ];
    expect(rankLocalPlaceMatches(places, 'place', 10).map((p) => p.id)).toEqual(
      ['name-prefix', 'addr-prefix', 'word', 'substring']
    );
  });

  it('breaks ties alphabetically by name', () => {
    const places = [
      place({ id: 'b', name: 'Place B' }),
      place({ id: 'a', name: 'Place A' }),
    ];
    expect(rankLocalPlaceMatches(places, 'place', 10).map((p) => p.id)).toEqual(
      ['a', 'b']
    );
  });

  it('caps results at the given limit', () => {
    const places = Array.from({ length: 5 }, (_, i) =>
      place({ id: String(i), name: `Place ${i}` })
    );
    expect(rankLocalPlaceMatches(places, 'place', 2)).toHaveLength(2);
  });

  it('returns nothing for a query shorter than 2 characters', () => {
    const places = [place({ id: '1', name: 'Acme Office' })];
    expect(rankLocalPlaceMatches(places, 'a', 10)).toEqual([]);
    expect(rankLocalPlaceMatches(places, '', 10)).toEqual([]);
  });

  it('ignores deleted places', () => {
    const places = [
      place({ id: '1', name: 'Acme Office', deleted_at: '2026-01-01' }),
    ];
    expect(rankLocalPlaceMatches(places, 'acme', 10)).toEqual([]);
  });
});
