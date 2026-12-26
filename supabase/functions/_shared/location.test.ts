import { describe, expect, it } from 'vitest';
import {
  buildPlacesByAddress,
  displayLocation,
  locationFieldPatchForExisting,
  locationPatch,
  locationPatchForExisting,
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

describe('locationPatchForExisting', () => {
  // Two places normalizing to the same key: buildPlacesByAddress resolves
  // the ambiguity by "address wins", so the map alone would re-point an
  // event linked to `b` at `a` on the echo of our own push.
  const ambiguous = buildPlacesByAddress([
    { id: 'a', address: 'Av. Paulista 1000', name: 'Office A' },
    { id: 'b', address: null, name: 'Av. Paulista 1000' },
  ]);

  it('leaves an existing link untouched when the text still names it', () => {
    expect(
      locationPatchForExisting('Av. Paulista 1000', ambiguous, {
        address: null,
        name: 'Av. Paulista 1000',
      })
    ).toBeNull();
  });

  it('matches the current link by address, ignoring case and padding', () => {
    expect(
      locationPatchForExisting('  AV. PAULISTA 1000 ', ambiguous, {
        address: 'Av. Paulista 1000',
        name: 'Office A',
      })
    ).toBeNull();
  });

  it('lets the map decide once the text no longer names the current link', () => {
    expect(
      locationPatchForExisting('Av. Paulista 1000', ambiguous, {
        address: 'Rua Augusta 500',
        name: 'Office C',
      })
    ).toEqual({ place_id: 'a', location_text: null });
  });

  it('behaves like locationPatch when there is no current link', () => {
    expect(
      locationPatchForExisting('Av. Paulista 1000', ambiguous, null)
    ).toEqual({ place_id: 'a', location_text: null });
  });

  it('falls through to the map for a blank incoming text', () => {
    expect(
      locationPatchForExisting('', ambiguous, {
        address: 'Av. Paulista 1000',
        name: 'Office A',
      })
    ).toEqual({ place_id: null, location_text: '' });
  });
});

describe('locationFieldPatchForExisting', () => {
  const map = buildPlacesByAddress([
    { id: 'a', address: 'Av. Paulista 1000', name: 'Office' },
  ]);

  it('leaves everything untouched when Google reports no location field', () => {
    expect(locationFieldPatchForExisting({}, map, null, null)).toBeNull();
  });

  it('keeps a hand-linked place Google has never been told about', () => {
    expect(
      locationFieldPatchForExisting(
        {},
        map,
        { address: 'Av. Paulista 1000', name: 'Office' },
        null
      )
    ).toBeNull();
  });

  it('clears both columns when a location Google had is now omitted', () => {
    expect(
      locationFieldPatchForExisting(
        {},
        map,
        { address: 'Av. Paulista 1000', name: 'Office' },
        'Av. Paulista 1000'
      )
    ).toEqual({ place_id: null, location_text: null });
  });

  it('clears both columns when Google reports an explicitly empty location', () => {
    expect(
      locationFieldPatchForExisting(
        { location: '' },
        map,
        {
          address: 'Av. Paulista 1000',
          name: 'Office',
        },
        null
      )
    ).toEqual({ place_id: null, location_text: null });
  });

  it('matches by address', () => {
    expect(
      locationFieldPatchForExisting(
        { location: 'Av. Paulista 1000' },
        map,
        null,
        null
      )
    ).toEqual({ place_id: 'a', location_text: null });
  });

  it('matches by name', () => {
    expect(
      locationFieldPatchForExisting({ location: 'Office' }, map, null, null)
    ).toEqual({ place_id: 'a', location_text: null });
  });

  it('writes location_text when nothing matches', () => {
    expect(
      locationFieldPatchForExisting(
        { location: 'Rua Augusta 500' },
        map,
        null,
        null
      )
    ).toEqual({ place_id: null, location_text: 'Rua Augusta 500' });
  });

  it('keeps the current link on the echo of our own pushed address', () => {
    expect(
      locationFieldPatchForExisting(
        { location: 'Av. Paulista 1000' },
        map,
        {
          address: 'Av. Paulista 1000',
          name: 'Office',
        },
        null
      )
    ).toBeNull();
  });
});

describe('displayLocation', () => {
  it("prefers a linked place's address, then its name, then location_text", () => {
    expect(
      displayLocation({
        location_text: null,
        place: { address: 'Av. Paulista 1000', name: 'Office' },
      })
    ).toBe('Av. Paulista 1000');
    expect(
      displayLocation({
        location_text: null,
        place: { address: null, name: 'Office' },
      })
    ).toBe('Office');
    expect(displayLocation({ location_text: 'Praça da Sé', place: null })).toBe(
      'Praça da Sé'
    );
  });

  it('skips blank values instead of showing them', () => {
    // A whitespace-only address is "no address", so the name must still win
    // — the digest's weather block and the Google push body both read this.
    expect(
      displayLocation({
        location_text: 'Praça da Sé',
        place: { address: '   ', name: 'Office' },
      })
    ).toBe('Office');
    expect(displayLocation({ location_text: '  ', place: null })).toBeNull();
  });

  it('returns null when the row has no location at all', () => {
    expect(displayLocation({ location_text: null, place: null })).toBeNull();
  });
});
