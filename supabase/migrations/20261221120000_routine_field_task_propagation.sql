-- Review blocker on PR #97: swapping a routine's Field or Task never reached
-- its future occurrences. buildOccurrence
-- (src/lib/routines/occurrences.ts) copies field_id and task_id from the
-- routine at generation time, exactly like name, but
-- trg_routine_name_propagated (20261105020000) only reacted to name and
-- trg_routine_deactivated only reacts to frequency/preferred_time/estimate/
-- active — so the materialized week stayed on the old Field/Task.
--
-- Replaces the name-only trigger with one that propagates all three in
-- place (same rows as before: not yet started, live, event_type='routine'),
-- keeping routine_day, routine_status and the occurrence itself. Each column
-- is written only when the routine's own value changed, so a rename doesn't
-- overwrite a Field or Task set by hand on a single occurrence.

drop trigger if exists "trg_routine_name_propagated" on "public"."routines";
drop function if exists "public"."trg_routine_name_propagated"();

create or replace function "public"."trg_routine_fields_propagated"() returns "trigger"
    language "plpgsql"
    as $$
begin
  if old.name is distinct from new.name
     or old.field_id is distinct from new.field_id
     or old.task_id is distinct from new.task_id then
    update "public"."events"
       set name = case when old.name is distinct from new.name
                       then new.name else name end,
           field_id = case when old.field_id is distinct from new.field_id
                           then new.field_id else field_id end,
           task_id = case when old.task_id is distinct from new.task_id
                          then new.task_id else task_id end
     where routine_id = new.id
       and event_type = 'routine'
       and deleted_at is null
       and lower(duration) > now();
  end if;
  return new;
end;
$$;

alter function "public"."trg_routine_fields_propagated"() owner to "postgres";

comment on function "public"."trg_routine_fields_propagated"() is
    'On routines.name, field_id or task_id changing, copies the changed value(s) to this routine''s not-yet-started, live (not soft-deleted) event_type=''routine'' occurrences — in place, keeping routine_day, routine_status and the occurrence itself, unlike trg_routine_deactivated''s drop-and-regenerate. A rename is picked up by trg_google_sync_dirty, so the Google side gets a PATCH.';

create trigger "trg_routine_fields_propagated"
    after update on "public"."routines"
    for each row execute function "public"."trg_routine_fields_propagated"();
