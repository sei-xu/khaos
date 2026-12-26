// Pure text-chunking helpers for telegram.ts's sendMessage, split out so
// they're unit-testable without Deno globals (telegram.ts reads
// Deno.env.get at module scope) — mirrors telegramRender.ts being kept pure
// for the same reason.

// True when cutting `text` at `idx` would break something renderTelegramMessage
// (telegramRender.ts) emitted: an HTML tag, an entity ("&amp;"), a whole
// <a href="...">label</a> link — or a surrogate pair (emoji). Telegram rejects
// the entire message ("can't parse entities") when a tag is left open, and
// tg() only logs that, so the part would silently never arrive. `<a>` is the
// only element the renderer emits; everything else in the text is escaped.
export function isUnsafeCut(text: string, idx: number): boolean {
  const upto = text.slice(0, idx);
  const lastLt = upto.lastIndexOf('<');
  const lastGt = upto.lastIndexOf('>');
  if (lastLt > lastGt) return true;
  const lastAmp = upto.lastIndexOf('&');
  if (lastAmp !== -1 && idx - lastAmp <= 10 && !upto.slice(lastAmp).includes(';')) {
    return true;
  }
  const opens = (upto.match(/<a\b/g) ?? []).length;
  const closes = (upto.match(/<\/a>/g) ?? []).length;
  if (opens > closes) return true;
  const last = upto.charCodeAt(upto.length - 1);
  return last >= 0xd800 && last <= 0xdbff;
}

// Finds the best place at or before `maxLen` to end a chunk: the last
// newline or space where cutting is safe, falling back to a hard cut nudged
// earlier until it is.
export function findChunkEnd(text: string, maxLen: number): number {
  if (text.length <= maxLen) return text.length;
  for (let i = maxLen; i > 0; i--) {
    const ch = text[i - 1];
    if ((ch === '\n' || ch === ' ') && !isUnsafeCut(text, i)) {
      return i;
    }
  }
  let end = maxLen;
  while (end > 0 && isUnsafeCut(text, end)) end--;
  return end || maxLen;
}

// Splits a message into parts of at most `maxLen` chars, each safe to send on
// its own, without dropping any of the content.
export function splitMessage(text: string, maxLen: number): string[] {
  // A link whose markup alone exceeds a whole part can't be kept in one, so
  // it goes out as its bare label.
  let rest = text.replace(
    /<a\b[^>]*>([\s\S]*?)<\/a>/g,
    (link, label: string) => (link.length > maxLen ? label : link)
  );
  const chunks: string[] = [];
  while (rest.length) {
    const end = findChunkEnd(rest, maxLen);
    chunks.push(rest.slice(0, end));
    rest = rest.slice(end).replace(/^[\n ]+/, '');
  }
  return chunks;
}
