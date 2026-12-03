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
-- that loses its place this way is marked sync_dirty and the Google side
-- is updated in the same sync cycle — the expected behavior, not a special
-- case here.
create or replace function "public"."trg_place_soft_delete_cleanup"() returns "trigger"
    language "plpgsql"
    as $$
begin
  update "public"."events" set "place_id" = null where "place_id" = old.id;
  update "public"."tasks" set "place_id" = null where "place_id" = old.id;
  update "public"."travel_settings" set "home_place_id" = null where "home_place_id" = old.id;
  return new;
end;
$$;

comment on function "public"."trg_place_soft_delete_cleanup"() is
    'Nulls every events.place_id/tasks.place_id/travel_settings.home_place_id that pointed at a place just soft-deleted, so the dangling reference never outlives the delete.';

create trigger "trg_place_soft_delete_cleanup"
    after update of "deleted_at" on "public"."places"
    for each row
    when ("old"."deleted_at" is null and "new"."deleted_at" is not null)
    execute function "public"."trg_place_soft_delete_cleanup"();
