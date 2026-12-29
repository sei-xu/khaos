import { describe, it, expect } from 'vitest';
import {
  isDryHour,
  isRainProbable,
  findDryWindows,
  suggestDeparture,
  clothingBand,
  clothingAdvice,
  clothingAdviceFrom,
  dryWindowRange,
  remainingDryWindows,
  rainOutlookLine,
  isStillAhead,
  DRY_RAIN_PROB_MAX,
  DRY_PRECIP_MM_MAX,
  COLD_MAX_C,
  HOT_MIN_C,
} from './advice';
import type { HourPoint } from './forecast';

function hour(overrides: Partial<HourPoint> = {}): HourPoint {
  return {
    time: '2026-11-26T12:00',
    temperature: 20,
    apparentTemperature: 20,
    precipitationProbability: 0,
    precipitationMm: 0,
    weatherCode: 1,
    ...overrides,
  };
}

describe('isDryHour', () => {
  it('treats probability right at the threshold as NOT dry, just under as dry', () => {
    expect(
      isDryHour(hour({ precipitationProbability: DRY_RAIN_PROB_MAX - 1 }))
    ).toBe(true);
    expect(
      isDryHour(hour({ precipitationProbability: DRY_RAIN_PROB_MAX }))
    ).toBe(false);
    expect(
      isDryHour(hour({ precipitationProbability: DRY_RAIN_PROB_MAX + 1 }))
    ).toBe(false);
  });

  it('treats mm right at the threshold as NOT dry, just under as dry', () => {
    expect(isDryHour(hour({ precipitationMm: DRY_PRECIP_MM_MAX - 0.1 }))).toBe(
      true
    );
    expect(isDryHour(hour({ precipitationMm: DRY_PRECIP_MM_MAX }))).toBe(false);
  });

  it('treats a missing probability or mm as wet, not dry (no data ≠ assume clear)', () => {
    expect(
      isDryHour(hour({ precipitationProbability: null, precipitationMm: null }))
    ).toBe(false);
    expect(isDryHour(hour({ precipitationProbability: null }))).toBe(false);
    expect(isDryHour(hour({ precipitationMm: null }))).toBe(false);
  });
});

describe('findDryWindows', () => {
  it('returns a single window covering all contiguous dry hours', () => {
    const hours = [
      hour({ time: 'T00', precipitationProbability: 10 }),
      hour({ time: 'T01', precipitationProbability: 10 }),
      hour({ time: 'T02', precipitationProbability: 10 }),
    ];
    const windows = findDryWindows(hours);
    expect(windows).toHaveLength(1);
    expect(windows[0]).toEqual({ startIndex: 0, endIndex: 2 });
  });

  it('splits into multiple windows around a wet hour', () => {
    const hours = [
      hour({ precipitationProbability: 10 }),
      hour({ precipitationProbability: 90 }),
      hour({ precipitationProbability: 10 }),
      hour({ precipitationProbability: 10 }),
    ];
    const windows = findDryWindows(hours);
    expect(windows).toEqual([
      { startIndex: 0, endIndex: 0 },
      { startIndex: 2, endIndex: 3 },
    ]);
  });

  it('returns no windows when the whole day is wet', () => {
    const hours = [
      hour({ precipitationProbability: 90 }),
      hour({ precipitationProbability: 90 }),
    ];
    expect(findDryWindows(hours)).toEqual([]);
  });
});

describe('suggestDeparture', () => {
  it('picks the dry window ending closest to, and before, the target', () => {
    const windows = [
      { startIndex: 0, endIndex: 2 },
      { startIndex: 5, endIndex: 7 },
    ];
    expect(suggestDeparture(windows, 8)).toEqual({
      startIndex: 5,
      endIndex: 7,
    });
  });

  it('falls back to the closest window when none ends before the target', () => {
    const windows = [
      { startIndex: 10, endIndex: 12 },
      { startIndex: 20, endIndex: 22 },
    ];
    // target is before every window — the earliest one is "closest"
    expect(suggestDeparture(windows, 2)).toEqual({
      startIndex: 10,
      endIndex: 12,
    });
  });

  it('returns null when there are no dry windows at all', () => {
    expect(suggestDeparture([], 5)).toBeNull();
  });

  it('prefers the window that contains the target over an earlier one that ends before it', () => {
    const windows = [
      { startIndex: 6, endIndex: 9 },
      { startIndex: 13, endIndex: 18 },
    ];
    expect(suggestDeparture(windows, 14)).toEqual({
      startIndex: 13,
      endIndex: 18,
    });
  });
});

