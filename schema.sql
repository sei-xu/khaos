


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE SCHEMA IF NOT EXISTS "public";


ALTER SCHEMA "public" OWNER TO "pg_database_owner";


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE TYPE "public"."event_types" AS ENUM (
    'scheduled',
    'fixed',
    'routine'
);


ALTER TYPE "public"."event_types" OWNER TO "postgres";


COMMENT ON TYPE "public"."event_types" IS 'Enum distinguishing calendar allocation and execution layout patterns. Supported values:
- "scheduled": Flexible events that were explicitly assigned to a specific time slot on the calendar assigned to a task.
- "fixed": Rigid, unmovable time blocks (e.g., external appointments, flights, or hard commitments).
- "routine": Automated or recurring calendar patterns generated periodically from a routine template.';



CREATE TYPE "public"."moment_types" AS ENUM (
    'created',
    'due',
    'estimate',
    'status',
    'started',
    'stopped',
    'scheduled',
    'target',
    'note',
    'priority',
    'definition',
    'today',
    'notToday',
    'backlog',
    'deleted',
    'renamed',
    'moved',
    'item'
);


ALTER TYPE "public"."moment_types" OWNER TO "postgres";


COMMENT ON TYPE "public"."moment_types" IS 'Enum defining valid types of life cycle events, state snapshots, and metric logs for the moments table. Supported values:
- "created": When an execution entity (project, section, task, event) is first instantiated in the system.
- "due": Hard deadline modifications, shifts, or updates (critical for tracking procrastination or delays).
- "estimate": Revisions, additions, or changes to the estimated execution time required for a task.
- "status": Workflow state transitions (e.g., changing from "pending" to "completed").
- "started": Dispatched automatically when a task log tracking session begins (starts counting time).
- "stopped": Dispatched automatically when an active task log is paused or finished (closes a time slot).
- "scheduled": Calendar allocation events or time block adjustments on the agenda.
- "target": Modifications to target dates.
- "note": Pure qualitative user text reflection or interaction notes (core source for behavioral analysis).
- "priority": Operational urgency or critical-level adjustments (e.g., scaling from medium to urgent).
- "definition": Structural edits, scope reformulations, or core textual redefinitions of an entity.
- "today"/"notToday": The user explicitly marking a task "for"/"not for" a given day (the star toggle), value holding that date.
- "backlog": A task entering or leaving the global backlog_rank queue (NULL <-> non-NULL transition only).
- "deleted": The soft-delete transition (deleted_at NULL -> non-NULL) on a task, section, or project.
- "renamed": The name column changing on a task, section, project, or routine.
- "moved": A task reparented to a different section, or a section to a different project.
- "item": A task_items checklist row created, or its done flag toggled — logged against the parent task.';



CREATE TYPE "public"."place_kinds" AS ENUM (
    'home',
    'work',
    'client',
    'other'
);


ALTER TYPE "public"."place_kinds" OWNER TO "postgres";


COMMENT ON TYPE "public"."place_kinds" IS 'What a place is for. ''work'' can point at field_id/project_id to tie a workspace to the hierarchy it serves (covers "locais de trabalho").';



CREATE TYPE "public"."priority" AS ENUM (
    'urgent',
    'high',
    'medium',
    'low'
);


ALTER TYPE "public"."priority" OWNER TO "postgres";


COMMENT ON TYPE "public"."priority" IS 'Enum mapping strict operational urgency and execution importance for tasks and projects. Supported values:
- "urgent": Immediate action required; critical blockers or hard deadlines that disrupt the entire workflow if ignored.
- "high": High-priority initiatives that yield significant impact and should be tackled as soon as urgent slots are cleared.
- "medium": Standard operational tasks representing routine work, sustainable progress, or baseline commitments.
- "low": Minor or flexible improvements, nice-to-have adjustments, or backlog items with no strict timeline constraints.';



CREATE TYPE "public"."status" AS ENUM (
    'planning',
    'todo',
    'in_progress',
    'in_review',
    'done',
    'paused',
    'cancelled',
    'waiting'
);


ALTER TYPE "public"."status" OWNER TO "postgres";


COMMENT ON TYPE "public"."status" IS 'Global lifecycle state machine. Values:
- planning: Initiative or item is being structured/drafted (concept phase).
- todo: Ready to be tackled but active work has not started yet.
- in_progress: Active work is currently happening.
- in_review: Waiting for external validation, feedback, or approval.
- done: Completed successfully.
- paused: Temporarily halted or put on hold.
- cancelled: Aborted, no longer needed or pursued.
- waiting: Blocked because another entity or dependent step needs to be completed first.';



CREATE TYPE "public"."transport_modes" AS ENUM (
    'walk',
    'bike',
    'transit',
    'drive',
    'rideshare',
    'remote'
);


ALTER TYPE "public"."transport_modes" OWNER TO "postgres";


COMMENT ON TYPE "public"."transport_modes" IS 'How a leg between two places is (or would be) travelled. ''remote'' means the event has a place but no travel is computed for it (e.g. a videocall with a physical fallback address).';



