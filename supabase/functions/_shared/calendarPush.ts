// Pure push-side logic (Khaos -> Google) of google-calendar-sync, out of
// index.ts for the same reason as location.ts: index.ts reads Deno.env at
// module scope, so vitest can't import it.

import { locationPatch } from './location.ts';
import { parseRange } from './range.ts';

export interface PushRow {
  id: string;
  name: string;
  duration: string | null;
  location_text: string | null;
  google_location: string | null;
  place: { address: string | null; name: string } | null;
}

// Blank text is "no location", not a location to send.
function filled(text: string | null | undefined): string | null {
  return text?.trim() ? text : null;
}

export function toGoogleEventBody(
  row: PushRow,
  opts: { forPatch: boolean }
): Record<string, unknown> {
  const range = parseRange(row.duration);
  if (!range) throw new Error(`event ${row.id} has no bounded duration`);
  const location =
    filled(row.place?.address) ??
    filled(row.place?.name) ??
    filled(row.location_text);
  // An absent location on a PATCH keeps whatever Google has, so clearing it
  // takes an explicit ''. But only when Google is known to hold one
  // (google_location): a row with no location on either record may simply have
  // never received Google's (events imported before place_id/location_text
  // existed), and '' would erase it there.
  const clears = opts.forPatch && Boolean(row.google_location);
  return {
    summary: row.name,
    ...(location !== null ? { location } : clears ? { location: '' } : {}),
    start: { dateTime: range.start.toISOString() },
    end: { dateTime: range.end.toISOString() },
    extendedProperties: { private: { khaos_event_id: row.id } },
  };
}

export type AdoptResult = 'written' | 'changed' | 'failed';

export interface PushWriter {
  // Writes place_id/location_text only if the row still has no place_id and
  // the same location_text that was read for this push. 'changed' means it no
  // longer does (edited meanwhile), so nothing was written.
  adoptLocation(
    id: string,
    patch: { place_id: string | null; location_text: string | null },
    readLocationText: string | null
  ): Promise<AdoptResult>;
  // Writes google_* / sync_dirty only, which the dirty trigger ignores.
  writeSyncState(id: string, patch: Record<string, unknown>): Promise<void>;
}

// What to store after a successful PATCH. When the body omitted `location` and
// Google's response has one, it is copied into place_id/location_text. Storing
// only google_location would make the next push send '' and erase it.
//
// Order matters: adopting fires the dirty trigger, and the sync-state write
// after it clears the flag, so there is no push/pull ping-pong. If the row's
// location was edited meanwhile, or the write failed, sync_dirty is left set
// for the next run; on failure google_location is not stored either, since it
// would arm the '' above against a row that still has no location.
export async function recordPatchResult(
  writer: PushWriter,
  row: PushRow,
  sentBody: Record<string, unknown>,
  updated: { etag?: string; location?: string },
  placesByAddress: Map<string, string>,
  syncedAt: string
): Promise<AdoptResult | null> {
  let adopted: AdoptResult | null = null;
  if (!('location' in sentBody) && updated.location) {
    adopted = await writer.adoptLocation(
      row.id,
      locationPatch(updated.location, placesByAddress),
      row.location_text
    );
  }
  await writer.writeSyncState(row.id, {
    google_etag: updated.etag ?? null,
    google_synced_at: syncedAt,
    ...(adopted !== 'failed'
      ? { google_location: updated.location || null }
      : {}),
    ...(adopted === null || adopted === 'written' ? { sync_dirty: false } : {}),
  });
  return adopted;
}
