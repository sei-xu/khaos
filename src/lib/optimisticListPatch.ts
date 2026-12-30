import type { QueryClient, QueryKey } from '@tanstack/react-query';
import type { Id } from './types';

// Shared by any list-backed `update` mutation that wants the edit to show
// up immediately instead of waiting on the refetch this triggers — a slow
// round-trip must never be the only path by which a fast edit (e.g. typing
// in a name field) lands on screen, nor put the old value back meanwhile.
// The mutation must use `mutationKey: key`.
export function optimisticListPatch<T extends { id: Id }>(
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
    // Only the last update in flight refetches: an earlier one would read the
    // row before the newer write reached it.
    onSettled: () =>
      qc.isMutating({ mutationKey: key }) > 1
        ? undefined
        : qc.invalidateQueries({ queryKey: key }),
  };
}
