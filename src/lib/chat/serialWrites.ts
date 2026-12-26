// Runs async writes one at a time, in the order they were requested. Used for
// the shared "chat_history" row (useChatAgent.ts): a "Clear" clicked while a
// turn's save is still in flight must land after that save, or the older
// request can reach the database last and bring the conversation back.
export function createSerialWriter() {
  let tail: Promise<void> = Promise.resolve();
  return (write: () => Promise<void>): Promise<void> => {
    const result = tail.then(write);
    // A rejected write is the caller's to handle; it must not wedge the chain.
    tail = result.catch(() => {});
    return result;
  };
}
