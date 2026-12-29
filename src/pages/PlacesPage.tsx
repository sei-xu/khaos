import { useState } from 'react';
import { Plus, Trash2, MapPin } from 'lucide-react';
import { usePlaces, usePlaceMutations } from '../hooks/usePlaces';
import {
  useTravelSettings,
  useTravelSettingsMutations,
} from '../hooks/useTravelSettings';
import { TextInput, Select, Button, EmptyState } from '../components/common/ui';
import { PlaceSelect } from '../components/common/PlaceSelect';
import {
  AddressAutocomplete,
  type AddressPick,
} from '../components/common/AddressAutocomplete';
import { normalize } from '../lib/places/suggest';
import {
  PLACE_KINDS,
  PLACE_KIND_LABELS,
  TRANSPORT_MODES,
  TRANSPORT_MODE_LABELS,
} from '../lib/constants';
import type { PlaceKind, TransportMode } from '../lib/types';
import { resolveNumericDraft } from '../lib/numericSettingDraft';
import { useDebouncedField } from '../hooks/useDebouncedField';

// Local draft for a numeric settings field, built on useDebouncedField (the
// repo's own fix for the "rejected echo" bug a hand-rolled dirty flag can't
// resolve — see useDebouncedField.ts and src/lib/debouncedField.ts). The
// draft stays a string; resolveNumericDraft (src/lib/numericSettingDraft.ts)
// is still the pure clamp/commit decision, applied inside the wrapped commit
// so the hook's own reconciliation (including rolling back a failed
// mutation) takes care of snapping the field back to the server's value.
function useNumericSettingDraft(
  value: number,
  clamp: (n: number) => number,
  commit: (n: number) => void | Promise<unknown>
) {
  const { draft, set, flush } = useDebouncedField(String(value), (next) => {
    const resolved = resolveNumericDraft(next, clamp, value);
    if (resolved.shouldCommit) return commit(resolved.next);
  });
  return { draft, onChange: set, flush };
}

