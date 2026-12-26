import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Chamber, Section, Swatch } from './vaultUI';
import { formatRange } from '../../lib/range';
import {
  StatusBadge,
  PriorityBadge,
  StatusPicker,
  PriorityPicker,
  FieldBadge,
  ProjectChip,
  DueBadge,
  ScheduledBadge,
  TaskProgressBar,
  Tag,
  TagSuggestion,
  MomentTagChip,
} from '../../components/common/ui';
import { ChangeBadge } from '../../components/assistant/ChangeBadge';
import ProjectRow from '../../components/projects/ProjectRow';
import SectionChip from '../../components/projects/SectionChip';
import SectionRow from '../../components/projects/SectionRow';
import TaskRow from '../../components/tasks/TaskRow';
import TaskCard from '../../components/tasks/TaskCard';
import { InlineEntityPreview } from '../../components/assistant/InlineEntityPreview';
import { TaskPillBody } from '../DashboardPage';
import { InlineEventPreview } from '../../components/assistant/InlineEventPreview';
import RoutineCard from '../../components/routines/RoutineCard';
import DueEditor from '../../components/common/DueEditor';
import TargetEditor, {
  TargetBadge,
  TargetToggle,
} from '../../components/common/TargetEditor';
import { minutesToHuman } from '../../lib/dateUtils';
import { STATUSES, PRIORITIES } from '../../lib/constants';
import { FIELDS_CONFIG, FIELD_EMOJI } from '../../lib/fieldsConfig';
import type {
  Status,
  Priority,
  Project,
  Section as SectionRecord,
  Task,
  Event,
  RoutineWithField,
} from '../../lib/types';

const SAMPLE_CHANGES = [
  {
    field: 'status' as const,
    label: 'Status',
    from: 'todo',
    to: 'in_progress',
  },
  {
    field: 'priority' as const,
    label: 'Priority',
    from: 'medium',
    to: 'urgent',
  },
  { field: 'due' as const, label: 'Due', from: null, to: '2026-07-20' },
  { field: 'estimate' as const, label: 'Estimate', from: null, to: '120' },
];

const SAMPLE_PROJECT: Project = {
  id: 'sample',
  name: 'Roadmap Q3',
  status: 'in_progress',
  priority: 'high',
  due: '2026-09-30',
  target: '["2026-07-01 00:00:00+00","2026-09-30 00:00:00+00")',
  field_id: null,
  doc_reference: null,
  deleted_at: null,
};

const SAMPLE_SECTION: SectionRecord = {
  id: 'sample',
  name: 'Design Review',
  status: 'todo',
  priority: 'medium',
  due: '2026-08-15',
  target: null,
  project_id: null,
  doc_reference: null,
  deleted_at: null,
  is_infinite: false,
};

const SAMPLE_TASK: Task = {
  id: 'sample',
  name: 'Redesign the empty states',
  status: 'in_progress',
  priority: 'high',
  due: '2026-08-10',
  estimate: 90,
  target: null,
  section_id: null,
  deleted_at: null,
  backlog_rank: null,
  place_id: null,
};

// Every field populated at once -- not a realistic task, a stress test for
// how the row degrades at mobile widths when nothing is empty.
const SAMPLE_PROJECT_FULL: Project = {
  ...SAMPLE_PROJECT,
  id: 'sample-full',
  name: 'A genuinely long project name to stress-test wrapping',
};
const SAMPLE_SECTION_FULL: SectionRecord = {
  ...SAMPLE_SECTION,
  id: 'sample-full',
  name: 'A genuinely long section name to stress-test wrapping',
  target: '["2026-08-01 00:00:00+00","2026-08-10 00:00:00+00")',
};
const SAMPLE_TASK_FULL: Task = {
  ...SAMPLE_TASK,
  id: 'sample-full',
  name: 'A genuinely long task name to stress-test wrapping',
  target: '["2026-08-01 00:00:00+00","2026-08-10 00:00:00+00")',
};

const SAMPLE_EVENT_FIXED: Event = {
  id: 'sample-fixed',
  name: 'Design review',
  event_type: 'fixed',
  duration: '["2026-08-01 14:00:00+00","2026-08-01 15:00:00+00")',
  project_id: null,
  task_id: null,
  field_id: null,
  routine_id: null,
  routine_day: null,
  routine_status: null,
  recurrent: false,
  deleted_at: null,
  google_event_id: null,
  google_calendar_id: null,
  google_etag: null,
  google_location: null,
  google_synced_at: null,
  sync_dirty: false,
  place_id: null,
  location_text: null,
  transport_mode: null,
  arrive_early_minutes: null,
};
const SAMPLE_EVENT_SCHEDULED: Event = {
  ...SAMPLE_EVENT_FIXED,
  id: 'sample-scheduled',
  name: 'Work on empty states',
  event_type: 'scheduled',
  duration: '["2026-08-02 09:00:00+00","2026-08-02 11:00:00+00")',
};
const SAMPLE_EVENT_ROUTINE: Event = {
  ...SAMPLE_EVENT_FIXED,
  id: 'sample-routine',
  name: 'Weekly planning',
  event_type: 'routine',
  duration: '["2026-08-03 08:00:00+00","2026-08-03 08:30:00+00")',
  recurrent: true,
};

