import { describe, it, expect } from 'vitest';
import { localDateKey, localHourKey, localMoment } from './localTime';

describe('localMoment', () => {
  it('reads the wall-clock date/hour of the given timezone, not UTC', () => {
    // 02:00 UTC is still the previous day, 23:00, in São Paulo (UTC-3).
    const at = new Date('2026-12-08T02:00:00Z');
    expect(localMoment(at, 'America/Sao_Paulo')).toEqual({
      date: '2026-12-07',
      hour: 23,
    });
    expect(localMoment(at, 'UTC')).toEqual({ date: '2026-12-08', hour: 2 });
  });

  it('normalizes midnight to hour 0 (an h24 cycle renders it as "24")', () => {
    expect(
      localMoment(new Date('2026-12-08T03:00:00Z'), 'America/Sao_Paulo')
    ).toEqual({ date: '2026-12-08', hour: 0 });
  });
});

describe('localHourKey', () => {
  it('builds the "YYYY-MM-DDTHH:00" shape HourPoint.time has', () => {
    expect(
      localHourKey(new Date('2026-12-08T12:34:56Z'), 'America/Sao_Paulo')
    ).toBe('2026-12-08T09:00');
    expect(
      localHourKey(new Date('2026-12-08T03:10:00Z'), 'America/Sao_Paulo')
    ).toBe('2026-12-08T00:00');
  });
});

describe('localDateKey', () => {
  it('matches DayForecast.date, zero-padded', () => {
    expect(localDateKey(new Date('2026-01-05T15:00:00Z'), 'UTC')).toBe(
      '2026-01-05'
    );
  });
});
