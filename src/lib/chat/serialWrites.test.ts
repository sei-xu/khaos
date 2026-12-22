import { describe, it, expect } from 'vitest';
import { createSerialWriter } from './serialWrites';

describe('createSerialWriter', () => {
  it('does not start a write before the previous one has settled', async () => {
    const write = createSerialWriter();
    const log: string[] = [];
    let release!: () => void;
    const slow = write(async () => {
      await new Promise<void>((res) => (release = res));
      log.push('save');
    });
    const clear = write(async () => {
      log.push('clear');
    });

    await Promise.resolve();
    expect(log).toEqual([]);
    release();
    await Promise.all([slow, clear]);
    expect(log).toEqual(['save', 'clear']);
  });

  it('keeps going after a rejected write', async () => {
    const write = createSerialWriter();
    const failed = write(() => Promise.reject(new Error('boom')));
    const next = write(async () => {});

    await expect(failed).rejects.toThrow('boom');
    await expect(next).resolves.toBeUndefined();
  });
});
