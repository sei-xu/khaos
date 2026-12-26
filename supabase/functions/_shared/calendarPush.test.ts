import { describe, expect, it } from 'vitest';
import {
  recordPatchResult,
  toGoogleEventBody,
  type AdoptResult,
  type PushRow,
} from './calendarPush.ts';
import { buildPlacesByAddress } from './location.ts';

const row = (over: Partial<PushRow> = {}): PushRow => ({
  id: 'e1',
  name: 'Meeting',
  duration: '["2026-12-21 10:00:00+00","2026-12-21 11:00:00+00")',
  location_text: null,
  google_location: null,
  place: null,
  ...over,
});

const places = buildPlacesByAddress([
  { id: 'p1', address: 'Rua A, 1', name: 'Office' },
]);

// An events row plus the dirty trigger, which re-marks a row whose
// place_id/location_text change.
function fakeRow(
  start: { place_id?: string | null; location_text?: string | null } = {},
  fail = false
) {
  const state: Record<string, unknown> = {
    place_id: null,
    location_text: null,
    google_location: null,
    sync_dirty: true,
    ...start,
  };
  return {
    state,
    writer: {
      async adoptLocation(
        _id: string,
        patch: { place_id: string | null; location_text: string | null },
        readLocationText: string | null
      ): Promise<AdoptResult> {
        if (fail) return 'failed';
        if (state.place_id !== null || state.location_text !== readLocationText)
          return 'changed';
        Object.assign(state, patch, { sync_dirty: true });
        return 'written';
      },
      async writeSyncState(_id: string, patch: Record<string, unknown>) {
        Object.assign(state, patch);
      },
    },
  };
}

const record = (
  db: ReturnType<typeof fakeRow>,
  sent: PushRow,
  location?: string
) =>
  recordPatchResult(
    db.writer,
    sent,
    toGoogleEventBody(sent, { forPatch: true }),
    { etag: 'v2', location },
    places,
    'now'
  );

describe('toGoogleEventBody location', () => {
  const location = (r: PushRow, forPatch = true) =>
    toGoogleEventBody(r, { forPatch }).location;

  it('omits it on a PATCH when Google was never known to have one', () => {
    expect(toGoogleEventBody(row(), { forPatch: true })).not.toHaveProperty(
      'location'
    );
    expect(location(row({ location_text: '' }))).toBeUndefined();
  });

  it("sends '' on a PATCH only to clear one Google holds", () => {
    expect(location(row({ google_location: 'Rua A, 1' }))).toBe('');
    expect(
      location(row({ google_location: 'Rua A, 1' }), false)
    ).toBeUndefined();
  });

  it('prefers the place address, then its name, then the free text', () => {
    expect(
      location(row({ place: { address: 'Rua A, 1', name: 'Office' } }))
    ).toBe('Rua A, 1');
    expect(location(row({ place: { address: '', name: 'Office' } }))).toBe(
      'Office'
    );
    expect(location(row({ location_text: 'Cafe' }))).toBe('Cafe');
  });
});

describe('recordPatchResult', () => {
  it('adopts the location Google kept, so the next edit does not erase it', async () => {
    const db = fakeRow();
    await record(db, row(), 'Cafe');
    expect(db.state).toMatchObject({
      location_text: 'Cafe',
      google_location: 'Cafe',
      google_etag: 'v2',
      sync_dirty: false,
    });
    const next = row({ location_text: 'Cafe', google_location: 'Cafe' });
    expect(toGoogleEventBody(next, { forPatch: true }).location).toBe('Cafe');
  });

  it('links a cataloged place instead of free text', async () => {
    const db = fakeRow();
    await record(db, row(), 'rua a, 1');
    expect(db.state).toMatchObject({ place_id: 'p1', location_text: null });
  });

  it('also adopts over a blank location_text', async () => {
    const db = fakeRow({ location_text: '' });
    await record(db, row({ location_text: '' }), 'Cafe');
    expect(db.state).toMatchObject({
      location_text: 'Cafe',
      sync_dirty: false,
    });
  });

  it('keeps a location edited during the push, and leaves the row dirty', async () => {
    const db = fakeRow({ location_text: 'Typed meanwhile' });
    await record(db, row(), 'Cafe');
    expect(db.state).toMatchObject({
      location_text: 'Typed meanwhile',
      google_location: 'Cafe',
      sync_dirty: true,
    });
  });

  it('does not store google_location when adopting fails', async () => {
    const db = fakeRow({}, true);
    await record(db, row(), 'Cafe');
    expect(db.state).toMatchObject({
      google_location: null,
      google_etag: 'v2',
      sync_dirty: true,
    });
  });

  it('only records sync state when the body carried a location', async () => {
    const db = fakeRow({ location_text: 'Cafe' });
    const adopted = await record(db, row({ location_text: 'Cafe' }), 'Cafe');
    expect(adopted).toBeNull();
    expect(db.state).toMatchObject({
      google_location: 'Cafe',
      sync_dirty: false,
    });
  });
});
