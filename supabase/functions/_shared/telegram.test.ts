import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import type * as Telegram from './telegram';

// telegram.ts reads Deno.env at module scope, hence the stub before importing.
const sent: Record<string, unknown>[] = [];
let sendMessage: typeof Telegram.sendMessage;

beforeAll(async () => {
  vi.stubGlobal('Deno', { env: { get: () => undefined } });
  vi.stubGlobal('fetch', async (_url: string, init: { body: string }) => {
    sent.push(JSON.parse(init.body));
    return { ok: true };
  });
  ({ sendMessage } = await import('./telegram'));
});

afterAll(() => vi.unstubAllGlobals());

describe('sendMessage', () => {
  it('sends a long HTML reply whole, with the keyboard on the last part only', async () => {
    const text = `${'palavra '.repeat(1200)}fim`;
    const inlineKeyboard = [[{ text: 'Sim', callback_data: 'c:Sim' }]];
    await sendMessage(1, text, { html: true, inlineKeyboard });

    expect(sent.length).toBe(3);
    expect(sent.map((p) => p.text).join('')).toBe(text);
    expect(sent.map((p) => p.parse_mode)).toEqual(['HTML', 'HTML', 'HTML']);
    expect(sent.map((p) => p.reply_markup)).toEqual([
      undefined,
      undefined,
      { inline_keyboard: inlineKeyboard },
    ]);
  });
});