CREATE OR REPLACE FUNCTION "public"."check_and_unlock_next_sections"("p_previous_section_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
declare
  r_next record;
  v_pending_count integer;
begin
  for r_next in 
    SELECT ss.section_next 
    FROM public.sections_sequence ss
    JOIN public.sections s ON s.id = ss.section_next
    WHERE ss.section_previous = p_previous_section_id AND s.status = 'waiting'
  loop
    
    SELECT count(*)
    INTO v_pending_count
    FROM public.sections_sequence ss_check
    JOIN public.sections s_check ON s_check.id = ss_check.section_previous
    WHERE ss_check.section_next = r_next.section_next
      AND s_check.status NOT IN ('done', 'cancelled')
      AND s_check.deleted_at IS NULL;
      
    if v_pending_count = 0 then
      UPDATE public.sections
      SET status = 'todo'
      WHERE id = r_next.section_next;
    end if;
    
  end loop;
end;
$$;


ALTER FUNCTION "public"."check_and_unlock_next_sections"("p_previous_section_id" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."check_and_unlock_next_sections"("p_previous_section_id" "uuid") IS 'Core engine for container-level sequence progression. Evaluates sections downstream from a completed/altered section, promoting sequential elements from waiting to todo when clear pathways open up.';



CREATE OR REPLACE FUNCTION "public"."check_and_unlock_next_tasks"("p_previous_task_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
declare
  r_next record;
  v_pending_count integer;
begin
  for r_next in 
    SELECT ts.task_next 
    FROM public.tasks_sequence ts
    JOIN public.tasks t ON t.id = ts.task_next
    WHERE ts.task_previous = p_previous_task_id AND t.status = 'waiting'
  loop
    
    SELECT count(*)
    INTO v_pending_count
    FROM public.tasks_sequence ts_check
    JOIN public.tasks t_check ON t_check.id = ts_check.task_previous
    WHERE ts_check.task_next = r_next.task_next
      AND t_check.status NOT IN ('done', 'cancelled')
      AND t_check.deleted_at IS NULL;
      
    if v_pending_count = 0 then
      UPDATE public.tasks
      SET status = 'todo'
      WHERE id = r_next.task_next;
    end if;
    
  end loop;
end;
$$;


ALTER FUNCTION "public"."check_and_unlock_next_tasks"("p_previous_task_id" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."check_and_unlock_next_tasks"("p_previous_task_id" "uuid") IS 'Core engine for task sequence progression. Re-evaluates tasks downstream from the specified ID that are in a waiting state, shifting them to todo if all prior sequence links are resolved, skipped, or logically deleted.';



CREATE OR REPLACE FUNCTION "public"."insert_moment"("p_entity_column" "text", "p_entity_id" "uuid", "p_moment_type" "public"."moment_types", "p_value" "text" DEFAULT NULL::"text", "p_note" "text" DEFAULT NULL::"text", "p_previous_value" "text" DEFAULT NULL::"text") RETURNS "void"
    LANGUAGE "plpgsql"
    AS $_$
begin
  if p_entity_column not in ('project_id', 'section_id', 'task_id', 'event_id', 'routine_id') then
    raise exception 'insert_moment: invalid entity column "%"', p_entity_column;
  end if;

  execute format(
    'insert into moments (%I, moment_type, value, moment_note, previous_value) values ($1, $2, $3, $4, $5)',
    p_entity_column
  ) using p_entity_id, p_moment_type, p_value, p_note, p_previous_value;
end;
$_$;


ALTER FUNCTION "public"."insert_moment"("p_entity_column" "text", "p_entity_id" "uuid", "p_moment_type" "public"."moment_types", "p_value" "text", "p_note" "text", "p_previous_value" "text") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."insert_moment"("p_entity_column" "text", "p_entity_id" "uuid", "p_moment_type" "public"."moment_types", "p_value" "text", "p_note" "text", "p_previous_value" "text") IS 'A core utility function designed to dynamically insert records into the "moments" table. 

It abstracts the exclusive relationship constraint of the schema by accepting the target entity column name ("project_id", "section_id", "task_id", or "event_id") as a parameter and validating it against an explicit whitelist. Using dynamic SQL execution, it programmatically assigns the UUID to the correct entity column while ensuring all other entity foreign keys default to NULL, guaranteeing data integrity. 

Parameters:
- p_entity_column: Whitelisted column name representing the linked entity.
- p_entity_id: The UUID of the specific project, section, task, or event.
- p_moment_type: The enum metric or lifestyle aspect being logged.
- p_value: The new state value (the "to" state).
- p_note: Optional qualitative contextual notes.
- p_previous_value: The state value prior to the change (the "from" state).';



CREATE OR REPLACE FUNCTION "public"."moment_entity_column"("p_table" "text") RETURNS "text"
    LANGUAGE "sql" IMMUTABLE
    AS $$
  select case p_table
    when 'projects' then 'project_id'
    when 'sections' then 'section_id'
    when 'tasks'    then 'task_id'
    when 'routines' then 'routine_id'
  end;
$$;


ALTER FUNCTION "public"."moment_entity_column"("p_table" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."rls_auto_enable"() RETURNS "event_trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'pg_catalog'
    AS $$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$$;


ALTER FUNCTION "public"."rls_auto_enable"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."task_logs" (
    "duration" "tstzrange" DEFAULT "tstzrange"("now"(), NULL::timestamp with time zone, '[)'::"text"),
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "task_id" "uuid",
    "note" "text",
    "project_id" "uuid"
);


ALTER TABLE "public"."task_logs" OWNER TO "postgres";


COMMENT ON TABLE "public"."task_logs" IS 'Log of task execution';



COMMENT ON COLUMN "public"."task_logs"."duration" IS 'Start and end time';



COMMENT ON COLUMN "public"."task_logs"."note" IS 'Free-text description of the work, for a log not tied to a task (e.g. hours worked on a job or client outside the task hierarchy). Leave null when task_id is set — the task already describes the work.';



COMMENT ON COLUMN "public"."task_logs"."project_id" IS 'Optional project this log belongs to, for a log not tied to a task. Leave null when task_id is set — the task''s project already applies.';



CREATE OR REPLACE FUNCTION "public"."stop_active_task"() RETURNS SETOF "public"."task_logs"
    LANGUAGE "plpgsql"
    AS $$BEGIN
  -- Update the active task log, set upper bound to now(), and return the full row
  RETURN QUERY
  UPDATE task_logs
  SET duration = tstzrange(lower(duration), now(), '[)')
  WHERE upper_inf(duration) = true
  RETURNING *;
END;$$;


ALTER FUNCTION "public"."stop_active_task"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_fn_project_delete_cascade"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    IF OLD.deleted_at IS DISTINCT FROM NEW.deleted_at AND NEW.deleted_at IS NOT NULL THEN
        -- Atualiza seções filhas
        UPDATE public.sections
        SET deleted_at = NEW.deleted_at
        WHERE project_id = NEW.id AND deleted_at IS NULL;
        
        -- Atualiza eventos filhos diretamente ligados ao projeto
        UPDATE public.events
        SET deleted_at = NEW.deleted_at
        WHERE project_id = NEW.id AND deleted_at IS NULL;
    END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trg_fn_project_delete_cascade"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_fn_section_delete_cascade"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    IF OLD.deleted_at IS DISTINCT FROM NEW.deleted_at AND NEW.deleted_at IS NOT NULL THEN
        UPDATE public.tasks
        SET deleted_at = NEW.deleted_at
        WHERE section_id = NEW.id AND deleted_at IS NULL;
    END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trg_fn_section_delete_cascade"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_fn_stop_and_start_task_log"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  -- Close any existing active task log by setting its upper bound to now()
  UPDATE task_logs
  SET duration = tstzrange(lower(duration), now(), '[)')
  WHERE upper_inf(duration) = true;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trg_fn_stop_and_start_task_log"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_fn_task_delete_cascade"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    IF OLD.deleted_at IS DISTINCT FROM NEW.deleted_at AND NEW.deleted_at IS NOT NULL THEN
        UPDATE public.events
        SET deleted_at = NEW.deleted_at
        WHERE task_id = NEW.id AND deleted_at IS NULL;
    END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trg_fn_task_delete_cascade"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_moment_created"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  perform insert_moment(moment_entity_column(TG_TABLE_NAME), NEW.id, 'created');
  return NEW;
end;
$$;


ALTER FUNCTION "public"."trg_moment_created"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_moment_due"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if old.due is distinct from new.due then
    perform insert_moment(moment_entity_column(TG_TABLE_NAME), new.id, 'due', new.due::text, null, old.due::text);
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."trg_moment_due"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_moment_due"() IS 'Trigger function that intercepts changes to the "due" column (deadlines). If the value shifts, it invokes insert_moment() to log the transition, storing the old deadline as previous_value and the new deadline as value.';



CREATE OR REPLACE FUNCTION "public"."trg_moment_estimate"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if old.estimate is distinct from new.estimate and new.estimate is not null then
    perform insert_moment('task_id', new.id, 'estimate', new.estimate::text, null, old.estimate::text);
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."trg_moment_estimate"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_moment_estimate"() IS 'Trigger function restricted to task effort changes. It tracks modifications to the "estimate" column, forwarding both the prior estimation (previous_value) and the new time estimation (value) to the moments log, ignoring null-value overrides.';



CREATE OR REPLACE FUNCTION "public"."trg_moment_priority"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if old.priority is distinct from new.priority then
    perform insert_moment(moment_entity_column(TG_TABLE_NAME), new.id, 'priority', new.priority::text, null, old.priority::text);
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."trg_moment_priority"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_moment_priority"() IS 'Trigger function that monitors priority classification shifts across entities. It leverages moment_entity_column() to dynamically identify the parent table context and records the strict urgency transition from previous_value to value.';



CREATE OR REPLACE FUNCTION "public"."trg_moment_active_routines"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if old.active is distinct from new.active then
    perform insert_moment(
      'routine_id', new.id, 'status',
      case when new.active then 'active' else 'paused' end,
      null,
      case when old.active then 'active' else 'paused' end
    );
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."trg_moment_active_routines"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_moment_active_routines"() IS 'Logs a status moment (active/paused) when routines.active toggles — routines has no status column of its own, so active is its lifecycle state.';



CREATE OR REPLACE FUNCTION "public"."trg_moment_backlog"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if (old.backlog_rank is null) is distinct from (new.backlog_rank is null) then
    perform insert_moment('task_id', new.id, 'backlog', new.backlog_rank::text, null, old.backlog_rank::text);
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."trg_moment_backlog"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_moment_backlog"() IS 'Trigger function that logs entering/leaving the backlog queue. Fires only when backlog_rank crosses the NULL boundary (joined or left the queue), not on every reorder, so dragging a task within the queue stays silent in the moments ledger.';



CREATE OR REPLACE FUNCTION "public"."trg_moment_deleted"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if old.deleted_at is null and new.deleted_at is not null then
    perform insert_moment(moment_entity_column(TG_TABLE_NAME), new.id, 'deleted', new.deleted_at::text);
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."trg_moment_deleted"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_moment_deleted"() IS 'Logs a deleted moment on the soft-delete transition (deleted_at NULL -> non-NULL) only — re-saving an already-deleted row, or clearing deleted_at, does not re-fire this.';



CREATE OR REPLACE FUNCTION "public"."trg_moment_item"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if new.task_id is null then
    return new;
  end if;

  if TG_OP = 'INSERT' then
    perform insert_moment('task_id', new.task_id, 'item', new.done::text);
  elsif old.done is distinct from new.done then
    perform insert_moment('task_id', new.task_id, 'item', new.done::text, null, old.done::text);
  end if;

  return new;
end;
$$;


ALTER FUNCTION "public"."trg_moment_item"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_moment_item"() IS 'Logs an item moment against the parent task when a checklist item is created or its done flag toggles (not on description/order edits).';



CREATE OR REPLACE FUNCTION "public"."trg_moment_moved"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if TG_TABLE_NAME = 'tasks' then
    if old.section_id is distinct from new.section_id then
      perform insert_moment('task_id', new.id, 'moved', new.section_id::text, null, old.section_id::text);
    end if;
  elsif TG_TABLE_NAME = 'sections' then
    if old.project_id is distinct from new.project_id then
      perform insert_moment('section_id', new.id, 'moved', new.project_id::text, null, old.project_id::text);
    end if;
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."trg_moment_moved"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_moment_moved"() IS 'Logs a moved moment when a task is reparented to a different section, or a section to a different project (value/previous_value hold the new/old parent id as text).';



CREATE OR REPLACE FUNCTION "public"."trg_moment_renamed"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if old.name is distinct from new.name then
    perform insert_moment(moment_entity_column(TG_TABLE_NAME), new.id, 'renamed', new.name, null, old.name);
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."trg_moment_renamed"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_moment_renamed"() IS 'Trigger function shared by tasks/sections/projects/routines: logs a renamed moment with the old name as previous_value and the new name as value.';



CREATE OR REPLACE FUNCTION "public"."trg_moment_scheduled"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
declare
  v_column text;
  v_entity_id uuid;
  v_previous text;
begin
  if TG_OP = 'INSERT' or (old.duration is distinct from new.duration) then
    if new.task_id is not null then
      v_column := 'task_id';
      v_entity_id := new.task_id;
    elsif new.project_id is not null then
      v_column := 'project_id';
      v_entity_id := new.project_id;
    else
      v_column := 'event_id';
      v_entity_id := new.id;
    end if;

    v_previous := case when TG_OP = 'UPDATE' then lower(old.duration)::text else null end;

    perform insert_moment(v_column, v_entity_id, 'scheduled', lower(new.duration)::text, null, v_previous);
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."trg_moment_scheduled"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_moment_scheduled"() IS 'Advanced trigger function operating on INSERT and UPDATE events if an entity is scheduled. It evaluates duration modifications, automatically resolves the context priority (task_id, project_id, or event_id), and records time block allocations. For updates, it captures the lower bound of the prior duration range as previous_value alongside the new lower bound duration as value.';



CREATE OR REPLACE FUNCTION "public"."trg_google_sync_dirty"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if TG_OP = 'INSERT' then
    if new.event_type in ('fixed', 'routine') then
      new.sync_dirty := true;
    end if;
    return new;
  end if;

  if new.event_type in ('fixed', 'routine') or old.event_type in ('fixed', 'routine') then
    if old.name is distinct from new.name
      or old.duration is distinct from new.duration
      or old.deleted_at is distinct from new.deleted_at
      or old.event_type is distinct from new.event_type
      or old.place_id is distinct from new.place_id
      or old.location_text is distinct from new.location_text
    then
      new.sync_dirty := true;
    end if;
  end if;

  return new;
end;
$$;


ALTER FUNCTION "public"."trg_google_sync_dirty"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_google_sync_dirty"() IS 'Marks a row sync_dirty when it is (or just stopped being) event_type IN (''fixed'',''routine'') and a user-visible column changed (name, duration, deleted_at, event_type, place_id, location_text). A transition away from fixed/routine is flagged so google-calendar-sync deletes the Google-side event; the reverse transition is flagged so it creates one. Never fires for rows that are, and remain, ''scheduled''.';



CREATE OR REPLACE FUNCTION "public"."trg_place_soft_delete_cleanup"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  update "public"."events" set "place_id" = null, "location_text" = old."address" where "place_id" = old.id;
  update "public"."tasks" set "place_id" = null where "place_id" = old.id;
  update "public"."travel_settings" set "home_place_id" = null where "home_place_id" = old.id;
  return new;
end;
$$;


ALTER FUNCTION "public"."trg_place_soft_delete_cleanup"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_place_soft_delete_cleanup"() IS 'On a place soft-delete, downgrades every events.place_id that pointed at it to location_text = that place''s address (or to no location at all when the place had none), and nulls tasks.place_id/travel_settings.home_place_id that pointed at it — the dangling reference never outlives the delete, and an address-bearing event keeps its address as free text instead of losing it.';


CREATE OR REPLACE FUNCTION "public"."trg_routine_deactivated"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if old.active and not new.active then
    -- Deactivated: drop every not-yet-started generated occurrence and free
    -- its slot (routine_day := null) -- nothing should regenerate it, but a
    -- future reactivation must be free to replan the same day.
    update "public"."events"
       set deleted_at = now(),
           routine_day = null
     where routine_id = new.id
       and event_type = 'routine'
       and deleted_at is null
       and lower(duration) > now();
  elsif new.active
    and (old.frequency is distinct from new.frequency
      or old.preferred_time is distinct from new.preferred_time
      or old.estimate is distinct from new.estimate)
  then
    -- Definition changed: drop the not-yet-started occurrences laid out by
    -- the old definition and free their slots so the next materialization
    -- regenerates them from the new definition. Rows that carry a habit
    -- outcome (routine_status) or that a Google pull already promoted to
    -- 'fixed' are the user's own and are kept.
    update "public"."events"
       set deleted_at = now(),
           routine_day = null
     where routine_id = new.id
       and event_type = 'routine'
       and routine_status is null
       and deleted_at is null
       and lower(duration) > now();
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."trg_routine_deactivated"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_routine_deactivated"() IS 'On routines.active true->false, soft-deletes this routine''s not-yet-started generated occurrences (lower(duration) > now()) and clears routine_day so the slot is free to be replanned. On an edit of an active routine''s frequency, preferred_time or estimate, does the same to the not-yet-started occurrences that have no routine_status and are still event_type=''routine'' (promoted/marked rows are kept) so the next materialization regenerates them from the new definition. Past/in-progress occurrences are preserved — Khaos keeps history instead of erasing it. Reactivating does not restore them; the generator produces new ones going forward. Contrast with a soft-delete from elsewhere (events API, Google pull of a cancelled event): those leave routine_day set, so the slot stays claimed and materialize.ts never refills it — that is how the owner''s own cancellation of a single day is distinguished from this trigger''s "please regenerate" delete.';



CREATE OR REPLACE FUNCTION "public"."trg_routine_fields_propagated"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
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


ALTER FUNCTION "public"."trg_routine_fields_propagated"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_routine_fields_propagated"() IS 'On routines.name, field_id or task_id changing, copies the changed value(s) to this routine''s not-yet-started, live (not soft-deleted) event_type=''routine'' occurrences — in place, keeping routine_day, routine_status and the occurrence itself, unlike trg_routine_deactivated''s drop-and-regenerate. A rename is picked up by trg_google_sync_dirty, so the Google side gets a PATCH.';



CREATE OR REPLACE FUNCTION "public"."google_calendar_status"() RETURNS TABLE("connected" boolean, "calendar_id" "text", "last_sync_at" timestamp with time zone, "last_error" "text")
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
    select
        (refresh_token is not null) as connected,
        calendar_id,
        last_sync_at,
        last_error
    from public.google_calendar_account
    where id = true
    union all
    select false, null, null, null
    where not exists (select 1 from public.google_calendar_account where id = true)
    limit 1;
$$;


ALTER FUNCTION "public"."google_calendar_status"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."google_calendar_status"() IS 'Browser-safe projection of google_calendar_account: whether an account is connected, which calendar, and the last sync''s outcome. Never returns refresh_token/access_token/sync_token. SECURITY DEFINER to read past the account table''s policy-less RLS.';



CREATE OR REPLACE FUNCTION "public"."trg_moment_started"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  -- Se o log for ativo (sem data de fim) e houver uma tarefa associada
  if upper_inf(NEW.duration) and NEW.task_id is not null then
    -- 1. Mantém o comportamento original de registrar o momento
    perform insert_moment('task_id', NEW.task_id, 'started', lower(NEW.duration)::text);
    
    -- 2. Altera o status da tarefa para 'in_progress' se já não for
    UPDATE public.tasks
    SET status = 'in_progress'::public.status
    WHERE id = NEW.task_id 
      AND status IS DISTINCT FROM 'in_progress'::public.status;
  end if;
  return NEW;
end;
$$;


ALTER FUNCTION "public"."trg_moment_started"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_moment_status"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if old.status is distinct from new.status then
    perform insert_moment(moment_entity_column(TG_TABLE_NAME), new.id, 'status', new.status::text, null, old.status::text);
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."trg_moment_status"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_moment_status"() IS 'Trigger function handling lifecycle status changes. Whenever a state transition occurs (e.g., pending to completed), it dynamically pushes the full migration path (old state as previous_value, new state as value) into the moments ledger.';



CREATE OR REPLACE FUNCTION "public"."trg_moment_stopped"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if upper_inf(OLD.duration) and not upper_inf(NEW.duration) and NEW.task_id is not null then
    perform insert_moment('task_id', NEW.task_id, 'stopped', upper(NEW.duration)::text);
  end if;
  return NEW;
end;
$$;


ALTER FUNCTION "public"."trg_moment_stopped"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_moment_target"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if old.target is distinct from new.target then
    perform insert_moment(moment_entity_column(TG_TABLE_NAME), new.id, 'target', new.target::text, null, old.target::text);
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."trg_moment_target"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_moment_target"() IS 'Trigger function focused on soft targets, target metrics, or flexible completion goal dates. It catches modifications and writes a timeline audit entry capturing the old goal (previous_value) alongside the newly established target (value).';



CREATE OR REPLACE FUNCTION "public"."trg_reopen_project_on_section_add"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
declare
  v_project_status public.status;
begin
  if NEW.project_id is null then
    return NEW;
  end if;

  if TG_OP = 'UPDATE' and OLD.project_id is not distinct from NEW.project_id then
    return NEW;
  end if;

  select status into v_project_status
  from public.projects
  where id = NEW.project_id;

  if v_project_status = 'cancelled' then
    raise exception 'Cannot add a section to a cancelled project';
  elsif v_project_status = 'done' then
    update public.projects
    set status = 'in_progress'
    where id = NEW.project_id;
  end if;

  return NEW;
end;
$$;


ALTER FUNCTION "public"."trg_reopen_project_on_section_add"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_reopen_project_on_section_add"() IS 'Guards sections being (re)assigned to a project: blocks the move into a cancelled project and reopens a done project back to in_progress.';



CREATE OR REPLACE FUNCTION "public"."trg_reopen_section_on_task_add"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
declare
  v_section_status public.status;
begin
  if NEW.section_id is null then
    return NEW;
  end if;

  if TG_OP = 'UPDATE' and OLD.section_id is not distinct from NEW.section_id then
    return NEW;
  end if;

  select status into v_section_status
  from public.sections
  where id = NEW.section_id;

  if v_section_status = 'cancelled' then
    raise exception 'Cannot add a task to a cancelled section';
  elsif v_section_status = 'done' then
    update public.sections
    set status = 'in_progress'
    where id = NEW.section_id;
  end if;

  return NEW;
end;
$$;


ALTER FUNCTION "public"."trg_reopen_section_on_task_add"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_reopen_section_on_task_add"() IS 'Guards tasks being (re)assigned to a section: blocks the move into a cancelled section and reopens a done section back to in_progress.';



CREATE OR REPLACE FUNCTION "public"."trg_section_sequence_unlock_next"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if TG_OP = 'DELETE' then
    PERFORM public.check_and_unlock_next_sections(OLD.section_previous);
    return OLD;
  end if;

  if TG_OP = 'UPDATE' then
    if OLD.section_previous IS DISTINCT FROM NEW.section_previous or OLD.section_next IS DISTINCT FROM NEW.section_next then
      PERFORM public.check_and_unlock_next_sections(OLD.section_previous);
    end if;
    return NEW;
  end if;

  return null;
end;
$$;


ALTER FUNCTION "public"."trg_section_sequence_unlock_next"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_section_sequence_unlock_next"() IS 'Internal trigger function tracking layout changes or map cleanups within the sections sequence connections table.';



CREATE OR REPLACE FUNCTION "public"."trg_sections_unlock_next"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if (OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'done') OR
     (OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL) OR
     (OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'cancelled') then
     
    PERFORM public.check_and_unlock_next_sections(NEW.id);
  end if;
  
  return NEW;
end;
$$;


ALTER FUNCTION "public"."trg_sections_unlock_next"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_sections_unlock_next"() IS 'Internal trigger function mapping lifecycle transitions on structural sections (done, cancelled, or deleted) to evaluate layout sequence shifts.';



CREATE OR REPLACE FUNCTION "public"."trg_sequence_unlock_next"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if TG_OP = 'DELETE' then
    PERFORM public.check_and_unlock_next_tasks(OLD.task_previous);
    return OLD;
  end if;

  if TG_OP = 'UPDATE' then
    if OLD.task_previous IS DISTINCT FROM NEW.task_previous or OLD.task_next IS DISTINCT FROM NEW.task_next then
      PERFORM public.check_and_unlock_next_tasks(OLD.task_previous);
    end if;
    return NEW;
  end if;

  return null;
end;
$$;


ALTER FUNCTION "public"."trg_sequence_unlock_next"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_sequence_unlock_next"() IS 'Internal trigger function tracking changes to the structural layout mapping rows within the tasks sequence link schema.';



CREATE OR REPLACE FUNCTION "public"."trg_status_waiting_section"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  -- Quando uma sequência de seções é criada, a próxima seção entra em modo 'waiting'
  UPDATE public.sections
  SET status = 'waiting'::public.status -- Ajuste para o nome real do seu enum de status
  WHERE id = NEW.section_next
    AND status != 'waiting'::public.status;
    
  return NEW;
end;
$$;


ALTER FUNCTION "public"."trg_status_waiting_section"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_status_waiting_section"() IS 'Automated workflow function that immediately flags a sequential section as "waiting" as soon as it is linked as a next step in sections_sequence.';



CREATE OR REPLACE FUNCTION "public"."trg_status_waiting_task"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  -- Quando um vínculo de sequência é criado, a próxima task entra em modo 'waiting'
  UPDATE public.tasks
  SET status = 'waiting'::public.status -- Ajuste para o nome real do seu enum de status, se aplicável
  WHERE id = NEW.task_next
    AND status != 'waiting'::public.status; -- Evita updates desnecessários
    
  return NEW;
end;
$$;


ALTER FUNCTION "public"."trg_status_waiting_task"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_status_waiting_task"() IS 'Automated workflow function that immediately flags a sequential task as "waiting" as soon as it is linked as a next step in tasks_sequence.';



CREATE OR REPLACE FUNCTION "public"."trg_status_waiting_to_todo_section"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
declare
  r_next record;
  v_pending_count integer;
begin
  if OLD.status is distinct from NEW.status and NEW.status = 'done' then
    
    for r_next in 
      SELECT ss.section_next 
      FROM public.sections_sequence ss
      JOIN public.sections s ON s.id = ss.section_next
      WHERE ss.section_previous = NEW.id AND s.status = 'waiting'
    loop
      
      SELECT count(*)
      INTO v_pending_count
      FROM public.sections_sequence ss_check
      JOIN public.sections s_check ON s_check.id = ss_check.section_previous
      WHERE ss_check.section_next = r_next.section_next
       AND s_check.status != 'done';
        
      if v_pending_count = 0 then
        UPDATE public.sections
        SET status = 'todo'
        WHERE id = r_next.section_next;
      end if;
      
    end loop;
  end if;
  
  return NEW;
end;
$$;


ALTER FUNCTION "public"."trg_status_waiting_to_todo_section"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_status_waiting_to_todo_section"() IS 'Pipeline function that checks sections_sequence when a section goes "done", unlocking subsequent sections from waiting to todo once all barriers are cleared.';



CREATE OR REPLACE FUNCTION "public"."trg_status_waiting_to_todo_task"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
declare
  r_next record;
  v_pending_count integer;
begin
  if OLD.status is distinct from NEW.status and NEW.status = 'done' then
    
    for r_next in 
      SELECT ts.task_next 
      FROM public.tasks_sequence ts
      JOIN public.tasks t ON t.id = ts.task_next
      WHERE ts.task_previous = NEW.id AND t.status = 'waiting'
    loop
      
      SELECT count(*)
      INTO v_pending_count
      FROM public.tasks_sequence ts_check
      JOIN public.tasks t_check ON t_check.id = ts_check.task_previous
      WHERE ts_check.task_next = r_next.task_next
        AND t_check.status != 'done';
        
      if v_pending_count = 0 then
        UPDATE public.tasks
        SET status = 'todo'
        WHERE id = r_next.task_next;
      end if;
      
    end loop;
  end if;
  
  return NEW;
end;
$$;


ALTER FUNCTION "public"."trg_status_waiting_to_todo_task"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_status_waiting_to_todo_task"() IS 'Pipeline function that checks tasks_sequence when a task goes "done", unlocking subsequent tasks from waiting to todo once all barriers are cleared.';



CREATE OR REPLACE FUNCTION "public"."trg_tasks_unlock_next"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if (OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'done') OR
     (OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL) OR
     (OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'cancelled') then
     
    PERFORM public.check_and_unlock_next_tasks(NEW.id);
  end if;
  
  return NEW;
end;
$$;


ALTER FUNCTION "public"."trg_tasks_unlock_next"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."trg_tasks_unlock_next"() IS 'Internal trigger function mapping lifecycle transitions on tasks (done, cancelled, or deleted) to evaluate sequence clearing for downstream items.';



CREATE OR REPLACE FUNCTION "public"."trigger_update_sections_status"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    -- Evita rodar o código se o status não mudou
    IF (OLD.status IS NOT DISTINCT FROM NEW.status) THEN
        RETURN NEW;
    END IF;

    -- Regra 1: Done ou Cancelled
    IF NEW.status IN ('done', 'cancelled') THEN
        UPDATE sections
        SET status = 'cancelled'
        WHERE project_id = NEW.id 
          AND status NOT IN ('done', 'cancelled');

    -- Regra 2: Planning -> Todo
    ELSIF OLD.status = 'planning' AND NEW.status = 'todo' THEN
        UPDATE sections
        SET status = 'todo'
        WHERE project_id = NEW.id 
          AND status = 'planning';

    -- Regra 3: Qualquer outro status (ex: '*' -> paused)
    ELSE
        UPDATE sections
        SET status = NEW.status
        WHERE project_id = NEW.id 
          AND status NOT IN ('done', 'cancelled', NEW.status);
    END IF;

    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trigger_update_sections_status"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trigger_update_task_items_status"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    IF (NEW.status = 'done') AND (OLD.status IS DISTINCT FROM NEW.status) THEN
        UPDATE task_items
        SET done = TRUE
        WHERE task_id = NEW.id;
    END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trigger_update_task_items_status"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trigger_update_tasks_status"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    IF (OLD.status IS NOT DISTINCT FROM NEW.status) THEN
        RETURN NEW;
    END IF;

    -- Regra 1: Done ou Cancelled
    IF NEW.status IN ('done', 'cancelled') THEN
        UPDATE tasks
        SET status = 'cancelled'
        WHERE section_id = NEW.id 
          AND status NOT IN ('done', 'cancelled');

    -- Regra 2: Planning -> Todo
    ELSIF OLD.status = 'planning' AND NEW.status = 'todo' THEN
        UPDATE tasks
        SET status = 'todo'
        WHERE section_id = NEW.id 
          AND status = 'planning';

    -- Regra 3: Qualquer outro status (ex: '*' -> paused)
    ELSE
        UPDATE tasks
        SET status = NEW.status
        WHERE section_id = NEW.id 
          AND status NOT IN ('done', 'cancelled', NEW.status);
    END IF;

    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trigger_update_tasks_status"() OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."active_task_log" WITH ("security_invoker"='on') AS
 SELECT "id",
    "task_id",
    "duration"
   FROM "public"."task_logs"
  WHERE ("upper_inf"("duration") = true);


ALTER VIEW "public"."active_task_log" OWNER TO "postgres";


COMMENT ON VIEW "public"."active_task_log" IS 'A view capturing all currently active and ongoing task tracking execution segments (where upper bound of duration is infinity), which is expected to be only one.';



COMMENT ON COLUMN "public"."active_task_log"."id" IS 'Primary key (UUID) inherited from the parent task log record.';



COMMENT ON COLUMN "public"."active_task_log"."task_id" IS 'Foreign key referencing the specific task currently being executed and timed.';



COMMENT ON COLUMN "public"."active_task_log"."duration" IS 'The timestamp range (tstzrange) representing when this tracking session started. The upper bound is infinity, indicating active execution.';



CREATE TABLE IF NOT EXISTS "public"."assistant_nudges" (
    "last_moment_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."assistant_nudges" OWNER TO "postgres";


COMMENT ON TABLE "public"."assistant_nudges" IS 'Idempotency ledger so only one browser tab/instance runs the reactive nudge turn for a given batch of moments. Insert conflict on last_moment_id means another instance already claimed it.';



CREATE TABLE IF NOT EXISTS "public"."events" (
    "name" "text" NOT NULL,
    "event_type" "public"."event_types" NOT NULL,
    "recurrent" boolean DEFAULT false NOT NULL,
    "duration" "tstzrange",
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "task_id" "uuid",
    "project_id" "uuid",
    "field_id" "uuid",
    "routine_id" "uuid",
    "deleted_at" timestamp with time zone,
    "google_event_id" "text",
    "google_calendar_id" "text",
    "google_etag" "text",
    "google_synced_at" timestamp with time zone,
    "sync_dirty" boolean DEFAULT false NOT NULL,
    "routine_status" "text",
    "routine_day" "date",
    "place_id" "uuid",
    "location_text" "text",
    "transport_mode" "public"."transport_modes",
    "arrive_early_minutes" integer,
    "google_location" "text",
    CONSTRAINT "duration_must_be_bounded" CHECK (((NOT "lower_inf"("duration")) AND (NOT "upper_inf"("duration")) AND (NOT "isempty"("duration")))),
    CONSTRAINT "chk_routine_status_values" CHECK ((("routine_status" IS NULL) OR ("routine_status" = ANY (ARRAY['done'::"text", 'partial'::"text", 'skipped'::"text"])))),
    CONSTRAINT "chk_routine_status_only_on_routine" CHECK ((("routine_status" IS NULL) OR ("event_type" = 'routine'::"public"."event_types"))),
    CONSTRAINT "events_arrive_early_minutes_non_negative" CHECK ((("arrive_early_minutes" IS NULL) OR ("arrive_early_minutes" >= 0))),
    CONSTRAINT "events_place_id_location_text_exclusive" CHECK ((("place_id" IS NULL) OR ("location_text" IS NULL)))
);


ALTER TABLE "public"."events" OWNER TO "postgres";


COMMENT ON TABLE "public"."events" IS 'Stores calendar events, time blocks scheduled for tasks or routines.';



COMMENT ON COLUMN "public"."events"."google_event_id" IS 'Id of the paired event in Google Calendar. Null for events that have never been pushed/pulled. Only set on event_type = ''fixed'' rows.';



COMMENT ON COLUMN "public"."events"."google_calendar_id" IS 'Id of the Google Calendar the paired event lives in (see google_calendar_account.calendar_id).';



COMMENT ON COLUMN "public"."events"."google_etag" IS 'Last etag Google returned for this event. Compared against the etag on the next push/pull to detect a conflicting edit made on the Google side.';



COMMENT ON COLUMN "public"."events"."google_synced_at" IS 'Timestamp of the last successful push or pull for this event.';



COMMENT ON COLUMN "public"."events"."google_location" IS 'The Google Calendar event''s location as of the last push or pull. When it is set and Google no longer reports a location, the user deleted it there, so place_id/location_text are cleared.';



COMMENT ON COLUMN "public"."events"."sync_dirty" IS 'Set by trg_google_sync_dirty when a fixed or routine event needs to be pushed to Google (created, edited, deleted, or just became/stopped being fixed/routine). Cleared by the google-calendar-sync function once the push succeeds.';



COMMENT ON COLUMN "public"."events"."routine_status" IS 'Habit-tracking outcome for a routine occurrence (event_type=''routine''): done, partial, or skipped. Null for ungenerated/not-yet-reviewed occurrences and always null for scheduled/fixed events. Set by the user or assistant after the fact — never by the generator. A ''skipped'' Nx_week occurrence is what src/lib/routines/occurrences.ts reschedules as a makeup on a later free day that same (or the following) week.';



COMMENT ON COLUMN "public"."events"."routine_day" IS 'Local day (in the timezone the generator ran with) a routine occurrence was PLANNED for. Written only by the generator (src/lib/routines/materialize.ts), never by Google sync, so it stays put when a Google pull or 412 rewrites `duration` (including to another day). With routine_id it is the de-dup key (idx_events_routine_dedup). Null on events that were not produced by the generator.';



COMMENT ON COLUMN "public"."events"."name" IS 'Title or description of the event.';



COMMENT ON COLUMN "public"."events"."event_type" IS 'The category of the event. Must be one of the enum values: scheduled, fixed, routine.';



COMMENT ON COLUMN "public"."events"."recurrent" IS 'Boolean flag. True if the event is part of a recurring pattern or routine.';



COMMENT ON COLUMN "public"."events"."duration" IS 'The exact date and time range block for the event (tstzrange). Format example: "[2026-07-08 09:00:00-03, 2026-07-08 10:00:00-03]".';



COMMENT ON COLUMN "public"."events"."id" IS 'Primary key (UUID) of the event.';



COMMENT ON COLUMN "public"."events"."location" IS 'Free-text location/address. A non-empty value marks the event "external" for weather purposes (per-event temperature/rain in the digest and calendar, instead of just the day''s). Synced bidirectionally with Google Calendar''s own location field, restricted to event_type = ''fixed''.';



COMMENT ON COLUMN "public"."events"."task_id" IS 'Optional foreign key linking this event to a specific task.';



COMMENT ON COLUMN "public"."events"."project_id" IS 'Optional foreign key linking this event to a specific project.';



COMMENT ON COLUMN "public"."events"."field_id" IS 'Foreign key referencing the operational workspace/field this event belongs to.';



COMMENT ON COLUMN "public"."events"."routine_id" IS 'Optional foreign key linking this event to the recurring routine template that generated it.';



COMMENT ON COLUMN "public"."events"."deleted_at" IS 'Soft delete timestamptz. If not null, the event is archived/deleted.';



COMMENT ON COLUMN "public"."events"."place_id" IS 'Where this event happens, if it is a cataloged place. Independent of event_type, though only ''fixed'' events (external commitments) get travel legs computed in fase B.';



COMMENT ON COLUMN "public"."events"."location_text" IS 'Free-text address, used when a Google Calendar event carries a location that doesn''t match any cataloged place yet. Pushed/pulled with Google''s own ''location'' field (see google-calendar-sync).';



COMMENT ON COLUMN "public"."events"."transport_mode" IS 'How the user plans to get to/from this event. Null means unset — the assistant suggests one (suggest_transport_mode, fase C) instead of the app silently picking.';



COMMENT ON COLUMN "public"."events"."arrive_early_minutes" IS 'Per-event override of travel_settings.default_arrive_early_minutes — how much slack before the start the user wants to have already arrived.';



CREATE TABLE IF NOT EXISTS "public"."fields" (
    "name" "text" NOT NULL,
    "doc_reference" "text",
    "order" smallint NOT NULL,
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    CONSTRAINT "fields_order_check" CHECK (("order" > 0))
);


ALTER TABLE "public"."fields" OWNER TO "postgres";


COMMENT ON TABLE "public"."fields" IS 'Represents a domain or an area of interest that primarily groups and isolates projects.';



COMMENT ON COLUMN "public"."fields"."name" IS 'The human-readable name of the field. Used by the AI to identify contexts like "Art", "Coding", or "Personal".';



COMMENT ON COLUMN "public"."fields"."doc_reference" IS 'Optional URL pointing to external documentation, knowledge base, or reference materials related to this field.';



COMMENT ON COLUMN "public"."fields"."order" IS 'Display sort order priority (smallint) for rendering fields in the user interface.';



COMMENT ON COLUMN "public"."fields"."id" IS 'Primary key (UUID) unique identifier for the field.';



CREATE TABLE IF NOT EXISTS "public"."google_calendar_account" (
    "id" boolean DEFAULT true NOT NULL,
    "calendar_id" "text" DEFAULT 'primary'::"text" NOT NULL,
    "refresh_token" "text",
    "access_token" "text",
    "access_token_expires_at" timestamp with time zone,
    "sync_token" "text",
    "last_full_sync_at" timestamp with time zone,
    "last_sync_at" timestamp with time zone,
    "last_error" "text",
    "connected_at" timestamp with time zone,
    CONSTRAINT "google_calendar_account_singleton" CHECK ("id")
);


ALTER TABLE "public"."google_calendar_account" OWNER TO "postgres";


COMMENT ON TABLE "public"."google_calendar_account" IS 'Singleton row holding the OAuth refresh/access token and sync cursor for the one connected Google account. id is a boolean fixed to true so the table can hold at most one row. Written only by google-calendar-oauth (token exchange/refresh) and google-calendar-sync (sync_token, last_*). RLS on, no policies: not reachable with the anon key.';



COMMENT ON COLUMN "public"."google_calendar_account"."calendar_id" IS 'Google Calendar id synced against (v1 supports exactly one, default ''primary'').';



COMMENT ON COLUMN "public"."google_calendar_account"."refresh_token" IS 'OAuth refresh token. Never exposed outside the service-role Edge Functions; see google_calendar_status() for the browser-safe projection.';



COMMENT ON COLUMN "public"."google_calendar_account"."sync_token" IS 'Google Calendar API syncToken for incremental events.list pulls. Cleared (and a full sync re-run) when Google responds 410 fullSyncRequired.';



CREATE TABLE IF NOT EXISTS "public"."google_calendar_sync_log" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "ts" timestamp with time zone DEFAULT "now"() NOT NULL,
    "direction" "text" NOT NULL,
    "action" "text" NOT NULL,
    "event_id" "uuid",
    "google_event_id" "text",
    "detail" "text",
    CONSTRAINT "google_calendar_sync_log_action_check" CHECK (("action" = ANY (ARRAY['created'::"text", 'updated'::"text", 'deleted'::"text", 'skipped_echo'::"text", 'conflict'::"text", 'error'::"text"]))),
    CONSTRAINT "google_calendar_sync_log_direction_check" CHECK (("direction" = ANY (ARRAY['pull'::"text", 'push'::"text"])))
);


ALTER TABLE "public"."google_calendar_sync_log" OWNER TO "postgres";


COMMENT ON TABLE "public"."google_calendar_sync_log" IS 'Append-only trace of what each google-calendar-sync run did, for debugging a background job with no other visibility. Rows older than 30 days are pruned by the function on each run. RLS on, no policies: not reachable with the anon key.';



CREATE TABLE IF NOT EXISTS "public"."moment_tag_entities" (
    "moment_tag_id" "uuid",
    "project_id" "uuid",
    "section_id" "uuid",
    "task_id" "uuid",
    "event_id" "uuid",
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    CONSTRAINT "chk_single_entity" CHECK (("num_nonnulls"("project_id", "section_id", "task_id", "event_id") = 1))
);


ALTER TABLE "public"."moment_tag_entities" OWNER TO "postgres";


COMMENT ON TABLE "public"."moment_tag_entities" IS 'Many-to-many junction table that links a behavioral moment_tag to a specific project, section, task, or event. This allows the AI to stamp an active behavioral pattern directly onto an execution entity. Note: Exactly ONE entity foreign key must be populated per row.';



COMMENT ON COLUMN "public"."moment_tag_entities"."moment_tag_id" IS 'Foreign key referencing the parent behavioral/pattern tag.';



COMMENT ON COLUMN "public"."moment_tag_entities"."project_id" IS 'Optional foreign key linking this behavioral tag to a specific project. Must be null if section_id, task_id, or event_id is populated.';



COMMENT ON COLUMN "public"."moment_tag_entities"."section_id" IS 'Optional foreign key linking this behavioral tag to a specific section phase. Must be null if project_id, task_id, or event_id is populated.';



COMMENT ON COLUMN "public"."moment_tag_entities"."task_id" IS 'Optional foreign key linking this behavioral tag to a specific actionable task. Must be null if project_id, section_id, or event_id is populated.';



COMMENT ON COLUMN "public"."moment_tag_entities"."event_id" IS 'Optional foreign key linking this behavioral tag to a specific calendar event. Must be null if project_id, section_id, or task_id is populated.';



COMMENT ON COLUMN "public"."moment_tag_entities"."id" IS 'Primary key (UUID) for this tag relationship entry.';



CREATE TABLE IF NOT EXISTS "public"."moment_tags" (
    "name" "text" NOT NULL,
    "synonyms" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL
);


ALTER TABLE "public"."moment_tags" OWNER TO "postgres";


COMMENT ON TABLE "public"."moment_tags" IS 'AI-generated behavioral taxonomy derived from user interactions and moment_notes. Used by the AI to detect psychological, emotional, environmental, or systemic patterns and bottlenecks over time (e.g., identifying that the user tends to get sick during "review" phases, or predicting high delay risks when a deadline changes more than three times).';



COMMENT ON COLUMN "public"."moment_tags"."name" IS 'The unique behavioral pattern, friction point, or context state captured or recognized by the AI (e.g., "Sickness", "Procrastination Risk", "Scope Creep", "Review Burnout").';



COMMENT ON COLUMN "public"."moment_tags"."synonyms" IS 'Array of text mapping equivalent terms, feelings, or expressions (aliases) to help the AI perform flexible semantic analysis and detect the correct tone from the user text.';



COMMENT ON COLUMN "public"."moment_tags"."id" IS 'Primary key (UUID) for this behavioral/pattern tag.';



CREATE TABLE IF NOT EXISTS "public"."moments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid",
    "section_id" "uuid",
    "task_id" "uuid",
    "moment_type" "public"."moment_types" DEFAULT 'note'::"public"."moment_types" NOT NULL,
    "value" "text",
    "moment_note" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "previous_value" "text",
    "authored_by" "text" DEFAULT 'user'::"text" NOT NULL,
    "routine_id" "uuid",
    CONSTRAINT "chk_moments_authored_by" CHECK (("authored_by" = ANY (ARRAY['user'::"text", 'system'::"text", 'assistant'::"text", 'ai_backfill'::"text"]))),
    CONSTRAINT "chk_single_entity" CHECK (("num_nonnulls"("project_id", "section_id", "task_id", "routine_id") = 1))
);


ALTER TABLE "public"."moments" OWNER TO "postgres";


COMMENT ON TABLE "public"."moments" IS 'Historical timeline log tracking state changes, status updates, estimate modifications, notes, and lifecycle events. Note: Exactly ONE entity foreign key (project_id, section_id, task_id, or event_id) must be populated per record; all others must be NULL.';



COMMENT ON COLUMN "public"."moments"."id" IS 'Primary key (UUID) of the moment log.';



COMMENT ON COLUMN "public"."moments"."project_id" IS 'Linked project ID (UUID) if this log belongs to a project lifecycle. Must be NULL if section_id, task_id, or event_id is populated.';



COMMENT ON COLUMN "public"."moments"."section_id" IS 'Linked section ID (UUID) if this log belongs to a section. Must be NULL if project_id, task_id, or event_id is populated.';



COMMENT ON COLUMN "public"."moments"."task_id" IS 'Linked task ID (UUID) if this log belongs to a task lifecycle. Must be NULL if project_id, section_id, or event_id is populated.';



COMMENT ON COLUMN "public"."moments"."moment_type" IS 'The aspect being tracked (Enum: created, due, estimate, status, started, stopped, scheduled, target, note, priority, definition).';



COMMENT ON COLUMN "public"."moments"."value" IS 'The new state value saved at this moment (e.g., the string value of a new status or priority).';



COMMENT ON COLUMN "public"."moments"."moment_note" IS 'Optional text description or contextual note explaining the change.';



COMMENT ON COLUMN "public"."moments"."created_at" IS 'Timestamp when this log/moment was recorded.';



COMMENT ON COLUMN "public"."moments"."previous_value" IS 'The value prior to the change (the "from" state), alongside the "value" column which stores the new value (the "to" state). Null for moment_types that do not represent a field transition (e.g., created, note, definition).';



COMMENT ON COLUMN "public"."moments"."authored_by" IS 'Who supplied moment_note: user (typed by a person), system (app-generated boilerplate, e.g. a skipped note prompt), assistant (written directly by the LLM), or ai_backfill (inferred after the fact by the oversight agent from a diff, only when moment_note was still null).';



CREATE TABLE IF NOT EXISTS "public"."oversight_cursor" (
    "id" boolean DEFAULT true NOT NULL,
    "last_processed_at" timestamp with time zone DEFAULT '1970-01-01 00:00:00+00'::timestamp with time zone NOT NULL,
    CONSTRAINT "chk_oversight_cursor_singleton" CHECK ("id")
);


ALTER TABLE "public"."oversight_cursor" OWNER TO "postgres";


COMMENT ON TABLE "public"."oversight_cursor" IS 'Singleton watermark for the scheduled oversight-agent Edge Function: the latest moments.created_at it has already considered.';



CREATE TABLE IF NOT EXISTS "public"."oversight_notes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "summary" "text" NOT NULL,
    "entity_refs" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "severity" "text" DEFAULT 'low'::"text" NOT NULL,
    "window_start" timestamp with time zone NOT NULL,
    "window_end" timestamp with time zone NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "oversight_notes_severity_check" CHECK (("severity" = ANY (ARRAY['low'::"text", 'medium'::"text", 'high'::"text"])))
);


ALTER TABLE "public"."oversight_notes" OWNER TO "postgres";


COMMENT ON TABLE "public"."oversight_notes" IS 'Ephemeral, LLM-inferred commentary on batches of moments, produced by the scheduled oversight-agent Edge Function. Read via the recall_oversight_notes chat tool. An inference, not a source of truth.';



COMMENT ON COLUMN "public"."oversight_notes"."entity_refs" IS 'Entities the summary is about, e.g. [{"table": "tasks", "id": "<uuid>"}, ...]. A batch can span more than one entity, unlike a single moment.';



COMMENT ON COLUMN "public"."oversight_notes"."severity" IS 'How much this is worth surfacing: low, medium, or high.';



CREATE TABLE IF NOT EXISTS "public"."places" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "address" "text",
    "lat" double precision,
    "lng" double precision,
    "kind" "public"."place_kinds" DEFAULT 'other'::"public"."place_kinds" NOT NULL,
    "radius_m" integer DEFAULT 150 NOT NULL,
    "google_place_id" "text",
    "field_id" "uuid",
    "project_id" "uuid",
    "deleted_at" timestamp with time zone,
    CONSTRAINT "places_radius_m_positive" CHECK (("radius_m" > 0))
);


ALTER TABLE "public"."places" OWNER TO "postgres";


COMMENT ON TABLE "public"."places" IS 'A named physical place the user goes to — home, a client''s office, a workspace. First-class so events and tasks can point at one instead of carrying free-text addresses.';



COMMENT ON COLUMN "public"."places"."kind" IS 'home | work | client | other. ''work'' can point at field_id/project_id to tie a workspace to the hierarchy it serves (covers "locais de trabalho").';



COMMENT ON COLUMN "public"."places"."radius_m" IS 'Geofence radius in meters used by the opportunistic geolocation check-in (fase D) to decide "arrived".';



COMMENT ON COLUMN "public"."places"."google_place_id" IS 'Optional Google Places id, for a future richer lookup. Not required — address/lat/lng are enough for travel-estimate.';



COMMENT ON COLUMN "public"."places"."deleted_at" IS 'Soft delete timestamptz, same convention as events/tasks.';



CREATE TABLE IF NOT EXISTS "public"."projects" (
    "name" "text" NOT NULL,
    "status" "public"."status" DEFAULT 'planning'::"public"."status" NOT NULL,
    "due" timestamp with time zone,
    "priority" "public"."priority" DEFAULT 'medium'::"public"."priority",
    "doc_reference" "text",
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "field_id" "uuid",
    "deleted_at" timestamp with time zone,
    "target" "tstzrange",
    CONSTRAINT "projects_schedule_valid" CHECK ((("target" IS NULL) OR ((NOT "isempty"("target")) AND (NOT "lower_inf"("target")) AND (("due" IS NULL) OR (("lower"("target") < "due") AND ("upper_inf"("target") OR ("upper"("target") <= "due")))))))
);

ALTER TABLE ONLY "public"."projects" REPLICA IDENTITY FULL;


ALTER TABLE "public"."projects" OWNER TO "postgres";


COMMENT ON TABLE "public"."projects" IS 'Represents a cohesive initiative, story, or project with a clear beginning, middle, and end. It forms a meaningful narrative broken down into distinct sequential chapters (sections) and executable steps (tasks).';



COMMENT ON COLUMN "public"."projects"."name" IS 'The official title of the project or initiative, capturing the essence of the narrative.';



COMMENT ON COLUMN "public"."projects"."status" IS 'Current milestone or lifecycle state of the project narrative, bound to public.status enum rules.';



COMMENT ON COLUMN "public"."projects"."due" IS 'The absolute final date for the entire project story (timestamptz). This date is not arbitrary and decided by a client or a contract.';



COMMENT ON COLUMN "public"."projects"."priority" IS 'Criticality, momentum, or urgency level of this initiative. Restricted to enum values: urgent, high, medium, low.';



COMMENT ON COLUMN "public"."projects"."doc_reference" IS 'Optional URL pointing to external specification, project brief, moodboard, or core documentation.';



COMMENT ON COLUMN "public"."projects"."id" IS 'Primary key (UUID) unique identifier for the project.';



COMMENT ON COLUMN "public"."projects"."field_id" IS 'Foreign key referencing the parent field (domain/area of interest) this project belongs to.';



COMMENT ON COLUMN "public"."projects"."deleted_at" IS 'Soft delete timestamptz. If populated, the project is considered archived or moved to the trash.';



COMMENT ON COLUMN "public"."projects"."target" IS 'The planned timeline horizon or date range allocated to develop this initiative (tstzrange). This range is arbitrary and must guide the scheduling of calendar events.';



CREATE TABLE IF NOT EXISTS "public"."routines" (
    "name" "text" NOT NULL,
    "frequency" "text" NOT NULL,
    "preferred_time" "text",
    "estimate" integer,
    "constraints" "text",
    "active" boolean DEFAULT true NOT NULL,
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "task_id" "uuid",
    "field_id" "uuid"
);


ALTER TABLE "public"."routines" OWNER TO "postgres";


COMMENT ON TABLE "public"."routines" IS 'Templates for recurring tasks, habits, or automated calendar patterns that periodically generate events.';



COMMENT ON COLUMN "public"."routines"."name" IS 'Name of the routine or habit (e.g., "Gym", "Weekly review", "Laundry").';



COMMENT ON COLUMN "public"."routines"."frequency" IS 'The recurrence pattern rule described in text or cron format (e.g., "daily", "every monday", "0 9 * * 1-5").';



COMMENT ON COLUMN "public"."routines"."preferred_time" IS 'The preferred time of day or calendar window to execute this routine (e.g., "09:00", "morning").';



COMMENT ON COLUMN "public"."routines"."estimate" IS 'Estimated duration in minutes for each generated occurrence of this routine.';



COMMENT ON COLUMN "public"."routines"."constraints" IS 'Textual description of scheduling restrictions or specific conditions (e.g., "Only on weekdays", "After breakfast").';



COMMENT ON COLUMN "public"."routines"."active" IS 'Boolean flag. If false, this routine is paused and stops generating new calendar events.';



COMMENT ON COLUMN "public"."routines"."id" IS 'Primary key (UUID) for this routine template.';



COMMENT ON COLUMN "public"."routines"."task_id" IS 'Optional foreign key linking this routine to a specific task template that requires recurring execution.';



COMMENT ON COLUMN "public"."routines"."field_id" IS 'Optional foreign key linking this routine to a specific workspace domain.';



CREATE TABLE IF NOT EXISTS "public"."sections" (
    "name" "text" NOT NULL,
    "status" "public"."status" DEFAULT 'planning'::"public"."status" NOT NULL,
    "due" timestamp with time zone,
    "priority" "public"."priority",
    "doc_reference" "text",
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid",
    "deleted_at" timestamp with time zone,
    "target" "tstzrange",
    "is_infinite" boolean DEFAULT false NOT NULL,
    CONSTRAINT "sections_schedule_valid" CHECK ((("target" IS NULL) OR ((NOT "isempty"("target")) AND (NOT "lower_inf"("target")) AND (("due" IS NULL) OR (("lower"("target") < "due") AND ("upper_inf"("target") OR ("upper"("target") <= "due")))))))
);

ALTER TABLE ONLY "public"."sections" REPLICA IDENTITY FULL;


ALTER TABLE "public"."sections" OWNER TO "postgres";


COMMENT ON TABLE "public"."sections" IS 'Represents a distinct chapter, phase, sub-product, or side quest within a project narrative. It groups a set of executable steps (tasks) that naturally make sense together.';



COMMENT ON COLUMN "public"."sections"."name" IS 'The title of the section (e.g., "Discovery Phase", "MVP Release", "Side Quest: Bug Fixing").';



COMMENT ON COLUMN "public"."sections"."status" IS 'The current state of completion for this section, bound to public.status enum rules.';



COMMENT ON COLUMN "public"."sections"."due" IS 'The absolute final deadline for this section (timestamptz). This date is non-arbitrary and usually bound to client milestones or contracts.';



COMMENT ON COLUMN "public"."sections"."priority" IS 'The relative urgency or significance of this section within the project. Restricted to enum values: urgent, high, medium, low.';



COMMENT ON COLUMN "public"."sections"."doc_reference" IS 'Optional URL pointing to external specification, requirements, moodboard, or documentation specific to this section.';



COMMENT ON COLUMN "public"."sections"."id" IS 'Primary key (UUID) unique identifier for this section.';



COMMENT ON COLUMN "public"."sections"."project_id" IS 'Foreign key linking this section directly to its parent project narrative.';



COMMENT ON COLUMN "public"."sections"."deleted_at" IS 'Soft delete timestamptz. If populated, this section is archived/deleted.';



COMMENT ON COLUMN "public"."sections"."target" IS 'The planned timeline horizon or date range allocated to develop this section (tstzrange). This range is arbitrary and must guide the scheduling of calendar events.';



COMMENT ON COLUMN "public"."sections"."is_infinite" IS 'When true, this section represents an ongoing/never-ending list rather than a bounded chapter. Done/cancelled tasks within it are expected to fade and eventually hide client-side as they age, instead of accumulating indefinitely.';



CREATE TABLE IF NOT EXISTS "public"."sections_sequence" (
    "section_previous" "uuid" NOT NULL,
    "section_next" "uuid" NOT NULL
);


ALTER TABLE "public"."sections_sequence" OWNER TO "postgres";


COMMENT ON TABLE "public"."sections_sequence" IS 'Defines the linear story progression, sequential order, or strict execution dependencies between project chapters, sub-products, or side quests (which section must come before which).';



COMMENT ON COLUMN "public"."sections_sequence"."section_previous" IS 'The preceding section that represents the dependency or previous chapter in the story timeline. While this relationship exists and the previous milestone is incomplete, the subsequent section status may reflect a "waiting" state.';



COMMENT ON COLUMN "public"."sections_sequence"."section_next" IS 'The subsequent section (chapter, sub-product, or side quest) that follows or is unlocked after the previous phase is completed.';



CREATE TABLE IF NOT EXISTS "public"."task_items" (
    "description" "text" NOT NULL,
    "done" boolean DEFAULT false NOT NULL,
    "order" smallint NOT NULL,
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "task_id" "uuid",
    CONSTRAINT "task_items_order_check" CHECK (("order" >= 0))
);


ALTER TABLE "public"."task_items" OWNER TO "postgres";


COMMENT ON TABLE "public"."task_items" IS 'Checklist items for a task, used for micro-steps or binary acceptance criteria that do not need individual scheduling.';



COMMENT ON COLUMN "public"."task_items"."description" IS 'The concrete verification step or mini-task to be performed.';



COMMENT ON COLUMN "public"."task_items"."done" IS 'True if completed. Automatically turns TRUE if the parent task status shifts to "done".';



COMMENT ON COLUMN "public"."task_items"."order" IS 'Sequential display or execution order for the checklist.';



COMMENT ON COLUMN "public"."task_items"."id" IS 'Primary key (UUID) for this checklist item.';



COMMENT ON COLUMN "public"."task_items"."task_id" IS 'Foreign key linking this item to its parent task.';



ALTER TABLE "public"."task_items" ALTER COLUMN "order" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."task_items_order_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."tasks" (
    "name" "text" NOT NULL,
    "status" "public"."status" DEFAULT 'planning'::"public"."status" NOT NULL,
    "due" timestamp with time zone,
    "priority" "public"."priority" DEFAULT 'medium'::"public"."priority",
    "estimate" integer,
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "section_id" "uuid",
    "deleted_at" timestamp with time zone,
    "target" "tstzrange",
    "backlog_rank" double precision,
    "place_id" "uuid",
    CONSTRAINT "tasks_schedule_valid" CHECK ((("target" IS NULL) OR ((NOT "isempty"("target")) AND (NOT "lower_inf"("target")) AND (("due" IS NULL) OR (("lower"("target") < "due") AND ("upper_inf"("target") OR ("upper"("target") <= "due")))))))
);

ALTER TABLE ONLY "public"."tasks" REPLICA IDENTITY FULL;


COMMENT ON COLUMN "public"."tasks"."backlog_rank" IS 'Position of this task in the global backlog queue (lower sorts first). NULL means the task is not in the backlog. A plain numeric rank (not a linked list), rebalanced when two neighbors'' ranks collide.';


ALTER TABLE "public"."tasks" OWNER TO "postgres";


COMMENT ON TABLE "public"."tasks" IS 'Represents an actionable step, atomic execution item, or concrete movement within a section. It is the core executable unit required to progress and complete a chapter or side quest.';



COMMENT ON COLUMN "public"."tasks"."name" IS 'The actionable name or concise description of the task, usually a verb and its objects (e.g., "Draft login wireframe", "Implement JWT auth").';



COMMENT ON COLUMN "public"."tasks"."status" IS 'The current state of execution for this task, bound to public.status enum rules.';



COMMENT ON COLUMN "public"."tasks"."due" IS 'The strict final deadline for this specific task (timestamptz). This date is non-arbitrary.';



COMMENT ON COLUMN "public"."tasks"."priority" IS 'The relative urgency or execution priority of this step. Restricted to enum values: urgent, high, medium, low.';



COMMENT ON COLUMN "public"."tasks"."estimate" IS 'The estimated number of minutes required to fully complete this task. Used by the AI for time-blocking and planning.';



COMMENT ON COLUMN "public"."tasks"."id" IS 'Primary key (UUID) unique identifier for this task.';



COMMENT ON COLUMN "public"."tasks"."section_id" IS 'Foreign key linking this task to its parent section (chapter, sub-product, or side quest).';



COMMENT ON COLUMN "public"."tasks"."deleted_at" IS 'Soft delete timestamptz. If populated, this task is archived/deleted.';



COMMENT ON COLUMN "public"."tasks"."target" IS 'The planned timeline window or date range allocated to work on this task (tstzrange). This range is arbitrary and must guide the scheduling of calendar events.';



COMMENT ON COLUMN "public"."tasks"."place_id" IS 'Where this task needs to happen, if anywhere — the entry point for "tarefas no caminho" (suggest_tasks_on_the_way, fase C): a task without a place is never a candidate.';



CREATE TABLE IF NOT EXISTS "public"."tasks_sequence" (
    "task_previous" "uuid" NOT NULL,
    "task_next" "uuid" NOT NULL
);


ALTER TABLE "public"."tasks_sequence" OWNER TO "postgres";


COMMENT ON TABLE "public"."tasks_sequence" IS 'Defines the direct linear execution order, workflow path, or strict chronological dependencies between tasks (which task unlocks which).';



COMMENT ON COLUMN "public"."tasks_sequence"."task_previous" IS 'The preceding task that must be completed or tackled before the next one (Foreign key to tasks). While this relationship exists and the workflow is blocked, the previous task status may reflect or impact the "waiting" lifecycle state.';



COMMENT ON COLUMN "public"."tasks_sequence"."task_next" IS 'The subsequent task that follows or is unlocked by the completion of the previous task (Foreign key to tasks).';



CREATE TABLE IF NOT EXISTS "public"."telegram_chats" (
    "chat_id" bigint NOT NULL,
    "history" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."telegram_chats" OWNER TO "postgres";


COMMENT ON TABLE "public"."telegram_chats" IS 'Per-chat conversation history for the Telegram bot Edge Function. Written only by that function via the service-role key.';



CREATE TABLE IF NOT EXISTS "public"."telegram_notifications" (
    "chat_id" bigint NOT NULL,
    "kind" "text" NOT NULL,
    "ref" "text" NOT NULL,
    "sent_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."telegram_notifications" OWNER TO "postgres";


COMMENT ON TABLE "public"."telegram_notifications" IS 'Idempotency ledger for the Telegram scheduled notifier (digest + reminders). Written only by that function via the service-role key.';



CREATE TABLE IF NOT EXISTS "public"."travel_settings" (
    "id" boolean DEFAULT true NOT NULL,
    "home_place_id" "uuid",
    "default_transport_mode" "public"."transport_modes" DEFAULT 'drive'::"public"."transport_modes" NOT NULL,
    "default_arrive_early_minutes" integer DEFAULT 10 NOT NULL,
    "rain_probability_threshold" integer DEFAULT 50 NOT NULL,
    "geolocation_checkin_opt_in" boolean DEFAULT false NOT NULL,
    CONSTRAINT "travel_settings_default_arrive_early_minutes_non_negative" CHECK (("default_arrive_early_minutes" >= 0)),
    CONSTRAINT "travel_settings_rain_probability_threshold_range" CHECK (("rain_probability_threshold" BETWEEN 0 AND 100)),
    CONSTRAINT "travel_settings_singleton" CHECK ("id")
);


ALTER TABLE "public"."travel_settings" OWNER TO "postgres";


COMMENT ON TABLE "public"."travel_settings" IS 'Singleton row (id is a boolean fixed to true, same trick as google_calendar_account) holding the user''s travel defaults: home place, default transport mode, how early they want to arrive by default, the rain-probability threshold that biases transport suggestions, and the geolocation check-in opt-in.';



COMMENT ON COLUMN "public"."travel_settings"."default_arrive_early_minutes" IS 'Default slack before an event''s start the user wants to have already arrived by, used when neither the event nor its place overrides it.';



COMMENT ON COLUMN "public"."travel_settings"."rain_probability_threshold" IS 'Precipitation probability (0-100) above which suggest_transport_mode (fase C) leans the recommendation away from walk/bike.';



COMMENT ON COLUMN "public"."travel_settings"."geolocation_checkin_opt_in" IS 'Explicit opt-in for the opportunistic (app-foreground-only) geolocation check-in built in fase D. Off by default — PWA has no reliable background geolocation.';



CREATE TABLE IF NOT EXISTS "public"."weather_location" (
    "id" boolean DEFAULT true NOT NULL,
    "latitude" double precision NOT NULL,
    "longitude" double precision NOT NULL,
    "label" "text" NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "weather_location_singleton" CHECK ("id")
);


ALTER TABLE "public"."weather_location" OWNER TO "postgres";


COMMENT ON TABLE "public"."weather_location" IS 'Singleton row holding the one location the weather feature forecasts for (Open-Meteo latitude/longitude). Resolved client- and server-side in cascade: this table, then env vars, then geocoding the configured timezone''s city — see src/lib/api/weather.ts and supabase/functions/_shared/khaos.ts.';



COMMENT ON COLUMN "public"."weather_location"."label" IS 'Human-readable place name shown in the city picker, e.g. "São Paulo, BR".';



CREATE TABLE IF NOT EXISTS "public"."work_tag_entities" (
    "work_tag_id" "uuid",
    "project_id" "uuid",
    "section_id" "uuid",
    "task_id" "uuid",
    "event_id" "uuid",
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    CONSTRAINT "chk_single_entity" CHECK (("num_nonnulls"("project_id", "section_id", "task_id", "event_id") = 1))
);


ALTER TABLE "public"."work_tag_entities" OWNER TO "postgres";


COMMENT ON TABLE "public"."work_tag_entities" IS 'Many-to-many junction table linking work_tags to a single project, section, task, or event. Exactly ONE entity foreign key (project_id, section_id, task_id, or event_id) must be populated.';



COMMENT ON COLUMN "public"."work_tag_entities"."work_tag_id" IS 'Foreign key referencing the parent execution tag.';



COMMENT ON COLUMN "public"."work_tag_entities"."project_id" IS 'Optional foreign key linking to a project. Must be null if section_id, task_id, or event_id is populated.';



COMMENT ON COLUMN "public"."work_tag_entities"."section_id" IS 'Optional foreign key linking to a section. Must be null if project_id, task_id, or event_id is populated.';



COMMENT ON COLUMN "public"."work_tag_entities"."task_id" IS 'Optional foreign key linking to a task. Must be null if project_id, section_id, or event_id is populated.';



COMMENT ON COLUMN "public"."work_tag_entities"."event_id" IS 'Optional foreign key linking to an event. Must be null if project_id, section_id, or task_id is populated.';



COMMENT ON COLUMN "public"."work_tag_entities"."id" IS 'Primary key (UUID) for this tag relationship entry.';



CREATE TABLE IF NOT EXISTS "public"."work_tags" (
    "name" "text" NOT NULL,
    "synonyms" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL
);


ALTER TABLE "public"."work_tags" OWNER TO "postgres";


COMMENT ON TABLE "public"."work_tags" IS 'AI-generated taxonomy reflecting the core operational nature of the work. Used by the AI to detect execution patterns, analyze structural metrics (e.g., how long task types usually take), and auto-suggest sub-tasks or project templates based on previous similar initiatives.';



COMMENT ON COLUMN "public"."work_tags"."name" IS 'The operational category or nature of work (e.g., "File conversion", "Calligraphy roll", "Backend dev").';



COMMENT ON COLUMN "public"."work_tags"."synonyms" IS 'Array of text mapping equivalent terms or aliases to help the AI perform flexible semantic tagging and searching.';



COMMENT ON COLUMN "public"."work_tags"."id" IS 'Primary key (UUID) for this execution tag.';



ALTER TABLE ONLY "public"."events"
    ADD CONSTRAINT "events_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."fields"
    ADD CONSTRAINT "fields_order_key" UNIQUE ("order");



ALTER TABLE ONLY "public"."fields"
    ADD CONSTRAINT "fields_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."google_calendar_account"
    ADD CONSTRAINT "google_calendar_account_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."google_calendar_sync_log"
    ADD CONSTRAINT "google_calendar_sync_log_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."moment_tag_entities"
    ADD CONSTRAINT "moment_tag_entities_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."moment_tags"
    ADD CONSTRAINT "moment_tags_name_key" UNIQUE ("name");



ALTER TABLE ONLY "public"."moment_tags"
    ADD CONSTRAINT "moment_tags_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."assistant_nudges"
    ADD CONSTRAINT "assistant_nudges_pkey" PRIMARY KEY ("last_moment_id");



ALTER TABLE ONLY "public"."moments"
    ADD CONSTRAINT "moments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."oversight_cursor"
    ADD CONSTRAINT "oversight_cursor_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."oversight_notes"
    ADD CONSTRAINT "oversight_notes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."places"
    ADD CONSTRAINT "places_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."projects"
    ADD CONSTRAINT "projects_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."routines"
    ADD CONSTRAINT "routines_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."sections"
    ADD CONSTRAINT "sections_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."sections_sequence"
    ADD CONSTRAINT "sections_sequence_pkey" PRIMARY KEY ("section_previous", "section_next");



ALTER TABLE ONLY "public"."task_items"
    ADD CONSTRAINT "task_items_order_key" UNIQUE ("order");



ALTER TABLE ONLY "public"."task_items"
    ADD CONSTRAINT "task_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."task_logs"
    ADD CONSTRAINT "task_logs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."tasks"
    ADD CONSTRAINT "tasks_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."tasks_sequence"
    ADD CONSTRAINT "tasks_sequence_pkey" PRIMARY KEY ("task_previous", "task_next");



ALTER TABLE ONLY "public"."telegram_chats"
    ADD CONSTRAINT "telegram_chats_pkey" PRIMARY KEY ("chat_id");



ALTER TABLE ONLY "public"."telegram_notifications"
    ADD CONSTRAINT "telegram_notifications_pkey" PRIMARY KEY ("chat_id", "kind", "ref");



ALTER TABLE ONLY "public"."travel_settings"
    ADD CONSTRAINT "travel_settings_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."weather_location"
    ADD CONSTRAINT "weather_location_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."work_tag_entities"
    ADD CONSTRAINT "work_tag_entities_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."work_tags"
    ADD CONSTRAINT "work_tags_name_key" UNIQUE ("name");



ALTER TABLE ONLY "public"."work_tags"
    ADD CONSTRAINT "work_tags_pkey" PRIMARY KEY ("id");



CREATE INDEX "idx_events_active" ON "public"."events" USING "btree" ("id") WHERE ("deleted_at" IS NULL);



CREATE UNIQUE INDEX "idx_events_google_pairing" ON "public"."events" USING "btree" ("google_calendar_id", "google_event_id") WHERE ("google_event_id" IS NOT NULL);



CREATE INDEX "idx_events_sync_dirty" ON "public"."events" USING "btree" ("id") WHERE "sync_dirty";



CREATE UNIQUE INDEX "idx_events_routine_dedup" ON "public"."events" USING "btree" ("routine_id", "routine_day") WHERE (("routine_day" IS NOT NULL) AND ("routine_id" IS NOT NULL) AND ("deleted_at" IS NULL));


COMMENT ON INDEX "public"."idx_events_routine_dedup" IS 'One live occurrence per routine per planned day: (routine_id, routine_day). routine_day is written only by the generator, so a Google-side edit of `duration` (same day or another day) neither frees the slot for the generator to refill nor collides with it. Soft-deleted rows are excluded so a deactivated or edited routine can regenerate the slot.';



CREATE INDEX "idx_google_calendar_sync_log_ts" ON "public"."google_calendar_sync_log" USING "btree" ("ts");



CREATE INDEX "idx_moment_tag_entities_event" ON "public"."moment_tag_entities" USING "btree" ("event_id") WHERE ("event_id" IS NOT NULL);



CREATE INDEX "idx_moment_tag_entities_project" ON "public"."moment_tag_entities" USING "btree" ("project_id") WHERE ("project_id" IS NOT NULL);



CREATE INDEX "idx_moment_tag_entities_section" ON "public"."moment_tag_entities" USING "btree" ("section_id") WHERE ("section_id" IS NOT NULL);



CREATE INDEX "idx_moment_tag_entities_task" ON "public"."moment_tag_entities" USING "btree" ("task_id") WHERE ("task_id" IS NOT NULL);



CREATE INDEX "idx_moments_project" ON "public"."moments" USING "btree" ("project_id") WHERE ("project_id" IS NOT NULL);



CREATE INDEX "idx_moments_section" ON "public"."moments" USING "btree" ("section_id") WHERE ("section_id" IS NOT NULL);



CREATE INDEX "idx_moments_task" ON "public"."moments" USING "btree" ("task_id") WHERE ("task_id" IS NOT NULL);



CREATE INDEX "idx_projects_active" ON "public"."projects" USING "btree" ("id") WHERE ("deleted_at" IS NULL);



CREATE INDEX "idx_sections_active" ON "public"."sections" USING "btree" ("id") WHERE ("deleted_at" IS NULL);



CREATE UNIQUE INDEX "idx_task_logs_duration_upper_inf" ON "public"."task_logs" USING "btree" ("upper_inf"("duration")) WHERE ("upper_inf"("duration") = true);



CREATE INDEX "idx_tasks_active" ON "public"."tasks" USING "btree" ("id") WHERE ("deleted_at" IS NULL);



CREATE INDEX "tasks_backlog_rank_idx" ON "public"."tasks" USING "btree" ("backlog_rank") WHERE (("backlog_rank" IS NOT NULL) AND ("deleted_at" IS NULL));



CREATE INDEX "idx_work_tag_entities_event" ON "public"."work_tag_entities" USING "btree" ("event_id") WHERE ("event_id" IS NOT NULL);



CREATE INDEX "idx_work_tag_entities_project" ON "public"."work_tag_entities" USING "btree" ("project_id") WHERE ("project_id" IS NOT NULL);



CREATE INDEX "idx_work_tag_entities_section" ON "public"."work_tag_entities" USING "btree" ("section_id") WHERE ("section_id" IS NOT NULL);



CREATE INDEX "idx_work_tag_entities_task" ON "public"."work_tag_entities" USING "btree" ("task_id") WHERE ("task_id" IS NOT NULL);



CREATE UNIQUE INDEX "uq_moment_tag_entities_event" ON "public"."moment_tag_entities" USING "btree" ("moment_tag_id", "event_id") WHERE ("event_id" IS NOT NULL);



CREATE UNIQUE INDEX "uq_moment_tag_entities_project" ON "public"."moment_tag_entities" USING "btree" ("moment_tag_id", "project_id") WHERE ("project_id" IS NOT NULL);



CREATE UNIQUE INDEX "uq_moment_tag_entities_section" ON "public"."moment_tag_entities" USING "btree" ("moment_tag_id", "section_id") WHERE ("section_id" IS NOT NULL);



CREATE UNIQUE INDEX "uq_moment_tag_entities_task" ON "public"."moment_tag_entities" USING "btree" ("moment_tag_id", "task_id") WHERE ("task_id" IS NOT NULL);



CREATE UNIQUE INDEX "uq_work_tag_entities_event" ON "public"."work_tag_entities" USING "btree" ("work_tag_id", "event_id") WHERE ("event_id" IS NOT NULL);



CREATE UNIQUE INDEX "uq_work_tag_entities_project" ON "public"."work_tag_entities" USING "btree" ("work_tag_id", "project_id") WHERE ("project_id" IS NOT NULL);



CREATE UNIQUE INDEX "uq_work_tag_entities_section" ON "public"."work_tag_entities" USING "btree" ("work_tag_id", "section_id") WHERE ("section_id" IS NOT NULL);



CREATE UNIQUE INDEX "uq_work_tag_entities_task" ON "public"."work_tag_entities" USING "btree" ("work_tag_id", "task_id") WHERE ("task_id" IS NOT NULL);



CREATE OR REPLACE TRIGGER "after_project_status_update" AFTER UPDATE ON "public"."projects" FOR EACH ROW EXECUTE FUNCTION "public"."trigger_update_sections_status"();



CREATE OR REPLACE TRIGGER "after_section_status_update" AFTER UPDATE ON "public"."sections" FOR EACH ROW EXECUTE FUNCTION "public"."trigger_update_tasks_status"();



CREATE OR REPLACE TRIGGER "after_task_status_update" AFTER UPDATE ON "public"."tasks" FOR EACH ROW EXECUTE FUNCTION "public"."trigger_update_task_items_status"();



CREATE OR REPLACE TRIGGER "moment_created_projects" AFTER INSERT ON "public"."projects" FOR EACH ROW EXECUTE FUNCTION "public"."trg_moment_created"();



CREATE OR REPLACE TRIGGER "moment_created_sections" AFTER INSERT ON "public"."sections" FOR EACH ROW EXECUTE FUNCTION "public"."trg_moment_created"();



CREATE OR REPLACE TRIGGER "moment_created_tasks" AFTER INSERT ON "public"."tasks" FOR EACH ROW EXECUTE FUNCTION "public"."trg_moment_created"();



CREATE OR REPLACE TRIGGER "moment_created_routines" AFTER INSERT ON "public"."routines" FOR EACH ROW EXECUTE FUNCTION "public"."trg_moment_created"();



CREATE OR REPLACE TRIGGER "moment_active_routines" AFTER UPDATE ON "public"."routines" FOR EACH ROW EXECUTE FUNCTION "public"."trg_moment_active_routines"();



CREATE OR REPLACE TRIGGER "trg_routine_deactivated" AFTER UPDATE ON "public"."routines" FOR EACH ROW EXECUTE FUNCTION "public"."trg_routine_deactivated"();



CREATE OR REPLACE TRIGGER "trg_routine_fields_propagated" AFTER UPDATE ON "public"."routines" FOR EACH ROW EXECUTE FUNCTION "public"."trg_routine_fields_propagated"();



CREATE OR REPLACE TRIGGER "moment_backlog_tasks" AFTER UPDATE ON "public"."tasks" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_backlog"();



CREATE OR REPLACE TRIGGER "moment_renamed_tasks" AFTER UPDATE ON "public"."tasks" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_renamed"();



CREATE OR REPLACE TRIGGER "moment_renamed_sections" AFTER UPDATE ON "public"."sections" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_renamed"();



CREATE OR REPLACE TRIGGER "moment_renamed_projects" AFTER UPDATE ON "public"."projects" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_renamed"();



CREATE OR REPLACE TRIGGER "moment_renamed_routines" AFTER UPDATE ON "public"."routines" FOR EACH ROW EXECUTE FUNCTION "public"."trg_moment_renamed"();



CREATE OR REPLACE TRIGGER "moment_deleted_tasks" AFTER UPDATE ON "public"."tasks" FOR EACH ROW WHEN ((("old"."deleted_at" IS NULL) AND ("new"."deleted_at" IS NOT NULL))) EXECUTE FUNCTION "public"."trg_moment_deleted"();



CREATE OR REPLACE TRIGGER "moment_deleted_sections" AFTER UPDATE ON "public"."sections" FOR EACH ROW WHEN ((("old"."deleted_at" IS NULL) AND ("new"."deleted_at" IS NOT NULL))) EXECUTE FUNCTION "public"."trg_moment_deleted"();



CREATE OR REPLACE TRIGGER "moment_deleted_projects" AFTER UPDATE ON "public"."projects" FOR EACH ROW WHEN ((("old"."deleted_at" IS NULL) AND ("new"."deleted_at" IS NOT NULL))) EXECUTE FUNCTION "public"."trg_moment_deleted"();



CREATE OR REPLACE TRIGGER "moment_moved_tasks" AFTER UPDATE ON "public"."tasks" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_moved"();



CREATE OR REPLACE TRIGGER "moment_moved_sections" AFTER UPDATE ON "public"."sections" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_moved"();



CREATE OR REPLACE TRIGGER "moment_item_tasks" AFTER INSERT OR UPDATE ON "public"."task_items" FOR EACH ROW EXECUTE FUNCTION "public"."trg_moment_item"();



CREATE OR REPLACE TRIGGER "moment_due_projects" AFTER UPDATE ON "public"."projects" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_due"();



CREATE OR REPLACE TRIGGER "moment_due_sections" AFTER UPDATE ON "public"."sections" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_due"();



CREATE OR REPLACE TRIGGER "moment_due_tasks" AFTER UPDATE ON "public"."tasks" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_due"();



CREATE OR REPLACE TRIGGER "moment_estimate_tasks" AFTER UPDATE ON "public"."tasks" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_estimate"();



CREATE OR REPLACE TRIGGER "moment_priority_projects" AFTER UPDATE ON "public"."projects" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_priority"();



CREATE OR REPLACE TRIGGER "moment_priority_sections" AFTER UPDATE ON "public"."sections" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_priority"();



CREATE OR REPLACE TRIGGER "moment_priority_tasks" AFTER UPDATE ON "public"."tasks" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_priority"();



CREATE OR REPLACE TRIGGER "moment_scheduled_events" AFTER INSERT OR UPDATE ON "public"."events" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_scheduled"();



CREATE OR REPLACE TRIGGER "moment_started_task_logs" AFTER INSERT ON "public"."task_logs" FOR EACH ROW EXECUTE FUNCTION "public"."trg_moment_started"();



CREATE OR REPLACE TRIGGER "moment_status_projects" AFTER UPDATE ON "public"."projects" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_status"();



CREATE OR REPLACE TRIGGER "moment_status_sections" AFTER UPDATE ON "public"."sections" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_status"();



CREATE OR REPLACE TRIGGER "moment_status_tasks" AFTER UPDATE ON "public"."tasks" FOR EACH ROW WHEN (("new"."deleted_at" IS NULL)) EXECUTE FUNCTION "public"."trg_moment_status"();



CREATE OR REPLACE TRIGGER "moment_stopped_task_logs" AFTER UPDATE ON "public"."task_logs" FOR EACH ROW EXECUTE FUNCTION "public"."trg_moment_stopped"();



CREATE OR REPLACE TRIGGER "moment_target_projects" AFTER UPDATE ON "public"."projects" FOR EACH ROW EXECUTE FUNCTION "public"."trg_moment_target"();



CREATE OR REPLACE TRIGGER "moment_target_sections" AFTER UPDATE ON "public"."sections" FOR EACH ROW EXECUTE FUNCTION "public"."trg_moment_target"();



CREATE OR REPLACE TRIGGER "moment_target_tasks" AFTER UPDATE ON "public"."tasks" FOR EACH ROW EXECUTE FUNCTION "public"."trg_moment_target"();



CREATE OR REPLACE TRIGGER "tg_project_delete_cascade" BEFORE UPDATE ON "public"."projects" FOR EACH ROW EXECUTE FUNCTION "public"."trg_fn_project_delete_cascade"();



CREATE OR REPLACE TRIGGER "tg_section_delete_cascade" BEFORE UPDATE ON "public"."sections" FOR EACH ROW EXECUTE FUNCTION "public"."trg_fn_section_delete_cascade"();



CREATE OR REPLACE TRIGGER "tg_task_delete_cascade" BEFORE UPDATE ON "public"."tasks" FOR EACH ROW EXECUTE FUNCTION "public"."trg_fn_task_delete_cascade"();



CREATE OR REPLACE TRIGGER "trg_google_sync_dirty" BEFORE INSERT OR UPDATE ON "public"."events" FOR EACH ROW EXECUTE FUNCTION "public"."trg_google_sync_dirty"();



CREATE OR REPLACE TRIGGER "trg_place_soft_delete_cleanup" AFTER UPDATE OF "deleted_at" ON "public"."places" FOR EACH ROW WHEN ((("old"."deleted_at" IS NULL) AND ("new"."deleted_at" IS NOT NULL))) EXECUTE FUNCTION "public"."trg_place_soft_delete_cleanup"();



CREATE OR REPLACE TRIGGER "trg_reopen_project_on_section_add" BEFORE INSERT OR UPDATE OF "project_id" ON "public"."sections" FOR EACH ROW EXECUTE FUNCTION "public"."trg_reopen_project_on_section_add"();



COMMENT ON TRIGGER "trg_reopen_project_on_section_add" ON "public"."sections" IS 'Blocks assigning a section to a cancelled project and reopens a done project to in_progress when a section is (re)added to it.';



CREATE OR REPLACE TRIGGER "trg_reopen_section_on_task_add" BEFORE INSERT OR UPDATE OF "section_id" ON "public"."tasks" FOR EACH ROW EXECUTE FUNCTION "public"."trg_reopen_section_on_task_add"();



COMMENT ON TRIGGER "trg_reopen_section_on_task_add" ON "public"."tasks" IS 'Blocks assigning a task to a cancelled section and reopens a done section to in_progress when a task is (re)added to it.';



CREATE OR REPLACE TRIGGER "trg_section_sequence_unlock_next" AFTER DELETE OR UPDATE ON "public"."sections_sequence" FOR EACH ROW EXECUTE FUNCTION "public"."trg_section_sequence_unlock_next"();



COMMENT ON TRIGGER "trg_section_sequence_unlock_next" ON "public"."sections_sequence" IS 'Re-evaluates section order status if layout links between workspace containers are broken via deletion or modified via path updates.';



CREATE OR REPLACE TRIGGER "trg_sections_unlock_next" AFTER UPDATE ON "public"."sections" FOR EACH ROW EXECUTE FUNCTION "public"."trg_sections_unlock_next"();



COMMENT ON TRIGGER "trg_sections_unlock_next" ON "public"."sections" IS 'Triggers container progression checks when a section shifts to done or cancelled, or registers a logical removal event.';



CREATE OR REPLACE TRIGGER "trg_sequence_unlock_next" AFTER DELETE OR UPDATE ON "public"."tasks_sequence" FOR EACH ROW EXECUTE FUNCTION "public"."trg_sequence_unlock_next"();



COMMENT ON TRIGGER "trg_sequence_unlock_next" ON "public"."tasks_sequence" IS 'Evaluates sequence progress downstream if layout mappings are severed via row deletion or re-routed via relationship updates.';



CREATE OR REPLACE TRIGGER "trg_status_waiting_section" AFTER INSERT ON "public"."sections_sequence" FOR EACH ROW EXECUTE FUNCTION "public"."trg_status_waiting_section"();



COMMENT ON TRIGGER "trg_status_waiting_section" ON "public"."sections_sequence" IS 'Trigger that automates section dependency pipeline states upon sequence insertion.';



CREATE OR REPLACE TRIGGER "trg_status_waiting_task" AFTER INSERT ON "public"."tasks_sequence" FOR EACH ROW EXECUTE FUNCTION "public"."trg_status_waiting_task"();



COMMENT ON TRIGGER "trg_status_waiting_task" ON "public"."tasks_sequence" IS 'Trigger that automates task dependency pipeline states upon sequence insertion.';



CREATE OR REPLACE TRIGGER "trg_status_waiting_to_todo_section" AFTER UPDATE ON "public"."sections" FOR EACH ROW EXECUTE FUNCTION "public"."trg_status_waiting_to_todo_section"();



COMMENT ON TRIGGER "trg_status_waiting_to_todo_section" ON "public"."sections" IS 'Trigger managing automated section status progression from waiting to todo based on dependency graph resolution.';



CREATE OR REPLACE TRIGGER "trg_status_waiting_to_todo_task" AFTER UPDATE ON "public"."tasks" FOR EACH ROW EXECUTE FUNCTION "public"."trg_status_waiting_to_todo_task"();



COMMENT ON TRIGGER "trg_status_waiting_to_todo_task" ON "public"."tasks" IS 'Trigger managing automated task status progression from waiting to todo based on dependency graph resolution.';



CREATE OR REPLACE TRIGGER "trg_stop_task_log_on_insert" BEFORE INSERT ON "public"."task_logs" FOR EACH ROW WHEN (("upper_inf"("new"."duration") = true)) EXECUTE FUNCTION "public"."trg_fn_stop_and_start_task_log"();



CREATE OR REPLACE TRIGGER "trg_tasks_unlock_next" AFTER UPDATE ON "public"."tasks" FOR EACH ROW EXECUTE FUNCTION "public"."trg_tasks_unlock_next"();



COMMENT ON TRIGGER "trg_tasks_unlock_next" ON "public"."tasks" IS 'Triggers progression engine checks when a task row changes status to done or cancelled, or receives a logical removal timestamp.';



ALTER TABLE ONLY "public"."events"
    ADD CONSTRAINT "events_field_id_fkey" FOREIGN KEY ("field_id") REFERENCES "public"."fields"("id");



ALTER TABLE ONLY "public"."events"
    ADD CONSTRAINT "events_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id");



ALTER TABLE ONLY "public"."events"
    ADD CONSTRAINT "events_routine_id_fkey" FOREIGN KEY ("routine_id") REFERENCES "public"."routines"("id");



ALTER TABLE ONLY "public"."events"
    ADD CONSTRAINT "events_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id");



ALTER TABLE ONLY "public"."events"
    ADD CONSTRAINT "events_place_id_fkey" FOREIGN KEY ("place_id") REFERENCES "public"."places"("id");



ALTER TABLE ONLY "public"."places"
    ADD CONSTRAINT "places_field_id_fkey" FOREIGN KEY ("field_id") REFERENCES "public"."fields"("id");



ALTER TABLE ONLY "public"."places"
    ADD CONSTRAINT "places_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id");



