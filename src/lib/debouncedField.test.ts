import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createDebouncedField } from './debouncedField';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('createDebouncedField', () => {
  it('commits once, only after the quiet window following the last set', () => {
    const commit = vi.fn();
    const field = createDebouncedField({ value: '', commit, delay: 500 });

    field.set('P');
    vi.advanceTimersByTime(100);
    field.set('Pl');
    vi.advanceTimersByTime(100);
    field.set('Pla');

    expect(commit).not.toHaveBeenCalled();
    vi.advanceTimersByTime(500);
    expect(commit).toHaveBeenCalledTimes(1);
    expect(commit).toHaveBeenCalledWith('Pla');
  });

  it('restarts the debounce window on every set', () => {
    const commit = vi.fn();
    const field = createDebouncedField({ value: '', commit, delay: 500 });

    field.set('a');
    vi.advanceTimersByTime(499);
    field.set('ab');
    vi.advanceTimersByTime(499);
    expect(commit).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(commit).toHaveBeenCalledTimes(1);
    expect(commit).toHaveBeenCalledWith('ab');
  });

  it('flush commits immediately and cancels the pending timer', () => {
    const commit = vi.fn();
    const field = createDebouncedField({ value: '', commit, delay: 500 });

    field.set('abc');
    field.flush();
    expect(commit).toHaveBeenCalledTimes(1);
    expect(commit).toHaveBeenCalledWith('abc');

    vi.advanceTimersByTime(1000);
    expect(commit).toHaveBeenCalledTimes(1);
  });

  it('flush with no dirty edits commits nothing', () => {
    const commit = vi.fn();
    const field = createDebouncedField({ value: 'abc', commit, delay: 500 });

    field.flush();
    expect(commit).not.toHaveBeenCalled();
  });

  it('shouldAccept is true while the draft is clean', () => {
    const commit = vi.fn();
    const field = createDebouncedField({ value: 'abc', commit, delay: 500 });

    expect(field.shouldAccept()).toBe(true);
  });

  it('shouldAccept is false while dirty or a commit is in flight', () => {
    // Every real call site commits asynchronously (mutateAsync) so inFlight
    // stays true until the promise settles — mirror that contract here.
    const commit = vi.fn(() => new Promise<void>(() => {}));
    const field = createDebouncedField({ value: 'abc', commit, delay: 500 });

    field.set('abcd');
    expect(field.shouldAccept()).toBe(false); // dirty

    field.flush(); // commit fires, now in flight
    expect(commit).toHaveBeenCalledWith('abcd');
    expect(field.shouldAccept()).toBe(false); // in flight
  });

  it('shouldAccept is true again once the commit settles', () => {
    const commit = vi.fn();
    const field = createDebouncedField({ value: 'abc', commit, delay: 500 });

    field.set('abcd');
    field.flush();
    expect(commit).toHaveBeenCalledWith('abcd');
    expect(field.shouldAccept()).toBe(true);
  });

  it('commits through the callback set last, not the one it was built with', () => {
    const stale = vi.fn();
    const fresh = vi.fn();
    const field = createDebouncedField({
      value: '',
      commit: stale,
      delay: 500,
    });

    field.setCommit(fresh);
    field.set('abc');
    vi.advanceTimersByTime(500);

    expect(stale).not.toHaveBeenCalled();
    expect(fresh).toHaveBeenCalledWith('abc');
  });

  it('cancel discards the pending edit and commits nothing', () => {
    const commit = vi.fn();
    const field = createDebouncedField({ value: 'abc', commit, delay: 500 });

    field.set('abcd');
    field.cancel('abc');
    expect(field.shouldAccept()).toBe(true);

    vi.advanceTimersByTime(1000);
    expect(commit).not.toHaveBeenCalled();
  });

  it('calls onSettled when the commit resolves, rejects, throws or is synchronous', async () => {
    const onSettled = vi.fn();
    let resolve!: () => void;
    let reject!: (e: Error) => void;
    const commit = vi
      .fn<(v: string) => void | Promise<unknown>>()
      .mockImplementationOnce(() => new Promise<void>((r) => (resolve = r)))
      .mockImplementationOnce(
        () => new Promise<void>((_, rej) => (reject = rej))
      )
      .mockImplementationOnce(() => {
        throw new Error('boom');
      })
      .mockImplementationOnce(() => undefined);
    const field = createDebouncedField({ value: 'a', commit, onSettled });
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    field.set('b');
    field.flush();
    expect(onSettled).not.toHaveBeenCalled(); // still in flight
    resolve();
    await Promise.resolve();
    expect(onSettled).toHaveBeenCalledTimes(1);

    field.set('c');
    field.flush();
    reject(new Error('nope'));
    await Promise.resolve();
    await Promise.resolve();
    expect(onSettled).toHaveBeenCalledTimes(2);

    field.set('d');
    field.flush(); // throws synchronously
    expect(onSettled).toHaveBeenCalledTimes(3);

    field.set('e');
    field.flush(); // synchronous, no promise
    expect(onSettled).toHaveBeenCalledTimes(4);
    errorSpy.mockRestore();
  });

  // Mirrors the render body of useDebouncedField without React: the draft
  // follows `value` whenever shouldAccept(), and onSettled forces a render.
  function mountModel(serverValue: { current: string }) {
    const state = { draft: serverValue.current };
    const render = () => {
      if (field.shouldAccept() && state.draft !== serverValue.current) {
        state.draft = serverValue.current;
      }
    };
    let rejectCommit!: (e: Error) => void;
    const commit = vi.fn(
      () => new Promise<void>((_, rej) => (rejectCommit = rej))
    );
    const field = createDebouncedField({
      value: serverValue.current,
      commit,
      delay: 500,
      onSettled: render,
    });
    return {
      state,
      field,
      render,
      commit,
      type(text: string) {
        field.set(text);
        state.draft = text;
        render();
      },
      fail(e: Error) {
        rejectCommit(e);
      },
    };
  }

  it('type -> commit -> failure -> rollback -> settle brings the input back to the server value', async () => {
    const server = { current: 'A' };
    const m = mountModel(server);

    m.type('B');
    vi.advanceTimersByTime(500); // commit in flight
    expect(m.commit).toHaveBeenCalledWith('B');

    server.current = 'B'; // optimistic patch echo: rejected, in flight
    m.render();
    expect(m.state.draft).toBe('B');

    server.current = 'A'; // onError rolls the cache back to the old value
    m.render(); // still in flight: draft held
    expect(m.state.draft).toBe('B');

    m.fail(new Error('network'));
    await Promise.resolve();
    await Promise.resolve();
    // onSettled re-evaluated the render: no prop changed, yet it converges
    expect(m.state.draft).toBe('A');
  });

  it('an external rename back to the old value reaches the input once clean', async () => {
    const server = { current: 'A' };
    const m = mountModel(server);

    m.type('B');
    vi.advanceTimersByTime(500);
    server.current = 'C'; // someone else renames meanwhile: rejected
    m.render();
    expect(m.state.draft).toBe('B');
    server.current = 'A'; // and then back to the original value
    m.render();
    expect(m.state.draft).toBe('B');

    m.fail(new Error('x'));
    await Promise.resolve();
    await Promise.resolve();
    expect(m.state.draft).toBe('A');
  });
  it('holds the echo while an earlier, slower commit settles under a newer one', async () => {
    const server = { current: 'A' };
    const state = { draft: 'A' };
    const settles: Array<() => void> = [];
    const commit = vi.fn(
      () => new Promise<void>((resolve) => settles.push(resolve))
    );
    const render = () => {
      if (field.shouldAccept() && state.draft !== server.current) {
        state.draft = server.current;
      }
    };
    const field = createDebouncedField({
      value: 'A',
      commit,
      delay: 500,
      onSettled: render,
    });
    const type = (text: string) => {
      field.set(text);
      state.draft = text;
      render();
    };

    type('B');
    vi.advanceTimersByTime(500); // commit #1 ('B') in flight, slow
    type('BC');
    vi.advanceTimersByTime(500); // commit #2 ('BC') in flight too
    expect(commit).toHaveBeenNthCalledWith(1, 'B');
    expect(commit).toHaveBeenNthCalledWith(2, 'BC');

    // #1 finally lands and its refetch echoes the now-stale 'B' while #2 is
    // still in flight: the input must not snap back over what was typed.
    settles[0]();
    await Promise.resolve();
    server.current = 'B';
    render();
    expect(state.draft).toBe('BC');

    settles[1]();
    await Promise.resolve();
    server.current = 'BC';
    render();
    expect(state.draft).toBe('BC');
  });
});
