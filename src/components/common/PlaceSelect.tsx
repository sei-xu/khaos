import { usePlaces } from '../../hooks/usePlaces';
import { Select } from './ui';
import type { Id } from '../../lib/types';

interface PlaceSelectProps {
  value: Id | '';
  onChange: (value: Id | '') => void;
  className?: string;
  // TaskDetailModal's field renders a bare <select> with its own compact
  // styling, not the design-system Select (which wraps the native element
  // in a positioning div) — this keeps that one caller's markup instead of
  // forcing it onto the Select look it never had.
  raw?: boolean;
}

// usePlaces() + the "None"/place options, previously copy-pasted across
// EventModal, TaskDetailModal, QuickAddBar and PlacesPage's "Home place"
// field — see the PR #103 review finding about those four copies
// diverging on how a deleted place's dangling id is (or isn't) shown.
export function PlaceSelect({
  value,
  onChange,
  className,
  raw,
}: PlaceSelectProps) {
  const { data: places = [] } = usePlaces();
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) =>
    onChange(e.target.value as Id | '');
  const options = (
    <>
      <option value="">None</option>
      {places.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </>
  );

  if (raw) {
    return (
      <select value={value} onChange={handleChange} className={className}>
        {options}
      </select>
    );
  }

  return (
    <Select value={value} onChange={handleChange} className={className}>
      {options}
    </Select>
  );
}
