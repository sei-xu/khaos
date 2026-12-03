// Pure place-matching logic shared by google-calendar-sync's push conflicts
// and pull. Pulled out of index.ts (which reads Deno.env at module scope,
// so vitest can't import it) the same way range.ts already is — see the
// "sugestão" on PR #103 about these six branches having no test coverage.

export interface PlaceRow {
  id: string;
  address: string | null;
  name: string;
}

// A Google event item, reduced to the one field this module reads.
export interface LocationSource {
  location?: string;
}

// Builds the address/name -> place id lookup used by locationPatch. Two
// passes over `data`: the first indexes only address, the second indexes
// name only where that key isn't already claimed. Address is the
// canonical signal (toGoogleEventBody pushes it before name), so it always
// wins when a place's address and a different place's name normalize to
// the same text — a single `name` pass afterward, instead of interleaving
// address/name per place, can no longer let a later place's name
// overwrite an earlier place's address key.
export function buildPlacesByAddress(data: PlaceRow[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const place of data) {
    if (place.address?.trim())
      map.set(place.address.trim().toLowerCase(), place.id);
  }
  for (const place of data) {
    const key = place.name.trim().toLowerCase();
    if (key && !map.has(key)) map.set(key, place.id);
  }
  return map;
}

// Google's location and Khaos's place_id are mutually exclusive on an
// events row (the "events_place_id_location_text_exclusive" check, and
// applyPulledItem's insert/update). This is the one place that decides
// between them from a piece of location text, so push conflicts and pull
// both produce the same shape instead of push conflicts leaving a place_id
// that disagrees with a freshly-written location_text.
//
// Returns null when placesByAddress itself is null (the places query
// failed) — callers must then leave place_id/location_text untouched rather
// than resolve against an empty map, which would read as "no place matched"
// and silently unlink every pulled event's place.
export function locationPatch(
  locationText: string | null,
  placesByAddress: Map<string, string> | null
): { place_id: string | null; location_text: string | null } | null {
  if (!placesByAddress) return null;
  const placeId = locationText?.trim()
    ? (placesByAddress.get(locationText.trim().toLowerCase()) ?? null)
    : null;
  return { place_id: placeId, location_text: placeId ? null : locationText };
}

// Decides what to write to place_id/location_text from a Google item's
// location field, or null to leave those columns untouched entirely. Google
// omitting the field (undefined) means "nothing to report" — the local
// place_id/location_text (possibly hand-linked) is left alone. An empty
// string is Google's explicit "location was cleared" and always applies,
// since that's the one change a 'fixed' event's Google side can express
// that locationPatch's match-by-text alone can't distinguish from "unset".
export function locationFieldPatch(
  item: LocationSource,
  placesByAddress: Map<string, string> | null
): { place_id: string | null; location_text: string | null } | null {
  if (item.location === undefined) return null;
  if (item.location === '') return { place_id: null, location_text: null };
  return locationPatch(item.location, placesByAddress);
}