describe('clothingBand', () => {
  it('bands at the cold/hot boundaries', () => {
    expect(clothingBand(COLD_MAX_C - 0.1)).toBe('frio');
    expect(clothingBand(COLD_MAX_C)).toBe('ameno');
    expect(clothingBand(HOT_MIN_C - 0.1)).toBe('ameno');
    expect(clothingBand(HOT_MIN_C)).toBe('calor');
  });
});

describe('clothingAdvice', () => {
  it('adds a rain mention only when rain is probable', () => {
    const hours = [hour({ apparentTemperature: 10 })];
    const dry = clothingAdvice(hours, false);
    const wet = clothingAdvice(hours, true);
    expect(dry).not.toMatch(/chuva/i);
    expect(wet).toMatch(/chuva/i);
  });

  it('gives a distinct message per band when min and max agree', () => {
    expect(clothingAdvice([hour({ apparentTemperature: 5 })], false)).not.toBe(
      clothingAdvice([hour({ apparentTemperature: 30 })], false)
    );
    expect(clothingAdvice([hour({ apparentTemperature: 20 })], false)).not.toBe(
      clothingAdvice([hour({ apparentTemperature: 30 })], false)
    );
  });

  it('warms up: leads with the earlier (colder) band as "esquenta"', () => {
    const hours = [
      hour({ apparentTemperature: 8 }),
      hour({ apparentTemperature: 16 }),
    ];
    const advice = clothingAdvice(hours, false);
    expect(advice).toMatch(/casaco/i);
    expect(advice).toMatch(/mais tarde, conforme esquenta/i);
  });

  it('cools down: leads with the earlier (warmer) band as "esfria"', () => {
    const hours = [
      hour({ apparentTemperature: 24 }),
      hour({ apparentTemperature: 13 }),
    ];
    const advice = clothingAdvice(hours, false);
    expect(advice).toMatch(/^Roupa leve, sem casaco/);
    expect(advice).toMatch(/mais tarde, conforme esfria: casaco/i);
  });

  it('returns null when no hour has a usable apparent-temperature reading', () => {
    expect(
      clothingAdvice([hour({ apparentTemperature: null })], false)
    ).toBeNull();
    expect(clothingAdvice([], false)).toBeNull();
  });
});

describe('clothingAdviceFrom', () => {
  const coldWetDawn = hour({
    apparentTemperature: 5,
    precipitationProbability: 90,
  });
  const warmDryAfternoon = hour({
    apparentTemperature: 28,
    precipitationProbability: 0,
  });

  it('ignores hours before fromIndex, in the series and in the rain flag', () => {
    const advice = clothingAdviceFrom([coldWetDawn, warmDryAfternoon], 1);
    expect(advice).toBe(clothingAdvice([warmDryAfternoon], false));
    expect(advice).not.toContain('guarda-chuva');
  });

  it('keeps the whole series when fromIndex is negative (not today)', () => {
    const advice = clothingAdviceFrom([coldWetDawn, warmDryAfternoon], -1);
    expect(advice).toContain('frio');
    expect(advice).toContain('guarda-chuva');
  });

  it('keeps the whole series when fromIndex is 0', () => {
    expect(clothingAdviceFrom([coldWetDawn, warmDryAfternoon], 0)).toBe(
      clothingAdviceFrom([coldWetDawn, warmDryAfternoon], -1)
    );
  });

  it('returns null when the remaining hours carry no reading', () => {
    expect(
      clothingAdviceFrom([coldWetDawn, hour({ apparentTemperature: null })], 1)
    ).toBeNull();
  });
});

