import { describe, it, expect, vi } from 'vitest';
import { createWriteQueue } from './writeQueue';

function deferred() {
  let resolve!: () => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
const tick = () => new Promise((r) => setTimeout(r, 0));

describe('createWriteQueue', () => {
  it('sends writes to the same row one at a time and drops superseded ones', async () => {
    const write = createWriteQueue();
    const first = deferred();
    const send1 = vi.fn(() => first.promise);
    const send2 = vi.fn(() => Promise.resolve());
    const send3 = vi.fn(() => Promise.resolve());

    write('a', { name: 'P' }, send1);
    write('a', { name: 'Pl' }, send2);
    const last = write('a', { name: 'Pla' }, send3);
    await tick();
    expect(send1).toHaveBeenCalledTimes(1);
    expect(send3).not.toHaveBeenCalled();

    first.resolve();
    await last;
    expect(send2).not.toHaveBeenCalled();
    expect(send3).toHaveBeenCalledTimes(1);
  });

  it('keeps a waiting write that touches another field', async () => {
    const write = createWriteQueue();
    const first = deferred();
    const estimate = vi.fn(() => Promise.resolve());

    write('a', { name: 'x' }, () => first.promise);
    write('a', { estimate: 30 }, estimate);
    const last = write('a', { name: 'xy' }, () => Promise.resolve());
    first.resolve();
    await last;
    expect(estimate).toHaveBeenCalledTimes(1);
  });

  it('does not make one row wait for another, and survives a failure', async () => {
    const write = createWriteQueue();
    const stuck = deferred();
    const other = vi.fn(() => Promise.resolve());
    const next = vi.fn(() => Promise.resolve());

    const failed = write('a', { name: 'x' }, () => stuck.promise);
    write('b', { name: 'y' }, other);
    const after = write('a', { name: 'z' }, next);
    await tick();
    expect(other).toHaveBeenCalledTimes(1);

    stuck.reject(new Error('offline'));
    await expect(failed).rejects.toThrow('offline');
    await after;
    expect(next).toHaveBeenCalledTimes(1);
  });
});
