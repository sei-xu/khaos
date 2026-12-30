// Saves to the same row go out one at a time, in the order they were made, so
// a slow request can never land after a newer one and put old text back. A save
// still waiting its turn is dropped when a newer one rewrites all its fields.
// A request already sent is left alone: aborting it would not stop the server
// from applying it.
export function createWriteQueue() {
  interface Waiting {
    fields: string[];
    superseded: boolean;
  }
  const rows = new Map<
    string,
    { tail: Promise<unknown>; waiting: Set<Waiting> }
  >();

  return function write<T>(
    rowKey: string,
    patch: object,
    send: () => Promise<T>
  ): Promise<T | undefined> {
    const settleInto = (
      row: { tail: Promise<unknown> },
      result: Promise<unknown>
    ) => {
      row.tail = result;
      const forget = () => {
        if (row.tail === result) rows.delete(rowKey);
      };
      result.then(forget, forget);
    };

    const row = rows.get(rowKey);
    if (!row) {
      // Nothing ahead of it: goes out now.
      const idle = { tail: Promise.resolve(), waiting: new Set<Waiting>() };
      rows.set(rowKey, idle);
      const result = send();
      settleInto(idle, result);
      return result;
    }

    const entry: Waiting = { fields: Object.keys(patch), superseded: false };
    for (const older of row.waiting) {
      if (older.fields.every((f) => entry.fields.includes(f))) {
        older.superseded = true;
      }
    }
    row.waiting.add(entry);

    const run = () => {
      row.waiting.delete(entry);
      return entry.superseded ? Promise.resolve(undefined) : send();
    };
    const result = row.tail.then(run, run);
    settleInto(row, result);
    return result;
  };
}