ALTER TABLE ONLY "public"."travel_settings"
    ADD CONSTRAINT "travel_settings_home_place_id_fkey" FOREIGN KEY ("home_place_id") REFERENCES "public"."places"("id");



ALTER TABLE ONLY "public"."moment_tag_entities"
    ADD CONSTRAINT "moment_tag_entities_new_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."moment_tag_entities"
    ADD CONSTRAINT "moment_tag_entities_new_moment_tag_id_fkey" FOREIGN KEY ("moment_tag_id") REFERENCES "public"."moment_tags"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."moment_tag_entities"
    ADD CONSTRAINT "moment_tag_entities_new_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."moment_tag_entities"
    ADD CONSTRAINT "moment_tag_entities_new_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "public"."sections"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."moment_tag_entities"
    ADD CONSTRAINT "moment_tag_entities_new_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."moments"
    ADD CONSTRAINT "moments_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."moments"
    ADD CONSTRAINT "moments_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "public"."sections"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."moments"
    ADD CONSTRAINT "moments_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."projects"
    ADD CONSTRAINT "projects_field_id_fkey" FOREIGN KEY ("field_id") REFERENCES "public"."fields"("id");



ALTER TABLE ONLY "public"."routines"
    ADD CONSTRAINT "routines_field_id_fkey" FOREIGN KEY ("field_id") REFERENCES "public"."fields"("id");



