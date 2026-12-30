import { describe, it, expect } from 'vitest';
import { MutationObserver, QueryClient } from '@tanstack/react-query';
import { optimisticListPatch } from './optimisticListPatch';

interface Row {
  id: string;
  name: string;
}

describe('optimisticListPatch', () => {
  it('shows the new value while the save and the reload are still slow', async () => {
    const qc = new QueryClient();
    const key = ['rows'];
    qc.setQueryData<Row[]>(key, [{ id: '1', name: 'old' }]);
    let finish!: () => void;
    const update = new MutationObserver(qc, {
      mutationKey: key,
      mutationFn: (_vars: { id: string; patch: Partial<Row> }) =>
        new Promise<void>((resolve) => (finish = resolve)),
      ...optimisticListPatch<Row>(qc, key),
    });

    const saving = update.mutate({ id: '1', patch: { name: 'new' } });
    await new Promise((r) => setTimeout(r, 0));
    expect(qc.getQueryData<Row[]>(key)?.[0].name).toBe('new');
    finish();
    await saving;
    expect(qc.getQueryData<Row[]>(key)?.[0].name).toBe('new');
  });
});