const SAMPLE_ROUTINE: RoutineWithField = {
  id: 'sample',
  name: 'Gym',
  frequency: '3x_week',
  preferred_time: 'morning',
  estimate: 60,
  constraints: 'Can be done anytime the gym is open — no fixed slot needed.',
  active: true,
  field_id: null,
  task_id: null,
  fields: null,
};

export default function SigilsPage() {
  const [status, setStatus] = useState<Status>('in_progress');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDraft, setDueDraft] = useState<string | null>('2026-08-01');
  const [targetSimple, setTargetSimple] = useState<string | null>(
    '["2026-08-01 00:00:00+00",)'
  );
  const [targetSimpleTime, setTargetSimpleTime] = useState<string | null>(
    '["2026-08-01 09:00:00+00",)'
  );
  const [targetRange, setTargetRange] = useState<string | null>(
    '["2026-08-01 00:00:00+00","2026-08-15 00:00:00+00")'
  );
  const [targetRangeTime, setTargetRangeTime] = useState<string | null>(
    '["2026-08-01 09:00:00+00","2026-08-15 18:00:00+00")'
  );
  // Built from local Date parts (not "+00" literals) so the stored shapes
  // are local midnight / 23:59 in any timezone.
  // Single-day target as effectiveEnd stores it -- should show just the
  // start date plus "+ end", never a "· 23:59".
  const [targetSingleDayStored, setTargetSingleDayStored] = useState<
    string | null
  >(() =>
    formatRange(new Date(2026, 7, 1), new Date(2026, 7, 1, 23, 59, 59, 999))
  );
  // Multi-day target with no time on either end -- the end date shows with
  // no "· 23:59" next to it.
  const [targetRangeNoTime, setTargetRangeNoTime] = useState<string | null>(
    () =>
      formatRange(new Date(2026, 7, 1), new Date(2026, 7, 15, 23, 59, 59, 999))
  );
  const [estimateDraft, setEstimateDraft] = useState('120');
  const fieldNames = Object.keys(FIELDS_CONFIG);
  const sampleField = fieldNames[0];

  // Seeds the same react-query cache TaskRow's useSequenceCounts reads
  // from, purely so the "full row" stress-test swatch below can show a
  // populated sequence indicator too -- this docs page is the only
  // consumer, real task data is untouched.
  const queryClient = useQueryClient();
  useEffect(() => {
    queryClient.setQueryData(
      ['tasksSequence'],
      [
        { task_previous: 'sample-full-before-1', task_next: 'sample-full' },
        { task_previous: 'sample-full-before-2', task_next: 'sample-full' },
        { task_previous: 'sample-full', task_next: 'sample-full-after-1' },
      ]
    );
  }, [queryClient]);

  return (
    <Chamber
      index="V"
      name="The Sigils"
      tagline="Status, priority, fields, dates, tags — marks that carry meaning"
    >
      <div className="mb-10">
        <h2 className="text-nyx-100 mb-3 font-serif text-2xl">
          Part I — The Entities
        </h2>
        <p className="text-nyx-400 text-caption mb-8 max-w-prose leading-relaxed">
          The real rows saved in tables (
          <code className="text-eros-400">fields</code>,{' '}
          <code className="text-eros-400">projects</code>,{' '}
          <code className="text-eros-400">sections</code>,{' '}
          <code className="text-eros-400">tasks</code>, and the rest), each with
          its own identity — not just a value pulled from a fixed vocabulary
          (that&rsquo;s Part II, below).
        </p>
        <p className="text-nyx-400 text-caption mb-8 max-w-prose leading-relaxed">
          <b className="text-nyx-200">Chip vs. badge, where it matters:</b> a{' '}
          <b>chip</b> stands in for a specific saved record — it has an
          identity, so it can be clicked through to that record or removed from
          where it&rsquo;s attached (
          <code className="text-eros-400">ProjectChip</code>,{' '}
          <code className="text-eros-400">Tag</code>). A <b>badge</b> just
          renders one field&rsquo;s current value — no identity of its own
          beyond that value, nothing to click through to (
          <code className="text-eros-400">StatusBadge</code>,{' '}
          <code className="text-eros-400">FieldBadge</code>). Field is the one
          entity styled as a badge rather than a chip — it reads as a tag-shaped
          label on other things (a project&rsquo;s field, a task&rsquo;s field)
          more often than as a thing in its own right, so it kept the badge
          shape it already had rather than being forced into a chip.
        </p>

        <Section title="Entities with a chip or badge">
          <Swatch label="project — chip + row">
            <ProjectChip name="Roadmap Q3" fieldName={sampleField} />
          </Swatch>
          <Swatch label="section — breadcrumb chip">
            <SectionChip
              name="Design Review"
              projectName="Roadmap Q3"
              projectField={sampleField}
            />
          </Swatch>
          <Swatch label="task — row only">
            <span className="text-nyx-500 text-caption italic">
              see Task row, below
            </span>
          </Swatch>
          <Swatch label="tag (work_tags) — chip">
            <Tag onRemove={() => {}}>design</Tag>
          </Swatch>
          <Swatch label="field — badge">
            <FieldBadge fieldName={sampleField} size="sm" />
          </Swatch>
        </Section>

        <p className="text-nyx-400 text-caption mt-2 mb-3 max-w-prose leading-relaxed">
          <b className="text-nyx-200">
            Entities that still don&rsquo;t have a defined chip or badge
          </b>{' '}
          of their own — shown elsewhere today, but not as a compact, reusable
          mark:
        </p>
        <Section title="Entities without one yet">
          <Swatch label="event">
            <span className="text-nyx-600 border-nyx-700 text-caption rounded border border-dashed px-2 py-1 italic">
              rich card in chat only (InlineEventPreview)
            </span>
          </Swatch>
          <Swatch label="task log (time entry)">
            <span className="text-nyx-600 border-nyx-700 text-caption rounded border border-dashed px-2 py-1 italic">
              folded into TaskProgressBar, no own mark
            </span>
          </Swatch>
          <Swatch label="routine">
            <span className="text-nyx-600 border-nyx-700 text-caption rounded border border-dashed px-2 py-1 italic">
              list row only (RoutinesPage)
            </span>
          </Swatch>
          <Swatch label="task item (checklist item)">
            <span className="text-nyx-600 border-nyx-700 text-caption rounded border border-dashed px-2 py-1 italic">
              checkbox + text row only
            </span>
          </Swatch>
        </Section>

        <p className="text-nyx-200 text-caption mt-2 mb-4 max-w-prose font-semibold tracking-wide uppercase">
          What each entity is, and why it looks the way it does
        </p>
        <dl className="text-caption max-w-prose space-y-4 leading-relaxed">
          <div>
            <dt className="text-nyx-200 font-semibold">Field</dt>
            <dd className="text-nyx-400 mb-3">
              The top-level life-domain a project (and by extension its tasks)
              belongs to — Design, Costura, Programação, etc. It carries the
              strongest, most saturated color signal of any entity (all 11, in
              the table below) because it&rsquo;s the highest grouping level in
              the app; every other color system (status, priority) is
              deliberately more restrained by comparison.
            </dd>
            <div className="flex items-center gap-2">
              <span className="text-nyx-600">e.g. a project in Design:</span>
              <ProjectChip name="Roadmap Q3" fieldName="Design" />
            </div>

            <p className="text-nyx-200 mt-6 mb-2 font-semibold tracking-wide uppercase">
              Field, everywhere it needs to render
            </p>
            <p className="text-nyx-400 text-caption mb-3 leading-relaxed">
              Same <code className="text-eros-400">FieldBadge</code> shown above
              works as the chat chip too — no new component needed, chat already
              renders real React (
              <code className="text-eros-400">EntityChip</code> does this for
              task/project/event today). <em>Not yet wired:</em>{' '}
              <code className="text-eros-400">ChatEntityType</code> only
              recognizes <code className="text-eros-400">task</code>/
              <code className="text-eros-400">project</code>/
              <code className="text-eros-400">event</code> tokens — adding{' '}
              <code className="text-eros-400">field</code> is a real follow-up,
              not done here.
            </p>
            <div className="border-nyx-700 overflow-hidden rounded-md border">
              <table className="text-caption w-full">
                <thead>
                  <tr className="border-nyx-700 border-b">
                    <th className="text-nyx-500 px-2 py-1 text-left font-semibold tracking-wide uppercase">
                      Field
                    </th>
                    <th className="text-nyx-500 px-2 py-1 text-left font-semibold tracking-wide uppercase">
                      App / chat
                    </th>
                    <th className="text-nyx-500 px-2 py-1 text-left font-semibold tracking-wide uppercase">
                      Telegram
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {fieldNames.map((name) => (
                    <tr
                      key={name}
                      className="border-nyx-700 border-b last:border-b-0"
                    >
                      <td className="text-nyx-500 px-2 py-1.5">{name}</td>
                      <td className="px-2 py-1.5">
                        <FieldBadge fieldName={name} size="md" />
                      </td>
                      <td className="text-nyx-300 px-2 py-1.5 font-mono">
                        {FIELD_EMOJI[name]} {name.toUpperCase()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <dt className="text-nyx-200 font-semibold">Project</dt>
            <dd className="text-nyx-400 mb-3">
              The container tasks belong to — the level users actually organize
              around. Both marks below put the icon on the left and render the
              name bold, but never colored on its own —{' '}
              <b className="text-nyx-200">confirmed deliberate:</b> a project is
              always colored by its field, never its own separate color. The row
              also carries the field color as a left-edge accent, so it reads as
              the same entity as the chip at a glance even without the icon.
            </dd>
            <Section title="Project chip">
              <Swatch label="icon + name">
                <ProjectChip name="Roadmap Q3" fieldName="Design" />
              </Swatch>
            </Section>
            <Section title="Project row">
              <Swatch label="icon + status + name + priority/target/due + counts">
                <div className="w-[560px]">
                  <ProjectRow
                    project={SAMPLE_PROJECT}
                    fieldName="Design"
                    sectionCount={3}
                    taskCount={12}
                  />
                </div>
              </Swatch>
              <Swatch label="full, mobile (390px, every field populated)">
                <div className="border-nyx-700 w-[390px] rounded-md border p-2">
                  <ProjectRow
                    project={SAMPLE_PROJECT_FULL}
                    fieldName="Design"
                    sectionCount={12}
                    taskCount={148}
                  />
                </div>
              </Swatch>
            </Section>
          </div>
          <div>
            <dt className="text-nyx-200 font-semibold">Section</dt>
            <dd className="text-nyx-400 mb-3">
              A named grouping of tasks inside one project (kanban-column
              shaped). Recently redesigned with collapse/expand and up/down
              reordering. Same chip/row pair as Project, one level down — the
              chip is a breadcrumb (parent project first, the same{' '}
              <code className="text-eros-400">ProjectChip</code> from above
              carrying the field color, then the section&rsquo;s own plain
              name), and the row is{' '}
              <code className="text-eros-400">ProjectRow</code>&rsquo;s own
              shape with the name swapped for that same breadcrumb and no
              section/task count, since a section has nothing of its own to
              count.
            </dd>
            <Section title="Section chip">
              <Swatch label="project > name">
                <SectionChip
                  name="Design Review"
                  projectName="Roadmap Q3"
                  projectField="Design"
                />
              </Swatch>
            </Section>
            <Section title="Section row">
              <Swatch label="status + project > name + priority/target/due">
                <div className="w-[560px]">
                  <SectionRow
                    section={SAMPLE_SECTION}
                    projectName="Roadmap Q3"
                    fieldName="Design"
                  />
                </div>
              </Swatch>
              <Swatch label="full, mobile (390px, every field populated)">
                <div className="border-nyx-700 w-[390px] rounded-md border p-2">
                  <SectionRow
                    section={SAMPLE_SECTION_FULL}
                    projectName="Roadmap Q3"
                    fieldName="Design"
                  />
                </div>
              </Swatch>
            </Section>
          </div>
          <div>
            <dt className="text-nyx-200 font-semibold">Task</dt>
            <dd className="text-nyx-400 mb-3">
              The atomic unit of work — the entity everything else in this app
              ultimately organizes around. Already has a real row (
              <code className="text-eros-400">TaskRow</code>), just no separate
              small chip — see &ldquo;Compact vs. expanded chips&rdquo; below
              for why. Column order almost matches Project/Section&rsquo;s rows
              (status, name, priority, target, due) but not quite:{' '}
              <code className="text-eros-400">TaskRow</code> has no field badge
              inline — the project it belongs to renders as a second line (
              <code className="text-eros-400">ProjectChip</code>) below the row
              instead of a leading icon on the same line.
            </dd>
            <Section title="Task row">
              <Swatch label="status + name + priority/target/due, project on its own line">
                <div className="w-[560px]">
                  <TaskRow
                    task={SAMPLE_TASK}
                    onOpen={() => {}}
                    projectName="Roadmap Q3"
                    projectField="Design"
                  />
                </div>
              </Swatch>
              <Swatch label="full, every field populated">
                <div className="border-nyx-700 w-[560px] rounded-md border p-2">
                  <TaskRow
                    task={SAMPLE_TASK_FULL}
                    onOpen={() => {}}
                    projectName="Roadmap Q3"
                    projectField="Design"
                  />
                </div>
              </Swatch>
            </Section>

            <p className="text-nyx-400 text-caption mt-2 mb-3 max-w-prose leading-relaxed">
              <b className="text-nyx-200">Width ladder</b> — the same full,
              every-field-populated row at every container width the app
              actually renders it in: Priority board columns (256px), Kanban
              columns / the Backlog drawer (320px), the mobile viewport (390px),
              the chat preview&rsquo;s old fixed width (480px, now variable —
              see the inline chip below), the desktop Task row (560px), and a
              wide section column (780px).{' '}
              <code className="text-eros-400">TaskRow</code>&rsquo;s own{' '}
              <code className="text-eros-400">@container</code> decides the
              stack-vs-inline layout, and the container-width classes in{' '}
              <code className="text-eros-400">taskRowBadgeVisibility.ts</code>{' '}
              decide which badges hide at which width — not a viewport
              breakpoint — this is the surface that actually proves it degrades
              right, since there&rsquo;s no DOM test for it (see CLAUDE.md).
            </p>
            <Section title="Task row — width ladder" nowrap>
              {[256, 320, 390, 480, 560, 780].map((width) => (
                <Swatch key={width} label={`${width}px`}>
                  <div
                    className="border-nyx-700 rounded-md border p-2"
                    style={{ width }}
                  >
                    <TaskRow
                      task={SAMPLE_TASK_FULL}
                      onOpen={() => {}}
                      projectName="Roadmap Q3"
                      projectField="Design"
                    />
                  </div>
                </Swatch>
              ))}
            </Section>

            <p className="text-nyx-400 text-caption mt-2 mb-3 max-w-prose leading-relaxed">
              The other task-name renderers unified on{' '}
              <code className="text-eros-400">TaskName</code> (
              <code className="text-eros-400">
                src/components/tasks/TaskName.tsx
              </code>
              ) — a Kanban/Priority card (no clamp at all, since the column
              scrolls vertically and the next card just moves down), a Dashboard
              pill, and the chat/confirmation inline chip.
            </p>
            <Section title="Unified forms">
              <Swatch label="Kanban/Priority card (TaskCard, 256px column)">
                <div style={{ width: 256 }}>
                  <TaskCard
                    task={SAMPLE_TASK_FULL}
                    onOpen={() => {}}
                    projectInfo={{ name: 'Roadmap Q3', fieldName: 'Design' }}
                    secondary="priority"
                  />
                </div>
              </Swatch>
              <Swatch label="Dashboard pill (TaskPillBody)">
                <div
                  className="border-nyx-700 bg-nyx-800 text-nyx-200 text-caption flex items-stretch gap-1 rounded-lg border py-1.5 pr-2 pl-1 text-left"
                  style={{ width: 280 }}
                >
                  <span className="flex min-w-0 flex-1 flex-col items-start gap-1 text-left">
                    <TaskPillBody
                      task={SAMPLE_TASK_FULL}
                      projectName="Roadmap Q3"
                      projectField="Design"
                    >
                      <TargetBadge
                        target={SAMPLE_TASK_FULL.target as string | null}
                      />
                    </TaskPillBody>
                  </span>
                </div>
              </Swatch>
              <Swatch label="Chat / confirmation chip (InlineEntityPreview, no fixed max-width)">
                <div style={{ width: 280 }}>
                  <InlineEntityPreview
                    entityType="task"
                    data={SAMPLE_TASK_FULL}
                  />
                </div>
              </Swatch>
            </Section>
          </div>
          <div>
            <dt className="text-nyx-200 font-semibold">Tag (work_tags)</dt>
            <dd className="text-nyx-400">
              A freeform label a task can carry, many-to-many. Every tag renders
              in the same single Pontus tone regardless of what the tag says —
              text is what differentiates them, not color. Reasonable inference:
              this avoids needing to store or assign a color per tag (there
              could be dozens), unlike Field&rsquo;s fixed, small, curated set.
              Not a pill shape like every other badge here —{' '}
              <code className="text-eros-400">rounded-sm</code>, a solid
              (&ldquo;lined&rdquo;) border, and mono type read closer to a
              hashtag label. A second, distinct tag type exists on moments/notes
              — <code className="text-eros-400">moment_tags</code> is a small
              curated vocabulary (each row has synonyms), not a freeform label,
              so it renders as{' '}
              <code className="text-eros-400">MomentTagChip</code>: same shape,
              Hypnos instead of Pontus.
            </dd>
            <Section title="Tags">
              <Swatch label="work tag">
                <Tag onRemove={() => {}}>design</Tag>
              </Swatch>
              <Swatch label="moment tag">
                <MomentTagChip onRemove={() => {}}>breakthrough</MomentTagChip>
              </Swatch>
              <Swatch label="suggestion">
                <TagSuggestion onClick={() => {}}>urgent</TagSuggestion>
              </Swatch>
            </Section>
          </div>
          <div>
            <dt className="text-nyx-200 font-semibold">Event</dt>
            <dd className="text-nyx-400">
              A calendar entry, optionally linked to a task or project. The
              least-marked entity in the app today — no compact chip, no
              expanded row, only a rich card in chat and the full modal — no
              expanded row of its own, since it&rsquo;s already always read
              alongside the calendar it lives on.
            </dd>
            <Section title="Event, in chat">
              <Swatch label="fixed">
                <div className="w-72">
                  <InlineEventPreview
                    event={SAMPLE_EVENT_FIXED}
                    projectName="Roadmap Q3"
                    projectField="Design"
                  />
                </div>
              </Swatch>
              <Swatch label="scheduled">
                <div className="w-72">
                  <InlineEventPreview
                    event={SAMPLE_EVENT_SCHEDULED}
                    taskName="Redesign the empty states"
                    projectName="Roadmap Q3"
                    projectField="Design"
                    progress={{
                      loggedMinutes: 90,
                      estimateMinutes: 120,
                      pct: 75,
                      level: 'ok',
                    }}
                  />
                </div>
              </Swatch>
              <Swatch label="routine">
                <div className="w-72">
                  <InlineEventPreview
                    event={SAMPLE_EVENT_ROUTINE}
                    projectName="Roadmap Q3"
                    projectField="Design"
                  />
                </div>
              </Swatch>
            </Section>
            <p className="text-nyx-400 text-caption mb-3 max-w-prose leading-relaxed">
              The calendar renders the same event with the exact same{' '}
              <code className="text-eros-400">EVENT_TYPE_META</code> lookup
              (bg/text/border/borderStyle) — same classes shown below, copied
              from <code className="text-eros-400">CalendarView.tsx</code>. The
              one deliberate difference: a{' '}
              <code className="text-eros-400">border-l-2</code> accent on the
              calendar block vs.{' '}
              <code className="text-eros-400">border-l-4</code> on the chat card
              — calendar blocks are dense, small, often 30 minutes tall, so a
              thinner accent fits; the chat card has room for a bolder one.
              Confirmed deliberate, not drift.
            </p>
            <Section title="Event, on the calendar">
              <Swatch label="fixed">
                <div className="border-pontus-400 bg-pontus-500/10 text-pontus-400 flex w-48 flex-col overflow-hidden rounded border-l-2 border-solid px-1.5 py-0.5 text-left text-[11px] leading-tight">
                  <span className="shrink-0 truncate font-medium">
                    Design review
                  </span>
                  <ProjectChip
                    name="Roadmap Q3"
                    fieldName="Design"
                    className="mt-0.5 shrink-0"
                  />
                </div>
              </Swatch>
              <Swatch label="scheduled">
                <div className="border-hypnos-400 bg-hypnos-500/10 text-hypnos-400 flex w-48 flex-col overflow-hidden rounded border-l-2 border-dotted px-1.5 py-0.5 text-left text-[11px] leading-tight">
                  <span className="shrink-0 truncate font-medium">
                    Work on empty states
                  </span>
                  <ProjectChip
                    name="Roadmap Q3"
                    fieldName="Design"
                    className="mt-0.5 shrink-0"
                  />
                </div>
              </Swatch>
              <Swatch label="routine">
                <div className="border-pontus-400 bg-pontus-500/10 text-pontus-400 flex w-48 flex-col overflow-hidden rounded border-l-2 border-dotted px-1.5 py-0.5 text-left text-[11px] leading-tight">
                  <span className="shrink-0 truncate font-medium">
                    Weekly planning
                  </span>
                  <ProjectChip
                    name="Roadmap Q3"
                    fieldName="Design"
                    className="mt-0.5 shrink-0"
                  />
                </div>
              </Swatch>
            </Section>
          </div>
          <div>
            <dt className="text-nyx-200 font-semibold">
              Task log (time entry)
            </dt>
            <dd className="text-nyx-400 mb-3">
              One logged span of time against a task. Never shown individually
              as a chip or badge — always folded into{' '}
              <code className="text-eros-400">TaskProgressBar</code>&rsquo;s
              aggregate. Reasonable inference: a single time entry isn&rsquo;t a
              meaningful unit to a user on its own, only the running total is.
              It does have one real per-entry visual, though — the
              calendar&rsquo;s logged-time rail (a thin bar next to each event
              block, plus a floating label), shown when &ldquo;show logged
              time&rdquo; is toggled on.
            </dd>
            <Section title="Task log, on the calendar">
              <Swatch label="rail + label">
                <div className="relative h-16 w-40">
                  <div className="bg-nyx-100 absolute top-2 right-1 h-10 w-1 rounded-sm" />
                  <div className="bg-nyx-900/95 text-nyx-400 absolute top-1 right-1.5 max-w-[85%] rounded px-1 py-0.5 text-right font-mono text-[9px] leading-tight">
                    <span className="text-nyx-200 block truncate">
                      Redesign empty states
                    </span>
                    9:00–10:30
                  </div>
                </div>
              </Swatch>
            </Section>
          </div>
          <div>
            <dt className="text-nyx-200 font-semibold">Routine</dt>
            <dd className="text-nyx-400 mb-3">
              A recurring task template (frequency + preferred time). Confirmed:
              no prior chip/mockup exists for it — only{' '}
              <code className="text-eros-400">RoutineCard</code>, the real list
              row from <code className="text-eros-400">RoutinesPage</code>{' '}
              (extracted into its own component so it could be demoed here
              directly, instead of a lookalike). Same reasoning as Section: read
              only in its own list today, no compact chip or chat mention.
            </dd>
            <Section title="Routine row">
              <Swatch label="name + frequency + time + estimate">
                <div className="w-[420px]">
                  <RoutineCard routine={SAMPLE_ROUTINE} />
                </div>
              </Swatch>
            </Section>
          </div>
          <div>
            <dt className="text-nyx-200 font-semibold">
              Task item (checklist item)
            </dt>
            <dd className="text-nyx-400">
              One row of a task&rsquo;s checklist. Confirmed: does not need a
              mark of its own — it&rsquo;s never referenced from outside the
              task that owns it, unlike every other entity here.
            </dd>
          </div>
        </dl>
      </div>

      <div className="border-nyx-700 mb-10 border-t pt-10">
        <h2 className="text-nyx-100 mb-3 font-serif text-2xl">
          Part II — The Dominions
        </h2>
        <p className="text-nyx-400 text-caption mb-8 max-w-prose leading-relaxed">
          Every deity claims dominion over one field&rsquo;s values — Eros rules
          the calls-to-act statuses, Tartarus rules urgency, Gaia rules
          what&rsquo;s finished well. Not things with their own identity
          (that&rsquo;s Part I, above) — just the current value of one column,
          pulled from a fixed vocabulary.
        </p>

        <Section title="Status" nowrap>
          {STATUSES.map((s) => (
            <Swatch key={s} label={s}>
              <StatusBadge status={s} />
            </Swatch>
          ))}
        </Section>
        <Section title="Status picker">
          <Swatch label="picker">
            <StatusPicker value={status} onChange={setStatus} />
          </Swatch>
        </Section>

        <div className="border-nyx-700 text-caption mb-10 max-w-prose border-t pt-6 leading-relaxed">
          <p className="text-nyx-200 mb-3 font-semibold tracking-wide uppercase">
            How status color reads
          </p>
          <p className="text-nyx-300 mb-3">
            Grouped by what each status asks of <em>you</em>, not by a flat
            per-status color — the dot answers &ldquo;does this need me?&rdquo;
            before the label does.
          </p>
          <p className="text-nyx-400 mb-1.5">
            <span className="text-eros-400 font-semibold">
              Calls you to act
            </span>{' '}
            — planning, todo, in progress share Eros, heat rising with proximity
            (600 → 500 → 400).
          </p>
          <p className="text-nyx-400 mb-1.5">
            <span className="text-pontus-400 font-semibold">Waiting, soft</span>{' '}
            — in review is Pontus: someone else is still moving.
          </p>
          <p className="text-nyx-400 mb-1.5">
            <span className="text-hypnos-400 font-semibold">
              Waiting, softer
            </span>{' '}
            — waiting-on-previous is Hypnos: asleep until its turn.
          </p>
          <p className="text-nyx-400 mb-1.5">
            <span className="text-nyx-300 font-semibold">Waiting, hard</span> —
            paused is Nyx 500: a stop you chose, drained of color.
          </p>
          <p className="text-nyx-400">
            <span className="text-gaia-500 font-semibold">Closed, well</span> —
            done is Gaia.{' '}
            <span className="text-nyx-600 font-semibold">Closed, dead</span> —
            cancelled is the deepest Nyx, <em>more</em> muted than paused —
            it&rsquo;s not dangerous, it&rsquo;s just gone. Tartarus/danger
            stays reserved for things still actively going wrong.
          </p>
        </div>

        <Section title="Priority" nowrap>
          {PRIORITIES.map((p) => (
            <Swatch key={p} label={p}>
              <PriorityBadge priority={p} />
            </Swatch>
          ))}
          <Swatch label="picker">
            <PriorityPicker value={priority} onChange={setPriority} />
          </Swatch>
        </Section>

        <Section title="Due" nowrap>
          <Swatch label="badge">
            <DueBadge due="2026-08-01" status="todo" />
          </Swatch>
          <Swatch label="badge, overdue">
            <DueBadge due="2026-01-01" status="todo" />
          </Swatch>
          <Swatch label="input">
            <DueEditor value={dueDraft} status="todo" onChange={setDueDraft} />
          </Swatch>
          <Swatch label="input, overdue">
            <DueEditor value="2026-01-01" status="todo" onChange={() => {}} />
          </Swatch>
        </Section>

        <Section title="Target" nowrap>
          <Swatch label="badge, simple">
            <TargetBadge target='["2026-08-01 00:00:00+00",)' />
          </Swatch>
          <Swatch label="badge, simple + time">
            <TargetBadge target='["2026-08-01 09:00:00+00",)' />
          </Swatch>
          <Swatch label="badge, range">
            <TargetBadge target='["2026-07-01 00:00:00+00","2026-07-15 00:00:00+00")' />
          </Swatch>
          <Swatch label="badge, range + time">
            <TargetBadge target='["2026-07-01 09:00:00+00","2026-07-15 18:00:00+00")' />
          </Swatch>
          <Swatch label="scheduled, upcoming">
            {/* Moved from Due -- a scheduled calendar slot is the
                target window actually being acted on, not the due
                deadline. Now shows the real time, not just an icon,
                and reads differently once the slot has passed. */}
            <ScheduledBadge scheduledAt="2026-08-20T14:00:00" />
          </Swatch>
          <Swatch label="scheduled, past">
            <ScheduledBadge scheduledAt="2026-07-20T14:00:00" />
          </Swatch>
        </Section>

        {/* Each input variant on its own line -- packed into one nowrap
            row like the badges above, they were hard to compare at a
            glance and easy to scroll past. */}
        <Section title="Target input, simple">
          <Swatch label="input, simple">
            <TargetEditor
              value={targetSimple}
              onChange={setTargetSimple}
              hideClear
            />
          </Swatch>
        </Section>
        <Section title="Target input, simple + time">
          <Swatch label="input, simple + time">
            <TargetEditor
              value={targetSimpleTime}
              onChange={setTargetSimpleTime}
              hideClear
            />
          </Swatch>
        </Section>
        <Section title="Target input, range">
          <Swatch label="input, range">
            <TargetEditor
              value={targetRange}
              onChange={setTargetRange}
              hideClear
            />
          </Swatch>
        </Section>
        <Section title="Target input, range + time">
          <Swatch label="input, range + time">
            <TargetEditor
              value={targetRangeTime}
              onChange={setTargetRangeTime}
              hideClear
            />
          </Swatch>
        </Section>
        <Section title="Target input, single day (stored shape)">
          <Swatch label="input, single day — no end field, no · 23:59">
            <TargetEditor
              value={targetSingleDayStored}
              onChange={setTargetSingleDayStored}
              hideClear
            />
          </Swatch>
        </Section>
        <Section title="Target input, range (no explicit time)">
          <Swatch label="input, range — end date with no · time">
            <TargetEditor
              value={targetRangeNoTime}
              onChange={setTargetRangeNoTime}
              hideClear
            />
          </Swatch>
        </Section>
        <Section title="Target input, past target suggested">
          <Swatch label="input, past target suggested">
            {/* Same dashed-outline language as TagSuggestion -- proposes a
                quick-pick value rather than an already-set one. A past
                target reads as a stale/missed window, so it's offered as a
                one-click "catch up" suggestion rather than auto-applied. */}
            <TagSuggestion
              onClick={() =>
                setTargetRange(
                  '["2026-07-10 00:00:00+00","2026-07-17 00:00:00+00")'
                )
              }
            >
              last week
            </TagSuggestion>
          </Swatch>
        </Section>
        <Section title="Target toggle" nowrap>
          {/* Shared disclosure toggle behind both the project and section
              header's target pill -- toggles open/closed, same panel chrome
              either way. */}
          <Swatch label="toggle, with target">
            <TargetToggle target={targetSimple} onChange={setTargetSimple} />
          </Swatch>
          <Swatch label="toggle, empty">
            <TargetToggle target={null} onChange={() => {}} />
          </Swatch>
        </Section>

        <Section title="Estimate" nowrap>
          <Swatch label="badge, compact">
            <TaskProgressBar
              progress={{
                loggedMinutes: 90,
                estimateMinutes: 120,
                pct: 75,
                level: 'ok',
              }}
            />
          </Swatch>
          <Swatch label="badge, over">
            <TaskProgressBar
              progress={{
                loggedMinutes: 150,
                estimateMinutes: 120,
                pct: 125,
                level: 'over',
              }}
            />
          </Swatch>
          <Swatch label="badge, full">
            <TaskProgressBar
              progress={{
                loggedMinutes: 90,
                estimateMinutes: 120,
                pct: 75,
                level: 'ok',
              }}
              size="full"
            />
          </Swatch>
          <Swatch label="input">
            {/* Matches TaskDetailModal's estimate field exactly: logged
                total (read-only) + a bare number input for the minutes,
                no pill chrome -- the progress bar above already carries
                the visual weight, this is just the raw editable value. */}
            <div className="text-nyx-400 text-caption flex items-center gap-1 font-mono">
              {minutesToHuman(90)} logged /
              <input
                type="number"
                min="0"
                value={estimateDraft}
                onChange={(e) => setEstimateDraft(e.target.value)}
                className="text-nyx-100 border-nyx-600 focus:border-eros-400 w-8 border-b bg-transparent text-center outline-none"
              />
              m
            </div>
          </Swatch>
        </Section>

        <Section title="Change badges" nowrap>
          {SAMPLE_CHANGES.map((c) => (
            <Swatch key={c.field} label={c.field}>
              <ChangeBadge change={c} />
            </Swatch>
          ))}
        </Section>

        <p className="text-nyx-500 text-caption max-w-prose leading-relaxed">
          <b className="text-nyx-300">Not yet a mark of its own:</b> sequence
          (previous/next task dependency, currently a bespoke{' '}
          <code className="text-eros-400">SequenceChip</code> local to
          TaskDetailModal after the sequencing redesign) and moments/notes (an
          entity list, not a single value — closer to Part I&rsquo;s territory
          than a column badge).
        </p>
      </div>

      <div className="border-nyx-700 border-t pt-10">
        <h2 className="text-nyx-100 mb-3 font-serif text-2xl">
          Compact vs. expanded chips
        </h2>
        <p className="text-nyx-400 text-caption mb-3 max-w-prose leading-relaxed">
          Not every entity&rsquo;s natural mark is a small pill. Some already
          have a denser, multi-field <b>expanded</b> form that plays the same
          role a compact chip would elsewhere — the{' '}
          <b className="text-nyx-200">task row is an expanded task chip</b>: no
          atomic <code className="text-eros-400">TaskChip</code> exists or is
          obviously needed, because a task without its status/ priority/due
          showing usually isn&rsquo;t useful at a glance the way a bare project
          name is.
        </p>
        <p className="text-nyx-400 text-caption max-w-prose leading-relaxed">
          Reading the rest of Part I against that lens: Section&rsquo;s header
          row and Routine&rsquo;s list row are their own expanded chips too,
          same reasoning as the task row.
        </p>
      </div>
    </Chamber>
  );
}
