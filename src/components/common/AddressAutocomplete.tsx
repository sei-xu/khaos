import { useEffect, useRef, useState } from 'react';
import { TextInput } from './ui';
import { usePlaces } from '../../hooks/usePlaces';
import { rankLocalPlaceMatches } from '../../lib/places/suggest';
import {
  fetchAddressDetails,
  fetchAddressSuggestions,
  type ExternalSuggestion,
} from '../../lib/places/autocompleteClient';
import type { Place } from '../../lib/types';

const MIN_QUERY_LENGTH = 3;
const DEBOUNCE_MS = 300;
const LOCAL_LIMIT = 4;

export interface AddressPick {
  name: string;
  address: string;
  lat: number | null;
  lng: number | null;
  googlePlaceId: string | null;
}

interface AddressAutocompleteProps {
  value: string;
  onChange: (address: string) => void;
  // Fired only when the user picks a suggestion (local place or external
  // result) rather than just typing — callers use this to also fill a
  // name/lat/lng, which free typing never provides.
  onPick?: (pick: AddressPick) => void;
  placeholder?: string;
  className?: string;
}

type Row =
  | { kind: 'local'; place: Place }
  | { kind: 'external'; suggestion: ExternalSuggestion };

// Combobox over two suggestion sources: the user's own places (by name OR
// address — the feature request this exists for), and an external
// provider behind the place-autocomplete Edge Function. Stays a free-text
// field: nothing forces picking a row, typing alone just sets `value`.
export function AddressAutocomplete({
  value,
  onChange,
  onPick,
  placeholder,
  className,
}: AddressAutocompleteProps) {
  const { data: places = [] } = usePlaces();
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const [externalRows, setExternalRows] = useState<ExternalSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [attribution, setAttribution] = useState<string | null>(null);
  // The trimmed query the last completed provider round-trip answered for.
  // Without it, "no results yet" and "answered, found nothing" are the same
  // state (rows empty, not loading) and the empty state can never show.
  const [searchedQuery, setSearchedQuery] = useState('');
  const sessionTokenRef = useRef(crypto.randomUUID());
  const abortRef = useRef<AbortController | null>(null);
  // Bumped on every keystroke and at the start of each pick() — a pick's
  // post-await onChange/onPick (the Google Details round-trip) only fires
  // if this is still the same generation, so it can't clobber text the
  // user typed while that request was in flight.
  const generationRef = useRef(0);
  const highlightedRowRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    highlightedRowRef.current?.scrollIntoView({ block: 'nearest' });
  }, [highlighted]);

  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const trimmed = value.trim();

    // Every state update below runs inside a callback (the setTimeout, or
    // its async body), never synchronously in the effect body itself — a
    // bare setState() here would re-trigger this same effect's cleanup on
    // every render instead of only per debounced query.
    if (trimmed.length < MIN_QUERY_LENGTH) {
      const timer = setTimeout(() => {
        setExternalRows([]);
        setAttribution(null);
        setLoading(false);
        setSearchedQuery('');
      }, 0);
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setAttribution(null);
      const results = await fetchAddressSuggestions(
        trimmed,
        sessionTokenRef.current,
        controller.signal
      );
      if (controller.signal.aborted) return;
      setExternalRows(results);
      setAttribution(results.find((r) => r.attribution)?.attribution ?? null);
      setSearchedQuery(trimmed);
      setLoading(false);
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  const localMatches = rankLocalPlaceMatches(places, value, LOCAL_LIMIT);
  const rows: Row[] = [
    ...localMatches.map((place): Row => ({ kind: 'local', place })),
    ...externalRows.map((suggestion): Row => ({
      kind: 'external',
      suggestion,
    })),
  ];

  function describe(row: Row): { name: string; address: string } {
    return row.kind === 'local'
      ? { name: row.place.name, address: row.place.address ?? '' }
      : { name: row.suggestion.name, address: row.suggestion.address };
  }

  async function pick(row: Row) {
    const generation = ++generationRef.current;
    if (row.kind === 'local') {
      onChange(row.place.address ?? row.place.name);
      onPick?.({
        name: row.place.name,
        address: row.place.address ?? '',
        lat: row.place.lat,
        lng: row.place.lng,
        googlePlaceId: row.place.google_place_id,
      });
      setOpen(false);
      return;
    }

    const { suggestion } = row;
    onChange(suggestion.address || suggestion.name);
    setOpen(false);
    // Google's autocomplete result has no lat/lng until Details is called
    // (and calling it is what closes the session for the free-tier SKU —
    // see placeAutocomplete.ts). Photon/CEP rows already carry coordinates.
    if (suggestion.lat != null && suggestion.lng != null) {
      onPick?.({
        name: suggestion.name,
        address: suggestion.address || suggestion.name,
        lat: suggestion.lat,
        lng: suggestion.lng,
        googlePlaceId: suggestion.id.startsWith('google:')
          ? suggestion.id.slice('google:'.length)
          : null,
      });
      return;
    }
    if (suggestion.id.startsWith('google:')) {
      const details = await fetchAddressDetails(
        suggestion.id,
        sessionTokenRef.current,
        new AbortController().signal
      );
      sessionTokenRef.current = crypto.randomUUID();
      if (details && generation === generationRef.current) {
        onChange(details.address);
        onPick?.({
          name: details.name,
          address: details.address,
          lat: details.lat,
          lng: details.lng,
          googlePlaceId: suggestion.id.slice('google:'.length),
        });
      }
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open) return;
    // Escape is handled before the empty-rows guard: the dropdown is also
    // rendered with zero rows (the "Buscando…"/"Nenhum resultado" states),
    // and in that case Escape would otherwise do nothing at all.
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (rows.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted((h) => (h + 1) % rows.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted((h) => (h - 1 + rows.length) % rows.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      // `highlighted` can outlive a shrink of `rows` (e.g. usePlaces()
      // refetching fewer local matches) between keystrokes, so it's
      // clamped here instead of trusted as always in range.
      void pick(rows[Math.min(highlighted, rows.length - 1)]);
    }
  }

  return (
    <div className="relative">
      <TextInput
        role="combobox"
        aria-expanded={open}
        aria-controls="address-autocomplete-listbox"
        aria-autocomplete="list"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        className={className}
        onChange={(e) => {
          generationRef.current++;
          onChange(e.target.value);
          setOpen(true);
          setHighlighted(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={handleKeyDown}
      />
      {open &&
        (rows.length > 0 ||
          loading ||
          value.trim().length >= MIN_QUERY_LENGTH) && (
          <ul
            id="address-autocomplete-listbox"
            role="listbox"
            className="border-nyx-700 bg-nyx-800 text-body absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-lg border shadow-lg"
          >
            {localMatches.length > 0 && (
              <li className="text-nyx-500 text-caption px-3 pt-2 pb-1 font-medium">
                Seus lugares
              </li>
            )}
            {rows.map((row, i) => {
              const { name, address } = describe(row);
              return (
                <li
                  key={row.kind === 'local' ? row.place.id : row.suggestion.id}
                  ref={i === highlighted ? highlightedRowRef : undefined}
                >
                  {i === localMatches.length && externalRows.length > 0 && (
                    <p className="text-nyx-500 text-caption px-3 pt-2 pb-1 font-medium">
                      Endereços
                    </p>
                  )}
                  <div
                    role="option"
                    aria-selected={i === highlighted}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      void pick(row);
                    }}
                    onMouseEnter={() => setHighlighted(i)}
                    className={
                      'cursor-pointer px-3 py-2 ' +
                      (i === highlighted ? 'bg-nyx-700' : '')
                    }
                  >
                    <span className="text-nyx-100">{name}</span>
                    {address && address !== name && (
                      <span className="text-nyx-500 text-caption ml-2">
                        {address}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
            {rows.length === 0 &&
              (loading || searchedQuery !== value.trim() ? (
                <li className="text-nyx-500 text-caption px-3 py-2">
                  Buscando…
                </li>
              ) : (
                <li className="text-nyx-500 text-caption px-3 py-2">
                  Nenhum resultado
                </li>
              ))}
            {attribution && (
              <li className="text-nyx-600 border-nyx-700 text-caption border-t px-3 py-1">
                {attribution}
              </li>
            )}
          </ul>
        )}
    </div>
  );
}