ALTER TABLE ONLY "public"."routines"
    ADD CONSTRAINT "routines_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id");



ALTER TABLE ONLY "public"."sections"
    ADD CONSTRAINT "sections_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id");



ALTER TABLE ONLY "public"."sections_sequence"
    ADD CONSTRAINT "sections_sequence_section_next_fkey" FOREIGN KEY ("section_next") REFERENCES "public"."sections"("id");



ALTER TABLE ONLY "public"."sections_sequence"
    ADD CONSTRAINT "sections_sequence_section_previous_fkey" FOREIGN KEY ("section_previous") REFERENCES "public"."sections"("id");



ALTER TABLE ONLY "public"."task_items"
    ADD CONSTRAINT "task_items_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id");



ALTER TABLE ONLY "public"."tasks"
    ADD CONSTRAINT "tasks_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "public"."sections"("id");



ALTER TABLE ONLY "public"."tasks"
    ADD CONSTRAINT "tasks_place_id_fkey" FOREIGN KEY ("place_id") REFERENCES "public"."places"("id");



ALTER TABLE ONLY "public"."tasks_sequence"
    ADD CONSTRAINT "tasks_sequence_task_next_fkey" FOREIGN KEY ("task_next") REFERENCES "public"."tasks"("id");



ALTER TABLE ONLY "public"."tasks_sequence"
    ADD CONSTRAINT "tasks_sequence_task_previous_fkey" FOREIGN KEY ("task_previous") REFERENCES "public"."tasks"("id");



