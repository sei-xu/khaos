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
  // Singleton row (id = true). Migration 20261203010000 seeds it, but that
  // seed is an optimization, not a precondition: a schema-only restore (no
  // data), or a `delete_rows` through the assistant's own ALLOWED_TABLES
  // entry for this table, can leave it missing, and the column `default`s
  // are the only source of truth for an unconfigured setting — not a
  // hand-maintained TS copy of them — so recreating it here (rather than
  // falling back to a TS default) keeps the DB the one source of truth the
  // chat's query_rows over this table also sees.
  async get(): Promise<TravelSettings> {
    const { data, error } = await supabase
      .from('travel_settings')
      .select('*')
      .eq('id', true)
      .maybeSingle();
    if (error) throw error;
    if (data) return data;
    return unwrap(
      await supabase
        .from('travel_settings')
        .upsert({ id: true })
        .select()
        .single()
    );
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
