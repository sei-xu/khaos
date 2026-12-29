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
export function locationPatch(
  locationText: string | null,
  placesByAddress: Map<string, string>
): { place_id: string | null; location_text: string | null } {
  const placeId = locationText?.trim()
    ? (placesByAddress.get(locationText.trim().toLowerCase()) ?? null)
    : null;
  return { place_id: placeId, location_text: placeId ? null : locationText };
}

// The place an event is currently linked to, as read back alongside the
// row (applyPulledItem's existing-row branch, handlePushConflict).
export interface CurrentPlace {
  address: string | null;
  name: string;
}

// locationPatch resolves ambiguous keys (two places that normalize to the
// same address, or the same name) by "last one wins" in buildPlacesByAddress
// — deliberately, since rejecting the key instead would read as "no place
// matched" and unlink every event tied to either place on every sync. That
// last-one-wins pick can disagree with the place the event is *already*
// linked to, and our own push round-trips location text back through pull
// (toGoogleEventBody -> Google -> here), so resolving blindly can re-point
// place_id away from a link the user made, with no edit on either side.
//
// This guards exactly that: when the incoming text still normalizes to the
// place already linked (by its address, or its name when address is blank),
// the link is left untouched instead of being run through the ambiguous
// map at all. The map only gets to decide when the current link doesn't
// already explain the text — i.e. it genuinely changed.
export function locationPatchForExisting(
  locationText: string | null,
  placesByAddress: Map<string, string>,
  current: CurrentPlace | null
): { place_id: string | null; location_text: string | null } | null {
  if (current && locationText?.trim()) {
    const currentKey = (
      current.address?.trim() || current.name.trim()
    ).toLowerCase();
    if (currentKey === locationText.trim().toLowerCase()) return null;
  }
  return locationPatch(locationText, placesByAddress);
}

// Decides what to write to place_id/location_text from a Google item's
// location field, or null to leave those columns untouched entirely.
//
// Google omits an empty optional field, so a missing location means either
// "never had one" or "the user deleted it". lastGoogleLocation (the
// events.google_location column: what Google held at the last push or pull)
// tells them apart. If Google had a location and now has none, it was
// deleted there and both columns are cleared. If it never had one, the local
// place_id/location_text (possibly hand-linked and not pushed yet) is left
// alone. An empty string, should Google send one, always clears.
//
// Anything else goes through locationPatchForExisting, so an event that is
// already linked to a place keeps that link when the incoming text still
// describes it — see that function. Pass current = null for a row with no
// link to preserve (then it is just locationPatch).
export function locationFieldPatchForExisting(
  item: LocationSource,
  placesByAddress: Map<string, string>,
  current: CurrentPlace | null,
  lastGoogleLocation: string | null
): { place_id: string | null; location_text: string | null } | null {
  if (item.location === undefined && !lastGoogleLocation) return null;
  if (!item.location) return { place_id: null, location_text: null };
  return locationPatchForExisting(item.location, placesByAddress, current);
}

// Blank text is "no location", not a location to send or show.
function filled(text: string | null | undefined): string | null {
  return text?.trim() ? text : null;
}

// An events row reduced to the columns that say where it happens.
export interface LocatedRow {
  location_text: string | null;
  place: { address: string | null; name: string } | null;
}

// The one text that stands for an event's location: a linked place's address
// wins, then its name, then the free-text location_text — with blank/
// whitespace-only values skipped rather than shown. Shared so the Google
// push body (calendarPush.ts's toGoogleEventBody) and the digest's weather
// block (telegram-notify) name the same place the same way.
export function displayLocation(row: LocatedRow): string | null {
  return (
    filled(row.place?.address) ??
    filled(row.place?.name) ??
    filled(row.location_text)
  );
}
