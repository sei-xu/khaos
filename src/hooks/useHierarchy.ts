import { useMemo } from 'react';
import {
  useQuery,
  useMutation,
  useQueryClient,
  type QueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import {
  fieldsApi,
  projectsApi,
  sectionsApi,
  tasksApi,
  taskItemsApi,
  tasksSequenceApi,
  sectionsSequenceApi,
} from '../lib/api/hierarchy';
import { momentsApi } from '../lib/api/moments';
import { orderFromEdges } from '../lib/reorder';
import type {
  Id,
  Project,
  Section,
  SectionsSequence,
  SectionPatch,
  NewSection,
  TaskPatch,
  NewTask,
  TaskItemPatch,
  NewTaskItem,
  NewField,
  FieldPatch,
  NewProject,
  ProjectPatch,
} from '../lib/types';

// ---------- Reads ----------
// Fetched as flat lists and grouped client-side — simplest correct approach
// at the scale of a single person's task manager.

export function useFields() {
  return useQuery({ queryKey: ['fields'], queryFn: fieldsApi.list });
}

// Shared Map lookup for the fields list — avoids re-deriving the same
// id -> Field map in every call site that needs to resolve a field_id.
export function useFieldsById() {
  const { data: fields = [] } = useFields();
  return useMemo(() => new Map(fields.map((f) => [f.id, f])), [fields]);
}

export function useProjects() {
  return useQuery({ queryKey: ['projects'], queryFn: projectsApi.list });
}

export function useSections() {
  return useQuery({ queryKey: ['sections'], queryFn: sectionsApi.list });
}

export function useTasks() {
  return useQuery({ queryKey: ['tasks'], queryFn: tasksApi.list });
}

export function useTasksSequence() {
  return useQuery({
    queryKey: ['tasksSequence'],
    queryFn: tasksSequenceApi.list,
  });
}

export function useSectionsSequence() {
  return useQuery({
    queryKey: ['sectionsSequence'],
    queryFn: sectionsSequenceApi.list,
  });
}

// Latest status-change timestamp per task — used to fade/hide settled tasks
// in infinite sections (see src/lib/infiniteFade.ts). Refetches alongside
// tasks since a status change writes a new moment.
export function useTaskStatusMoments() {
  return useQuery({
    queryKey: ['taskStatusMoments'],
    queryFn: momentsApi.latestTaskStatusChanges,
    staleTime: 60_000,
  });
}

export function useTaskItems(taskId: Id | undefined) {
  return useQuery({
    queryKey: ['taskItems', taskId],
    queryFn: () => taskItemsApi.listByTask(taskId as Id),
    enabled: Boolean(taskId),
  });
}

// tasks_sequence agora é só o grafo de dependências (ver
// src/hooks/useDependencies.js) — não existe mais ordenação manual de
// tasks por linked-list. Sections continuam usando sections_sequence.
export function useOrderedSectionIds(
  projectId: Id,
  sections: Section[],
  sequenceEdges: SectionsSequence[]
): Id[] {
  const ids = sections
    .filter((s) => s.project_id === projectId)
    .map((s) => s.id);
  const edges = sequenceEdges
    .filter(
      (e) => ids.includes(e.section_previous) && ids.includes(e.section_next)
    )
    .map((e) => ({ prev: e.section_previous, next: e.section_next }));
  return orderFromEdges(ids, edges);
}

// ---------- Mutations ----------

// Shared by any list-backed `update` mutation that wants the edit to show
// up immediately instead of waiting on the refetch this triggers — a slow
// round-trip must never be the only path by which a fast edit (e.g. typing
// in a name field) lands on screen.
function optimisticListPatch<T extends { id: Id }>(
  qc: QueryClient,
  key: QueryKey
) {
  return {
    onMutate: async ({ id, patch }: { id: Id; patch: Partial<T> }) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<T[]>(key);
      qc.setQueryData<T[]>(key, (old) =>
        old?.map((item) => (item.id === id ? { ...item, ...patch } : item))
      );
      return { previous };
    },
    onError: (_err: unknown, _vars: unknown, context?: { previous?: T[] }) => {
      if (context?.previous) qc.setQueryData(key, context.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  };
}

export function useFieldMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['fields'] });
  return {
    create: useMutation({
      mutationFn: (payload: NewField) => fieldsApi.create(payload),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, patch }: { id: Id; patch: FieldPatch }) =>
        fieldsApi.update(id, patch),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: Id) => fieldsApi.remove(id),
      onSuccess: invalidate,
    }),
  };
}

export function useProjectMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['projects'] });
  return {
    create: useMutation({
      mutationFn: (payload: NewProject) => projectsApi.create(payload),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, patch }: { id: Id; patch: ProjectPatch }) =>
        projectsApi.update(id, patch),
      ...optimisticListPatch<Project>(qc, ['projects']),
    }),
    remove: useMutation({
      mutationFn: (id: Id) => projectsApi.remove(id),
      onSuccess: invalidate,
    }),
  };
}

export function useSectionMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['sections'] });
  return {
    create: useMutation({
      mutationFn: (payload: NewSection) => sectionsApi.create(payload),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, patch }: { id: Id; patch: SectionPatch }) =>
        sectionsApi.update(id, patch),
      ...optimisticListPatch<Section>(qc, ['sections']),
    }),
    remove: useMutation({
      mutationFn: (id: Id) => sectionsApi.remove(id),
      onSuccess: invalidate,
    }),
    reorder: useMutation({
      mutationFn: ({ orderedIds }: { orderedIds: Id[] }) =>
        sectionsApi.persistOrder(orderedIds),
      onSuccess: () => qc.invalidateQueries({ queryKey: ['sectionsSequence'] }),
    }),
  };
}

export function useTaskMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['tasks'] });
  const invalidateStatusMoments = () =>
    qc.invalidateQueries({ queryKey: ['taskStatusMoments'] });
  return {
    create: useMutation({
      mutationFn: (payload: NewTask) => tasksApi.create(payload),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, patch }: { id: Id; patch: TaskPatch }) =>
        tasksApi.update(id, patch),
      onSuccess: (_data, variables) => {
        invalidate();
        if ('status' in variables.patch) invalidateStatusMoments();
      },
    }),
    remove: useMutation({
      mutationFn: (id: Id) => tasksApi.remove(id),
      onSuccess: invalidate,
    }),
    // reorder (linked-list) foi removido — ver comentário em tasksApi
    // acima. Ordem manual de tasks agora é useBacklogMutations().reorder,
    // em src/hooks/useBacklog.ts.
  };
}

export function useTaskItemMutations(taskId: Id) {
  const qc = useQueryClient();
  const invalidate = () =>
    qc.invalidateQueries({ queryKey: ['taskItems', taskId] });
  const onError = (err: unknown) => console.error('Task item mutation failed:', err);
  return {
    create: useMutation({
      mutationFn: (payload: NewTaskItem) => taskItemsApi.create(payload),
      onSuccess: invalidate,
      onError,
    }),
    update: useMutation({
      mutationFn: ({ id, patch }: { id: Id; patch: TaskItemPatch }) =>
        taskItemsApi.update(id, patch),
      onSuccess: invalidate,
      onError,
    }),
    remove: useMutation({
      mutationFn: (id: Id) => taskItemsApi.remove(id),
      onSuccess: invalidate,
      onError,
    }),
  };
}
