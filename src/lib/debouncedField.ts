// Pure (no React) controller behind useDebouncedField — a local draft that
// commits after a quiet window, while staying immune to the server's own
// echo of a stale value landing mid-edit. See useDebouncedField.ts for the
// React wrapper and the SectionColumn/ProjectDetailPage name inputs for the
// bug this exists to fix: a value prop driven straight by a refetch snaps
// back over whatever the user is still typing.
export interface DebouncedFieldController<T> {
  // The React wrapper outlives any single render, so it re-points the
  // controller at the current render's callback instead of letting it hold
  // the closure it was created with (which keeps seeing that render's
  // props — see useDebouncedField.ts).
  setCommit(next: (value: T) => void | Promise<unknown>): void;
  set(next: T): void;
  flush(): void;
  // Pure query, no mutation — callable from a render body (e.g.
  // useDebouncedField) without touching the controller's own state. See
  // useDebouncedField.ts.
  shouldAccept(): boolean;
  // `resetTo` only seeds the controller's own draft; it is never read back
  // (flush only commits what set() stored). Reconciling the visible value
  // with the server is the React wrapper's job, not the controller's.
  cancel(resetTo: T): void;
}

export function createDebouncedField<T>({
  value,
  commit: initialCommit,
  delay = 500,
  onSettled,
}: {
  // Starting value only — it has no effect on commits (see cancel's
  // `resetTo`); the controller does not track the server's value.
  value: T;
  // May return a promise (e.g. mutateAsync) — the in-flight count drops
  // when the commit actually settles, never from matching the server's
  // echoed value (see shouldAccept below).
  commit: (next: T) => void | Promise<unknown>;
  delay?: number;
  // Fires whenever a commit liquidates (resolved, rejected, threw, or was
  // synchronous). At that instant the in-flight count can reach zero with
  // no prop change, so a consumer that derives state from shouldAccept()
  // (the React hook) needs this to re-evaluate it — otherwise a rolled-back
  // value that equals what it already had would never reach the input.
  onSettled?: () => void;
}): DebouncedFieldController<T> {
  let commit = initialCommit;
  let draft = value;
  let dirty = false;
  // A count, not a flag: a blur/Enter flush can start a second commit while
  // a slow one is still open, and the first to settle must not declare the
  // field clean while the newer commit (and its own refetch) is still out.
  let inFlight = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function runCommit(next: T) {
    inFlight += 1;
    const settle = () => {
      // Clamped because cancel() zeroes the count outright: commits it
      // abandoned still settle afterwards and must not drive it negative.
      inFlight = Math.max(0, inFlight - 1);
      onSettled?.();
    };
    let result: void | Promise<unknown>;
    try {
      result = commit(next);
    } catch (error) {
      console.error(error);
      settle();
      return;
    }
    if (result && typeof (result as Promise<unknown>).then === 'function') {
      (result as Promise<unknown>).then(settle, settle);
    } else {
      settle();
    }
  }

  function set(next: T) {
    draft = next;
    dirty = true;
    clearTimeout(timer);
    timer = setTimeout(() => {
      dirty = false;
      runCommit(next);
    }, delay);
  }

  function flush() {
    clearTimeout(timer);
    if (!dirty) return;
    dirty = false;
    runCommit(draft);
  }

  // While any commit is in flight (or the draft is still dirty), an
  // external value is the server echoing something we already know is
  // stale — drop it. The count is decremented by runCommit once each commit
  // settles, so a failed mutation (rolled back cache) or a server-side
  // rewrite of the value can no longer leave this stuck forever.
  function shouldAccept(): boolean {
    return !dirty && inFlight === 0;
  }

  function cancel(resetTo: T) {
    clearTimeout(timer);
    dirty = false;
    inFlight = 0;
    draft = resetTo;
  }

  return {
    setCommit: (next: (value: T) => void | Promise<unknown>) => {
      commit = next;
    },
    set,
    flush,
    shouldAccept,
    cancel,
  };
}