export default function PlacesPage() {
  const { data: places = [] } = usePlaces();
  const { create, remove } = usePlaceMutations();
  const { data: settings } = useTravelSettings();
  const { update: updateSettings } = useTravelSettingsMutations();

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [kind, setKind] = useState<PlaceKind>('other');
  const [picked, setPicked] = useState<AddressPick | null>(null);

  function handleAddressPick(pick: AddressPick) {
    setAddress(pick.address || pick.name);
    setPicked(pick);
    if (!name.trim()) setName(pick.name);
  }

  const duplicateOfExisting =
    address.trim() || name.trim()
      ? places.find(
          (p) =>
            (p.address && normalize(p.address) === normalize(address)) ||
            (name.trim() && normalize(p.name) === normalize(name))
        )
      : undefined;

  const arriveEarlyDraft = useNumericSettingDraft(
    settings?.default_arrive_early_minutes ?? 0,
    (n) => Math.max(0, n),
    (n) => updateSettings.mutateAsync({ defaultArriveEarlyMinutes: n })
  );
  // 0-100 is the travel_settings_rain_probability_threshold_range check —
  // clamping here keeps an out-of-range keystroke from becoming a rejected
  // write whose error nothing surfaces.
  const rainThresholdDraft = useNumericSettingDraft(
    settings?.rain_probability_threshold ?? 0,
    (n) => Math.min(100, Math.max(0, n)),
    (n) => updateSettings.mutateAsync({ rainProbabilityThreshold: n })
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    create.mutate(
      {
        name: name.trim(),
        address: address.trim() || null,
        kind,
        lat: picked?.lat ?? null,
        lng: picked?.lng ?? null,
        googlePlaceId: picked?.googlePlaceId ?? null,
      },
      {
        onSuccess: () => {
          setName('');
          setAddress('');
          setKind('other');
          setPicked(null);
        },
      }
    );
  }

  return (
    <div className="px-6 py-5">
      <h1 className="font-display text-nyx-100 text-display-lg mb-1">Places</h1>
      <p className="text-nyx-500 text-body mb-5">
        Home, work, clients — anywhere events or tasks happen. Travel to/from a
        place is computed only once it&apos;s linked to a &lsquo;fixed&rsquo;
        event.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mb-5 grid max-w-xl grid-cols-1 gap-2 sm:grid-cols-[2fr_2fr_1fr_auto]"
      >
        <TextInput
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name (e.g. Home, Acme office)"
        />
        <div>
          <AddressAutocomplete
            value={address}
            onChange={(next) => {
              setAddress(next);
              setPicked(null);
            }}
            onPick={handleAddressPick}
            placeholder="Address (optional)"
            className="w-full"
          />
          {duplicateOfExisting && (
            <p className="text-nyx-500 text-caption mt-1">
              Já está nos seus lugares: {duplicateOfExisting.name}
            </p>
          )}
        </div>
        <Select
          value={kind}
          onChange={(e) => setKind(e.target.value as PlaceKind)}
        >
          {PLACE_KINDS.map((k) => (
            <option key={k} value={k}>
              {PLACE_KIND_LABELS[k]}
            </option>
          ))}
        </Select>
        <Button type="submit">
          <Plus size={14} /> Add
        </Button>
      </form>

      {!places.length ? (
        <EmptyState
          icon={MapPin}
          title="No places yet"
          hint="Add one above, then link it to an event or task."
        />
      ) : (
        <div className="divide-nyx-700 border-nyx-700 mb-8 max-w-xl divide-y rounded-lg border">
          {places.map((place) => (
            <div
              key={place.id}
              className="flex items-center justify-between px-4 py-2"
            >
              <div>
                <span className="text-nyx-100 text-body">{place.name}</span>
                <span className="text-nyx-500 text-caption ml-2">
                  {PLACE_KIND_LABELS[place.kind]}
                </span>
                {place.address && (
                  <p className="text-nyx-500 text-caption">{place.address}</p>
                )}
              </div>
              <button
                onClick={() => {
                  if (window.confirm(`Delete place "${place.name}"?`))
                    remove.mutate(place.id);
                }}
                className="text-nyx-500 hover:text-tartarus-500"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <h2 className="font-display text-nyx-100 text-display mb-1">
        Travel defaults
      </h2>
      <p className="text-nyx-500 text-body mb-3">
        Used when an event or its place doesn&apos;t override them.
      </p>
      {settings && (
        <div className="grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-nyx-400 text-caption mb-1 block font-medium">
              Home place
            </label>
            <PlaceSelect
              value={settings.home_place_id ?? ''}
              onChange={(placeId) =>
                updateSettings.mutate({ homePlaceId: placeId || null })
              }
              className="w-full"
            />
          </div>
          <div>
            <label className="text-nyx-400 text-caption mb-1 block font-medium">
              Default transport
            </label>
            <Select
              value={settings.default_transport_mode}
              onChange={(e) =>
                updateSettings.mutate({
                  defaultTransportMode: e.target.value as TransportMode,
                })
              }
              className="w-full"
            >
              {TRANSPORT_MODES.map((m) => (
                <option key={m} value={m}>
                  {TRANSPORT_MODE_LABELS[m]}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-nyx-400 text-caption mb-1 block font-medium">
              Arrive early (minutes)
            </label>
            <TextInput
              type="number"
              min={0}
              value={arriveEarlyDraft.draft}
              onChange={(e) => arriveEarlyDraft.onChange(e.target.value)}
              onBlur={arriveEarlyDraft.flush}
            />
          </div>
          <div>
            <label className="text-nyx-400 text-caption mb-1 block font-medium">
              Rain probability threshold (%)
            </label>
            <TextInput
              type="number"
              min={0}
              max={100}
              value={rainThresholdDraft.draft}
              onChange={(e) => rainThresholdDraft.onChange(e.target.value)}
              onBlur={rainThresholdDraft.flush}
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="text-nyx-300 text-body flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.geolocation_checkin_opt_in}
                onChange={(e) =>
                  updateSettings.mutate({
                    geolocationCheckinOptIn: e.target.checked,
                  })
                }
                className="border-nyx-600 bg-nyx-800 accent-eros-500 h-4 w-4 rounded"
              />
              Opportunistic geolocation check-in (app foreground only)
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
