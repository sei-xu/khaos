import { describe, expect, it } from 'vitest';
import {
  buildPlacesByAddress,
  locationFieldPatch,
  locationPatch,
} from './location.ts';

describe('buildPlacesByAddress', () => {
  it('lets address win over an unrelated place whose name normalizes the same', () => {
    // place A's address and place B's name are the same text — the review
    // finding this guards: a single combined pass would let whichever of
    // address/name is indexed second overwrite the other's key.
    const map = buildPlacesByAddress([
      { id: 'a', address: 'Av. Paulista 1000', name: 'Office A' },
      { id: 'b', address: null, name: 'Av. Paulista 1000' },
    ]);
    expect(map.get('av. paulista 1000')).toBe('a');
  });

  it('still indexes a place by name when it has no address', () => {
    const map = buildPlacesByAddress([
      { id: 'c', address: null, name: 'Home' },
    ]);
    expect(map.get('home')).toBe('c');
  });
});

describe('locationPatch', () => {
  it('leaves place_id/location_text untouched when the places map is null', () => {
    expect(locationPatch('Av. Paulista 1000', null)).toBeNull();
  });

  it('matches by address', () => {
    const map = buildPlacesByAddress([
      { id: 'a', address: 'Av. Paulista 1000', name: 'Office' },
    ]);
    expect(locationPatch('Av. Paulista 1000', map)).toEqual({
      place_id: 'a',
      location_text: null,
    });
  });

  it('matches by name when there is no address match', () => {
    const map = buildPlacesByAddress([
      { id: 'b', address: null, name: 'Home' },
    ]);
    expect(locationPatch('Home', map)).toEqual({
      place_id: 'b',
      location_text: null,
    });
  });

  it('falls back to location_text when nothing matches', () => {
    const map = buildPlacesByAddress([
      { id: 'a', address: 'Av. Paulista 1000', name: 'Office' },
    ]);
    expect(locationPatch('Rua Augusta 500', map)).toEqual({
      place_id: null,
      location_text: 'Rua Augusta 500',
    });
  });
});

describe('locationFieldPatch', () => {
  const map = buildPlacesByAddress([
    { id: 'a', address: 'Av. Paulista 1000', name: 'Office' },
  ]);

  it('leaves everything untouched when Google reports no location field', () => {
    expect(locationFieldPatch({}, map)).toBeNull();
  });

  it('clears both columns when Google reports an explicitly empty location', () => {
    expect(locationFieldPatch({ location: '' }, map)).toEqual({
      place_id: null,
      location_text: null,
    });
  });

  it('leaves everything untouched when the places map itself is null', () => {
    expect(
      locationFieldPatch({ location: 'Av. Paulista 1000' }, null)
    ).toBeNull();
  });

  it('matches by address', () => {
    expect(locationFieldPatch({ location: 'Av. Paulista 1000' }, map)).toEqual({
      place_id: 'a',
      location_text: null,
    });
  });

  it('matches by name', () => {
    expect(locationFieldPatch({ location: 'Office' }, map)).toEqual({
      place_id: 'a',
      location_text: null,
    });
  });

  it('writes location_text when nothing matches', () => {
    expect(locationFieldPatch({ location: 'Rua Augusta 500' }, map)).toEqual({
      place_id: null,
      location_text: 'Rua Augusta 500',
    });
  });
});
