import { useNavigate } from 'react-router-dom';
import {
  useTasks,
  useProjects,
  useFields,
  useSections,
} from '../../hooks/useHierarchy';
import { useEvents } from '../../hooks/useEvents';
import { useRoutines } from '../../hooks/useRoutines';
import { useAllTaskLogs } from '../../hooks/useTimeTracking';
import { InlineEntityPreview } from './InlineEntityPreview';
import { InlineEventPreview } from './InlineEventPreview';
import { computeTaskProgress } from '../../lib/taskProgress';
import type { ChatEntityType } from '../../lib/chat/entityRefs';
import type {
  Task,
  Project,
  Field,
  Event,
  TaskLog,
  Section,
  Routine,
} from '../../lib/types';

// 'routine' only reaches the chip from a [DB Change: ...] activity line —
// the assistant has no [[routine:id]] token.
type ChipEntityType = ChatEntityType | 'routine';

interface EntityChipProps {
  entityType: ChipEntityType;
  id: string;
  // Shown instead of the generic "(task unavailable)" italic placeholder
  // when the entity isn't in the React Query cache — those caches are
  // filtered lists (done/cancelled projects, deleted_at IS NULL
  // tasks/sections), so a moment that lands the entity in exactly one of
  // those states (completed, deleted) always misses the cache. ActivityLine
  // (ChatPanel.tsx) passes the name carried in the [DB Change: ...] prefix
  // itself (turnPrefix.ts's DbChangeItem.entityName) for that case; a plain
  // [[task:id]] token in a normal reply has no such fallback; the entity
  // it names is unlikely to have just been deleted, so it keeps the italic
  // placeholder.
  fallbackLabel?: string | null;
}

// Shared italic placeholder for all EntityChip branches (task, project,
// section, event, routine) when the entity misses the React Query cache.
function UnavailableChip({
  entityType,
  fallbackLabel,
}: {
  entityType: ChipEntityType;
  fallbackLabel?: string | null;
}) {
  return (
    <span className="text-nyx-600 text-caption my-1 block italic">
      {fallbackLabel
        ? `"${fallbackLabel}" (${entityType} unavailable)`
        : `(${entityType} unavailable)`}
    </span>
  );
}

// Resolves a [[task:id]] / [[project:id]] / [[event:id]] token against
// whatever's already in the React Query cache (all loaded app-wide) and
// renders it as a clickable, formatted chip instead of raw text.
export function EntityChip({ entityType, id, fallbackLabel }: EntityChipProps) {
  const navigate = useNavigate();
  const { data: tasks = [] } = useTasks() as { data: Task[] };
  const { data: projects = [] } = useProjects() as { data: Project[] };
  const { data: fields = [] } = useFields() as { data: Field[] };
  const { data: events = [] } = useEvents() as { data: Event[] };
  const { data: taskLogs = [] } = useAllTaskLogs() as { data: TaskLog[] };
  const { data: sections = [] } = useSections() as { data: Section[] };
  const { data: routines = [] } = useRoutines() as { data: Routine[] };

  if (entityType === 'routine') {
    const routine = routines.find((r) => r.id === id);
    if (!routine) {
      return (
        <UnavailableChip entityType="routine" fallbackLabel={fallbackLabel} />
      );
    }
    // There's no per-routine route, so the chip leads to the list.
    return (
      <button
        onClick={() => navigate('/routines')}
        className="my-1 block w-full max-w-xs text-left"
      >
        <span className="border-nyx-700 bg-nyx-900 flex min-w-0 items-center gap-1.5 rounded-md border px-2 py-1.5">
          <span className="text-nyx-100 text-body min-w-0 flex-1 truncate">
            {routine.name}
          </span>
          <span className="text-nyx-600 text-label shrink-0 tracking-wide uppercase">
            routine
          </span>
        </span>
      </button>
    );
  }

  if (entityType === 'event') {
    const event = events.find((e) => e.id === id);
    if (!event) {
      return (
        <UnavailableChip entityType="event" fallbackLabel={fallbackLabel} />
      );
    }
    const task = event.task_id
      ? (tasks.find((t) => t.id === event.task_id) ?? null)
      : null;
    const project = event.project_id
      ? (projects.find((p) => p.id === event.project_id) ?? null)
      : null;
    const projectField = project?.field_id
      ? (fields.find((f) => f.id === project.field_id)?.name ?? null)
      : null;
    const progress = task
      ? computeTaskProgress(
          task,
          taskLogs.filter((l) => l.task_id === task.id)
        )
      : null;

    return (
      <button
        onClick={() => navigate(`/calendar?eventId=${id}`)}
        className="my-1 block w-full text-left"
      >
        <InlineEventPreview
          event={event}
          taskName={task?.name}
          projectName={project?.name}
          projectField={projectField}
          progress={progress}
        />
      </button>
    );
  }

  if (entityType === 'section') {
    const section = sections.find((s) => s.id === id);
    if (!section) {
      return (
        <UnavailableChip entityType="section" fallbackLabel={fallbackLabel} />
      );
    }
    // Sections have no standalone route — they live inside their project's
    // page, so a parent-less section (sections.project_id is nullable) has
    // nowhere to navigate to: show the card without making it a link rather
    // than send the user to /projects/null. Same rule the Telegram renderer
    // applies in entityPath() (supabase/functions/_shared/telegramRender.ts).
    if (!section.project_id) {
      return (
        <div className="my-1 block w-full max-w-xs">
          <InlineEntityPreview entityType="section" data={section} />
        </div>
      );
    }
    return (
      <button
        onClick={() => navigate(`/projects/${section.project_id}`)}
        className="my-1 block w-full max-w-xs text-left"
      >
        <InlineEntityPreview entityType="section" data={section} />
      </button>
    );
  }

  const data =
    entityType === 'task'
      ? tasks.find((t) => t.id === id)
      : projects.find((p) => p.id === id);

  if (!data) {
    return (
      <UnavailableChip entityType={entityType} fallbackLabel={fallbackLabel} />
    );
  }

  return (
    <button
      onClick={() =>
        navigate(
          entityType === 'task' ? `/tasks?taskId=${id}` : `/projects/${id}`
        )
      }
      className="my-1 block w-full text-left"
    >
      <InlineEntityPreview entityType={entityType} data={data} />
    </button>
  );
}
