import { supabase } from '../supabaseClient';
import type { Id, TransportMode, TravelSettings, TravelSettingsPatch } from '../types';

function unwrap<T>({ data, error }: { data: T | null; error: unknown }): T {
  if (error) throw error;
  return data as T;
}

export interface TravelSettingsInput {
  homePlaceId?: Id | null;
  defaultTransportMode?: TransportMode;
  defaultArriveEarlyMinutes?: number;
  rainProbabilityThreshold?: number;
  geolocationCheckinOptIn?: boolean;
}

export const travelSettingsApi = {
  // Singleton row (id = true), seeded by migration 20261203010000 so it
  // always exists — the column `default`s are the only source of truth for
  // an unconfigured setting, not a hand-maintained TS copy of them, so the
  // chat's query_rows over this table sees the same thing the UI shows.
  async get(): Promise<TravelSettings> {
    const { data, error } = await supabase
      .from('travel_settings')
      .select('*')
      .eq('id', true)
      .single();
    if (error) throw error;
    return data;
  },

  async update(patch: TravelSettingsInput): Promise<TravelSettings> {
    const dbPatch: TravelSettingsPatch = {};
    if (patch.homePlaceId !== undefined)
      dbPatch.home_place_id = patch.homePlaceId;
    if (patch.defaultTransportMode !== undefined)
      dbPatch.default_transport_mode = patch.defaultTransportMode;
    if (patch.defaultArriveEarlyMinutes !== undefined)
      dbPatch.default_arrive_early_minutes = patch.defaultArriveEarlyMinutes;
    if (patch.rainProbabilityThreshold !== undefined)
      dbPatch.rain_probability_threshold = patch.rainProbabilityThreshold;
    if (patch.geolocationCheckinOptIn !== undefined)
      dbPatch.geolocation_checkin_opt_in = patch.geolocationCheckinOptIn;
    return unwrap(
      await supabase
        .from('travel_settings')
        .upsert({ id: true, ...dbPatch })
        .select()
        .single()
    );
  },
};
