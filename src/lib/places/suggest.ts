import type { Place } from '../types';

// Local (zero-network, zero-cost) half of address autocomplete: ranks the
// user's own places by how well they match an address-field query,
// against both name and address — the user request this item implements
// explicitly asked that the place's *name*, not just its address, drive
// suggestions. See AddressAutocomplete.tsx for the external-provider half.

const MIN_QUERY_LENGTH = 2;

// Strips accents/diacritics and punctuation, lowercases — "Açaí da Praça"
// and "acai da praca" must compare equal. Exported so other address
// comparisons (e.g. PlacesPage's "already in your places" duplicate hint)
// use the same notion of "the same text" as the ranking below.
export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Lower number = better match. null = no match at all.
function matchRank(normalizedField: string, query: string): number | null {
  if (!normalizedField) return null;
  if (normalizedField.startsWith(query)) return 0;
  if (normalizedField.includes(` ${query}`)) return 2;
  if (normalizedField.includes(query)) return 3;
  return null;
}

export function rankLocalPlaceMatches(
  places: Place[],
  query: string,
  limit: number
): Place[] {
  const normalizedQuery = normalize(query);
  if (normalizedQuery.length < MIN_QUERY_LENGTH) return [];

  const scored: { place: Place; rank: number }[] = [];
  for (const place of places) {
    if (place.deleted_at) continue;
    const nameRank = matchRank(normalize(place.name), normalizedQuery);
    // Address-prefix (rank 0) ranks below name-prefix, so it's demoted to 1
    // once both are candidates for the same place.
    const addressRank = matchRank(
      normalize(place.address ?? ''),
      normalizedQuery
    );
    const best = [nameRank, addressRank === 0 ? 1 : addressRank]
      .filter((r): r is number => r !== null)
      .sort((a, b) => a - b)[0];
    if (best !== undefined) scored.push({ place, rank: best });
  }

  scored.sort(
    (a, b) => a.rank - b.rank || a.place.name.localeCompare(b.place.name)
  );
  return scored.slice(0, limit).map((s) => s.place);
}