describe('isRainProbable', () => {
  it('treats the dry threshold itself as rain probable, just under as not', () => {
    expect(isRainProbable(DRY_RAIN_PROB_MAX)).toBe(true);
    expect(isRainProbable(DRY_RAIN_PROB_MAX - 1)).toBe(false);
  });

  it('treats a missing reading as no rain', () => {
    expect(isRainProbable(null)).toBe(false);
    expect(isRainProbable(undefined)).toBe(false);
  });
});

describe('dryWindowRange', () => {
  const hours = [
    hour({ time: '2026-11-26T09:00' }),
    hour({ time: '2026-11-26T10:00' }),
    hour({ time: '2026-11-26T11:00' }),
  ];

  it('reports an exclusive end: the start of the hour after endIndex', () => {
    expect(dryWindowRange(hours, { startIndex: 0, endIndex: 1 })).toEqual({
      startTime: '2026-11-26T09:00',
      endTime: '2026-11-26T11:00',
    });
  });

  it("falls back to that day's 24:00 when the window ends the series", () => {
    expect(dryWindowRange(hours, { startIndex: 1, endIndex: 2 })).toEqual({
      startTime: '2026-11-26T10:00',
      endTime: '2026-11-26T24:00',
    });
  });
});

// A day whose hours 00:00..n-1 are dry wherever `isDry` says so.
function day(isDry: (h: number) => boolean, length = 24): HourPoint[] {
  return Array.from({ length }, (_, h) =>
    hour({
      time: `2026-11-26T${String(h).padStart(2, '0')}:00`,
      precipitationProbability: isDry(h) ? 0 : 90,
    })
  );
}

describe('remainingDryWindows', () => {
  const windows = [
    { startIndex: 0, endIndex: 7 },
    { startIndex: 10, endIndex: 12 },
  ];

  it('drops windows already over and trims the one in progress', () => {
    expect(remainingDryWindows(windows, 8)).toEqual([windows[1]]);
    expect(remainingDryWindows(windows, 11)).toEqual([
      { startIndex: 11, endIndex: 12 },
    ]);
  });

  it('keeps everything when the current hour is not in the series', () => {
    expect(remainingDryWindows(windows, -1)).toEqual(windows);
  });
});

describe('rainOutlookLine', () => {
  it('says rain for the rest of the day when every dry window has passed', () => {
    expect(
      rainOutlookLine(
        day((h) => h < 8),
        8
      )
    ).toBe(
      'Chuva prevista pelo resto do dia — sem janela seca daqui em diante.'
    );
  });

  it('lists only what is left of the dry windows', () => {
    expect(
      rainOutlookLine(
        day((h) => h < 7 || (h >= 8 && h < 12) || h >= 22),
        9
      )
    ).toBe('Janelas sem chuva previstas hoje: 09:00–12:00, 22:00–24:00.');
  });

  it('tells a fully dry day from a fully wet one', () => {
    expect(
      rainOutlookLine(
        day(() => true),
        8
      )
    ).toBe('Sem previsão de chuva hoje.');
    expect(
      rainOutlookLine(
        day(() => false),
        8
      )
    ).toBe('Previsão de chuva o dia inteiro — sem janela seca hoje.');
  });

  it('returns null, not "chuva o dia inteiro", when no hour has a rain reading at all', () => {
    const noData = Array.from({ length: 24 }, (_, h) =>
      hour({
        time: `2026-11-26T${String(h).padStart(2, '0')}:00`,
        precipitationProbability: null,
        precipitationMm: null,
      })
    );
    expect(rainOutlookLine(noData, 8)).toBeNull();
  });
});

describe('isStillAhead', () => {
  const now = new Date('2026-11-26T11:00:00Z');

  it('rejects an event that already started, even within the current hour', () => {
    expect(isStillAhead(new Date('2026-11-26T10:00:00Z'), now)).toBe(false);
    expect(isStillAhead(new Date('2026-11-26T10:59:00Z'), now)).toBe(false);
  });

  it('keeps an event starting now or later', () => {
    expect(isStillAhead(now, now)).toBe(true);
    expect(isStillAhead(new Date('2026-11-26T11:30:00Z'), now)).toBe(true);
  });
});
