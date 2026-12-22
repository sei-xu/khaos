-- Review finding on PR #103 (src/pages/PlacesPage.tsx): soft-deleting a
-- place (places.deleted_at) left events/tasks/travel_settings pointing at
-- the place_id of a place that no longer appears in any list — an
-- invisible link that survives the delete, since placesApi.list() filters
-- deleted_at is null but nothing else re-pointed those columns. Clearing
-- them here, in the same transaction as the soft delete, means the
-- existing place_id selects across the app (EventModal, TaskDetailModal,
-- QuickAddBar, travel_settings.home_place_id) simply go back to "None"
-- instead of silently keeping a dangling id.
--
-- events.place_id going null is a column trg_google_sync_dirty
-- (20261013000000_google_calendar_sync.sql) watches, so a 'fixed' event
-- that loses its place this way is marked sync_dirty and the push that
-- follows carries the downgraded location_text (see below) across to the
-- Google side.
--
-- Second-pass review finding: zeroing place_id outright lost the address
-- for any 'fixed' event still paired with Google — the next PATCH omitted
-- `location` (nothing to say), Google kept the place's old address, and the
-- next pull matched that address back to no place (the place is gone from
-- loadPlacesByAddress) and wrote it back as location_text, undoing the
-- delete. Instead, downgrade the link to the free-text address the place
-- had (events.location_text is exactly the column for that, and
-- events_place_id_location_text_exclusive requires place_id to be null
-- whenever location_text is set). Only the address is carried over, never
-- the name — a bare name isn't an address and would never match anything
-- on the Google side, so a place with no address downgrades to no location
-- at all, same as before. tasks has no location_text equivalent, so a
-- task's place link is still just nulled — the loss there is inevitable
-- until a free-text column exists for tasks too.
create or replace function "public"."trg_place_soft_delete_cleanup"() returns "trigger"
    language "plpgsql"
    as $$
begin
  update "public"."events" set "place_id" = null, "location_text" = old."address" where "place_id" = old.id;
  update "public"."tasks" set "place_id" = null where "place_id" = old.id;
  update "public"."travel_settings" set "home_place_id" = null where "home_place_id" = old.id;
  return new;
end;
$$;

comment on function "public"."trg_place_soft_delete_cleanup"() is
    'On a place soft-delete, downgrades every events.place_id that pointed at it to location_text = that place''s address (or to no location at all when the place had none), and nulls tasks.place_id/travel_settings.home_place_id that pointed at it — the dangling reference never outlives the delete, and an address-bearing event keeps its address as free text instead of losing it.';

create trigger "trg_place_soft_delete_cleanup"
    after update of "deleted_at" on "public"."places"
    for each row
    when ("old"."deleted_at" is null and "new"."deleted_at" is not null)
    execute function "public"."trg_place_soft_delete_cleanup"();
