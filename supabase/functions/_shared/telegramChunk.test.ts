import { describe, it, expect } from 'vitest';
import { findChunkEnd, splitMessage } from './telegramChunk';

describe('findChunkEnd', () => {
  it('returns the text length when it already fits', () => {
    expect(findChunkEnd('short', 100)).toBe(5);
  });

  it('prefers the last space before the limit over a hard cut', () => {
    const text = 'aaaa bbbb cccc';
    expect(findChunkEnd(text, 12)).toBe(10); // "aaaa bbbb " — up to and including the space
  });

  it('never splits inside an <a href="..."> tag', () => {
    const text = `x${'y'.repeat(8)}<a href="https://example.com/very/long/path">label</a>z`;
    const end = findChunkEnd(text, 20);
    const before = text.slice(0, end);
    const openTags = (before.match(/</g) ?? []).length;
    const closeTags = (before.match(/>/g) ?? []).length;
    expect(openTags).toBe(closeTags);
  });

  it('never splits inside an &amp; entity', () => {
    const text = `${'x'.repeat(18)}&amp;${'y'.repeat(20)}`;
    const end = findChunkEnd(text, 20);
    const before = text.slice(0, end);
    expect(before.includes('&') ? before.includes('&amp;') : true).toBe(true);
  });
});

describe('splitMessage', () => {
  const link = '<a href="https://example.com/p">Nome bem comprido da task</a>';
  const openTags = (part: string) => (part.match(/<a\b/g) ?? []).length;
  const closeTags = (part: string) => (part.match(/<\/a>/g) ?? []).length;

  it('keeps every word of a long answer, in parts within the limit', () => {
    const text = Array.from({ length: 2000 }, (_, i) => `w${i}`).join(' ');
    const parts = splitMessage(text, 4096);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.every((part) => part.length <= 4096)).toBe(true);
    expect(parts.join('')).toBe(text);
  });

  it('moves a link whose label straddles the limit to the next part', () => {
    const parts = splitMessage(`${'x'.repeat(30)} ${link} fim`, 80);
    expect(parts).toEqual([`${'x'.repeat(30)} `, `${link} fim`]);
  });

  it('never leaves a tag open when there is no space outside the links', () => {
    const parts = splitMessage(`${link}${link}${link}`, 100);
    expect(parts).toEqual([link, link, link]);
    expect(parts.every((p) => openTags(p) === closeTags(p))).toBe(true);
  });

  it('sends the bare label of a link too big for any part', () => {
    const parts = splitMessage(link, 20);
    expect(parts.join('')).toBe('Nome bem comprido da task');
    expect(parts.every((part) => part.length <= 20)).toBe(true);
  });

  it('never splits an entity or a surrogate pair on a hard cut', () => {
    expect(splitMessage('xxxxxxxx&amp;yy', 10)).toEqual([
      'xxxxxxxx',
      '&amp;yy',
    ]);
    expect(splitMessage('abc\u{1F600}d', 4)).toEqual(['abc', '\u{1F600}d']);
  });
});