ALTER TABLE ONLY "public"."task_logs"
    ADD CONSTRAINT "time_entries_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id");



ALTER TABLE ONLY "public"."task_logs"
    ADD CONSTRAINT "task_logs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id");



ALTER TABLE ONLY "public"."work_tag_entities"
    ADD CONSTRAINT "work_tag_entities_new_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."work_tag_entities"
    ADD CONSTRAINT "work_tag_entities_new_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."work_tag_entities"
    ADD CONSTRAINT "work_tag_entities_new_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "public"."sections"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."work_tag_entities"
    ADD CONSTRAINT "work_tag_entities_new_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."work_tag_entities"
    ADD CONSTRAINT "work_tag_entities_new_work_tag_id_fkey" FOREIGN KEY ("work_tag_id") REFERENCES "public"."work_tags"("id") ON DELETE CASCADE;



CREATE POLICY "allow all" ON "public"."assistant_nudges" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."events" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."fields" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."moment_tag_entities" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."moment_tags" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."moments" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."oversight_notes" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."places" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."projects" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."routines" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."sections" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."sections_sequence" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."task_items" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."task_logs" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."tasks" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."tasks_sequence" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."travel_settings" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."weather_location" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."work_tag_entities" USING (true) WITH CHECK (true);



CREATE POLICY "allow all" ON "public"."work_tags" USING (true) WITH CHECK (true);



