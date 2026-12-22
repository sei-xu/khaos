-- Google omits an empty `location` from its responses, so a deleted location
-- looks the same as one that never existed. Remembering what Google held at
-- the last sync lets google-calendar-sync tell them apart. Written only by the
-- sync function; trg_google_sync_dirty deliberately does not watch it.
alter table "public"."events"
    add column if not exists "google_location" "text";

comment on column "public"."events"."google_location" is
    'The Google Calendar event''s location as of the last push or pull. When it is set and Google no longer reports a location, the user deleted it there, so place_id/location_text are cleared.';
