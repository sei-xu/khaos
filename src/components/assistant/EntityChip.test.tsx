import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { EntityChip } from './EntityChip';

const navigate = vi.fn();
const empty = () => ({ data: [] });

vi.mock('react-router-dom', () => ({ useNavigate: () => navigate }));
vi.mock('../../hooks/useHierarchy', () => ({
  useTasks: () => empty(),
  useProjects: () => empty(),
  useFields: () => empty(),
  useSections: () => empty(),
}));
vi.mock('../../hooks/useEvents', () => ({ useEvents: () => empty() }));
vi.mock('../../hooks/useTimeTracking', () => ({
  useAllTaskLogs: () => empty(),
}));
vi.mock('../../hooks/useRoutines', () => ({
  useRoutines: () => ({ data: [{ id: 'r1', name: 'Academia' }] }),
}));
// Only reached by the other branches, and they pull in the Supabase client.
vi.mock('./InlineEntityPreview', () => ({ InlineEntityPreview: () => null }));
vi.mock('./InlineEventPreview', () => ({ InlineEventPreview: () => null }));

describe('EntityChip routine variant', () => {
  beforeEach(() => navigate.mockClear());

  it('shows the routine name, not its id', () => {
    const html = renderToStaticMarkup(
      <EntityChip entityType="routine" id="r1" />
    );
    expect(html).toContain('Academia');
    expect(html).not.toContain('r1');
  });

  it('navigates to the routines list on click', () => {
    const chip = EntityChip({ entityType: 'routine', id: 'r1' });
    chip.props.onClick();
    expect(navigate).toHaveBeenCalledWith('/routines');
  });

  it('falls back to the name carried by the moment when not cached', () => {
    const html = renderToStaticMarkup(
      <EntityChip entityType="routine" id="gone" fallbackLabel="Leitura" />
    );
    expect(html).toContain('Leitura');
    expect(html).toContain('(routine unavailable)');
  });
});