ALTER TABLE "public"."assistant_nudges" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."events" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."fields" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."google_calendar_account" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."google_calendar_sync_log" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."moment_tag_entities" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."moment_tags" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."moments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."oversight_cursor" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."oversight_notes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."places" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."projects" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."routines" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."sections" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."sections_sequence" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."task_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."task_logs" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."tasks" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."tasks_sequence" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."telegram_chats" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."telegram_notifications" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."travel_settings" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."weather_location" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."work_tag_entities" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."work_tags" ENABLE ROW LEVEL SECURITY;


GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT ALL ON SCHEMA "public" TO "service_role";



GRANT ALL ON FUNCTION "public"."check_and_unlock_next_sections"("p_previous_section_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."check_and_unlock_next_sections"("p_previous_section_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."check_and_unlock_next_sections"("p_previous_section_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."check_and_unlock_next_tasks"("p_previous_task_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."check_and_unlock_next_tasks"("p_previous_task_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."check_and_unlock_next_tasks"("p_previous_task_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."google_calendar_status"() TO "anon";
GRANT ALL ON FUNCTION "public"."google_calendar_status"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."google_calendar_status"() TO "service_role";



GRANT ALL ON FUNCTION "public"."insert_moment"("p_entity_column" "text", "p_entity_id" "uuid", "p_moment_type" "public"."moment_types", "p_value" "text", "p_note" "text", "p_previous_value" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."insert_moment"("p_entity_column" "text", "p_entity_id" "uuid", "p_moment_type" "public"."moment_types", "p_value" "text", "p_note" "text", "p_previous_value" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."insert_moment"("p_entity_column" "text", "p_entity_id" "uuid", "p_moment_type" "public"."moment_types", "p_value" "text", "p_note" "text", "p_previous_value" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."moment_entity_column"("p_table" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."moment_entity_column"("p_table" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."moment_entity_column"("p_table" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "anon";
GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "service_role";



GRANT ALL ON TABLE "public"."task_logs" TO "anon";
GRANT ALL ON TABLE "public"."task_logs" TO "authenticated";
GRANT ALL ON TABLE "public"."task_logs" TO "service_role";



GRANT ALL ON FUNCTION "public"."stop_active_task"() TO "anon";
GRANT ALL ON FUNCTION "public"."stop_active_task"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."stop_active_task"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_fn_project_delete_cascade"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_fn_project_delete_cascade"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_fn_project_delete_cascade"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_fn_section_delete_cascade"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_fn_section_delete_cascade"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_fn_section_delete_cascade"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_fn_stop_and_start_task_log"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_fn_stop_and_start_task_log"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_fn_stop_and_start_task_log"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_fn_task_delete_cascade"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_fn_task_delete_cascade"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_fn_task_delete_cascade"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_google_sync_dirty"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_google_sync_dirty"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_google_sync_dirty"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_created"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_created"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_created"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_due"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_due"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_due"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_estimate"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_estimate"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_estimate"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_priority"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_priority"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_priority"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_active_routines"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_active_routines"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_active_routines"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_routine_deactivated"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_routine_deactivated"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_routine_deactivated"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_routine_fields_propagated"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_routine_fields_propagated"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_routine_fields_propagated"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_backlog"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_backlog"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_backlog"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_deleted"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_deleted"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_deleted"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_item"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_item"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_item"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_moved"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_moved"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_moved"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_renamed"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_renamed"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_renamed"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_scheduled"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_scheduled"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_scheduled"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_started"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_started"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_started"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_status"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_status"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_status"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_stopped"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_stopped"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_stopped"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_moment_target"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_moment_target"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_moment_target"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_place_soft_delete_cleanup"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_place_soft_delete_cleanup"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_place_soft_delete_cleanup"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_reopen_project_on_section_add"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_reopen_project_on_section_add"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_reopen_project_on_section_add"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_reopen_section_on_task_add"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_reopen_section_on_task_add"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_reopen_section_on_task_add"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_section_sequence_unlock_next"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_section_sequence_unlock_next"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_section_sequence_unlock_next"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_sections_unlock_next"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_sections_unlock_next"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_sections_unlock_next"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_sequence_unlock_next"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_sequence_unlock_next"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_sequence_unlock_next"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_status_waiting_section"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_status_waiting_section"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_status_waiting_section"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_status_waiting_task"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_status_waiting_task"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_status_waiting_task"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_status_waiting_to_todo_section"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_status_waiting_to_todo_section"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_status_waiting_to_todo_section"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_status_waiting_to_todo_task"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_status_waiting_to_todo_task"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_status_waiting_to_todo_task"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_tasks_unlock_next"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_tasks_unlock_next"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_tasks_unlock_next"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_update_sections_status"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_update_sections_status"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_update_sections_status"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_update_task_items_status"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_update_task_items_status"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_update_task_items_status"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_update_tasks_status"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_update_tasks_status"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_update_tasks_status"() TO "service_role";



GRANT ALL ON TABLE "public"."active_task_log" TO "anon";
GRANT ALL ON TABLE "public"."active_task_log" TO "authenticated";
GRANT ALL ON TABLE "public"."active_task_log" TO "service_role";



GRANT ALL ON TABLE "public"."events" TO "anon";
GRANT ALL ON TABLE "public"."events" TO "authenticated";
GRANT ALL ON TABLE "public"."events" TO "service_role";



GRANT ALL ON TABLE "public"."fields" TO "anon";
GRANT ALL ON TABLE "public"."fields" TO "authenticated";
GRANT ALL ON TABLE "public"."fields" TO "service_role";



GRANT ALL ON TABLE "public"."google_calendar_account" TO "anon";
GRANT ALL ON TABLE "public"."google_calendar_account" TO "authenticated";
GRANT ALL ON TABLE "public"."google_calendar_account" TO "service_role";



GRANT ALL ON TABLE "public"."google_calendar_sync_log" TO "anon";
GRANT ALL ON TABLE "public"."google_calendar_sync_log" TO "authenticated";
GRANT ALL ON TABLE "public"."google_calendar_sync_log" TO "service_role";



GRANT ALL ON TABLE "public"."moment_tag_entities" TO "anon";
GRANT ALL ON TABLE "public"."moment_tag_entities" TO "authenticated";
GRANT ALL ON TABLE "public"."moment_tag_entities" TO "service_role";



GRANT ALL ON TABLE "public"."moment_tags" TO "anon";
GRANT ALL ON TABLE "public"."moment_tags" TO "authenticated";
GRANT ALL ON TABLE "public"."moment_tags" TO "service_role";



GRANT ALL ON TABLE "public"."moments" TO "anon";
GRANT ALL ON TABLE "public"."moments" TO "authenticated";
GRANT ALL ON TABLE "public"."moments" TO "service_role";



GRANT ALL ON TABLE "public"."assistant_nudges" TO "anon";
GRANT ALL ON TABLE "public"."assistant_nudges" TO "authenticated";
GRANT ALL ON TABLE "public"."assistant_nudges" TO "service_role";



GRANT ALL ON TABLE "public"."oversight_cursor" TO "anon";
GRANT ALL ON TABLE "public"."oversight_cursor" TO "authenticated";
GRANT ALL ON TABLE "public"."oversight_cursor" TO "service_role";



GRANT ALL ON TABLE "public"."oversight_notes" TO "anon";
GRANT ALL ON TABLE "public"."oversight_notes" TO "authenticated";
GRANT ALL ON TABLE "public"."oversight_notes" TO "service_role";



GRANT ALL ON TABLE "public"."places" TO "anon";
GRANT ALL ON TABLE "public"."places" TO "authenticated";
GRANT ALL ON TABLE "public"."places" TO "service_role";



GRANT ALL ON TABLE "public"."projects" TO "anon";
GRANT ALL ON TABLE "public"."projects" TO "authenticated";
GRANT ALL ON TABLE "public"."projects" TO "service_role";



GRANT ALL ON TABLE "public"."routines" TO "anon";
GRANT ALL ON TABLE "public"."routines" TO "authenticated";
GRANT ALL ON TABLE "public"."routines" TO "service_role";



GRANT ALL ON TABLE "public"."sections" TO "anon";
GRANT ALL ON TABLE "public"."sections" TO "authenticated";
GRANT ALL ON TABLE "public"."sections" TO "service_role";



GRANT ALL ON TABLE "public"."sections_sequence" TO "anon";
GRANT ALL ON TABLE "public"."sections_sequence" TO "authenticated";
GRANT ALL ON TABLE "public"."sections_sequence" TO "service_role";



GRANT ALL ON TABLE "public"."task_items" TO "anon";
GRANT ALL ON TABLE "public"."task_items" TO "authenticated";
GRANT ALL ON TABLE "public"."task_items" TO "service_role";



GRANT ALL ON SEQUENCE "public"."task_items_order_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."task_items_order_seq" TO "authenticated";



GRANT ALL ON TABLE "public"."tasks" TO "anon";
GRANT ALL ON TABLE "public"."tasks" TO "authenticated";
GRANT ALL ON TABLE "public"."tasks" TO "service_role";



GRANT ALL ON TABLE "public"."tasks_sequence" TO "anon";
GRANT ALL ON TABLE "public"."tasks_sequence" TO "authenticated";
GRANT ALL ON TABLE "public"."tasks_sequence" TO "service_role";



GRANT ALL ON TABLE "public"."telegram_chats" TO "anon";
GRANT ALL ON TABLE "public"."telegram_chats" TO "authenticated";
GRANT ALL ON TABLE "public"."telegram_chats" TO "service_role";



GRANT ALL ON TABLE "public"."telegram_notifications" TO "anon";
GRANT ALL ON TABLE "public"."telegram_notifications" TO "authenticated";
GRANT ALL ON TABLE "public"."telegram_notifications" TO "service_role";



GRANT ALL ON TABLE "public"."travel_settings" TO "anon";
GRANT ALL ON TABLE "public"."travel_settings" TO "authenticated";
GRANT ALL ON TABLE "public"."travel_settings" TO "service_role";



GRANT ALL ON TABLE "public"."weather_location" TO "anon";
GRANT ALL ON TABLE "public"."weather_location" TO "authenticated";
GRANT ALL ON TABLE "public"."weather_location" TO "service_role";



GRANT ALL ON TABLE "public"."work_tag_entities" TO "anon";
GRANT ALL ON TABLE "public"."work_tag_entities" TO "authenticated";
GRANT ALL ON TABLE "public"."work_tag_entities" TO "service_role";



GRANT ALL ON TABLE "public"."work_tags" TO "anon";
GRANT ALL ON TABLE "public"."work_tags" TO "authenticated";
GRANT ALL ON TABLE "public"."work_tags" TO "service_role";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT SELECT,USAGE ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT SELECT,USAGE ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT SELECT,USAGE ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";







