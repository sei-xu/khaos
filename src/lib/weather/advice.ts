// Pure recommendation logic over a forecast's hourly series: dry windows,
// a departure suggestion anchored on an event's start, and a clothing band
// from apparent temperature + rain. No fetch, no timezone handling — the
// caller (digest block, get_weather_forecast tool, calendar) already has
// hours in the order/timezone it cares about and passes plain indices.
import type { HourPoint } from './forecast.ts';

// A "dry" hour: rain probability strictly below this percent AND
// precipitation strictly below this many mm. At-threshold counts as wet —
// picked so the digest/calendar never calls a 40%-chance hour "dry".
export const DRY_RAIN_PROB_MAX = 40;
export const DRY_PRECIP_MM_MAX = 0.2;

// Apparent-temperature bands (°C) for the clothing suggestion.
export const COLD_MAX_C = 15; // below this: frio
export const HOT_MIN_C = 25; // at/above this: calor (between: ameno)

// An hour missing either reading is treated as wet, not dry: defaulting a
// missing probability/mm to 0 would let an unreported hour get stitched into
// a dry window and feed a departure suggestion off data Open-Meteo never
// sent.
export function isDryHour(hour: HourPoint): boolean {
  if (hour.precipitationProbability == null || hour.precipitationMm == null)
    return false;
  return (
    hour.precipitationProbability < DRY_RAIN_PROB_MAX &&
    hour.precipitationMm < DRY_PRECIP_MM_MAX
  );
}

// Mirror of the dry-hour rain gate for a single probability reading: the
// digest, the calendar chip and the get_weather_forecast tool all call an
// hour/day "rain probable" at exactly the threshold isDryHour() uses, so the
// number lives here once instead of as a literal 40 at each call site.
export function isRainProbable(
  probabilityPercent: number | null | undefined
): boolean {
  return (probabilityPercent ?? 0) >= DRY_RAIN_PROB_MAX;
}

export interface DryWindow {
  startIndex: number;
  endIndex: number;
}

// Contiguous runs of dry hours, by position in the given array (callers
// pass an already hour-ordered slice, so adjacency in the array means
// adjacency in time).
export function findDryWindows(hours: HourPoint[]): DryWindow[] {
  const windows: DryWindow[] = [];
  let start: number | null = null;
  for (let i = 0; i < hours.length; i++) {
    if (isDryHour(hours[i])) {
      if (start === null) start = i;
    } else if (start !== null) {
      windows.push({ startIndex: start, endIndex: i - 1 });
      start = null;
    }
  }
  if (start !== null)
    windows.push({ startIndex: start, endIndex: hours.length - 1 });
  return windows;
}

// Best window to leave in, given a target hour index (e.g. an event's
// start). Prefers a window that already contains the target — nothing to
// suggest leaving earlier for — then the dry window ending soonest before
// the target — leaving as late as safely possible — and falls back to the
// closest window overall (by start distance) when none ends in time.
export function suggestDeparture(
  windows: DryWindow[],
  targetIndex: number
): DryWindow | null {
  if (!windows.length) return null;
  const containing = windows.find(
    (w) => w.startIndex <= targetIndex && w.endIndex >= targetIndex
  );
  if (containing) return containing;
  const before = windows.filter((w) => w.endIndex <= targetIndex);
  if (before.length) {
    return before.reduce((best, w) => (w.endIndex > best.endIndex ? w : best));
  }
  return windows.reduce((best, w) =>
    Math.abs(w.startIndex - targetIndex) <
    Math.abs(best.startIndex - targetIndex)
      ? w
      : best
  );
}

export type ClothingBand = 'frio' | 'ameno' | 'calor';

export function clothingBand(apparentTempC: number): ClothingBand {
  if (apparentTempC < COLD_MAX_C) return 'frio';
  if (apparentTempC >= HOT_MIN_C) return 'calor';
  return 'ameno';
}

const BASE_ADVICE: Record<ClothingBand, string> = {
  frio: 'Vista uma camada extra (casaco) — está frio.',
  ameno: 'Roupa leve, sem casaco — temperatura amena.',
  calor: 'Roupas leves e respiráveis — está quente.',
};

// Phrasing for the band that comes second, e.g. "casaco de manhã, leve à
// tarde" or the reverse when a cold front arrives later in the day.
const LATER_ADVICE: Record<ClothingBand, string> = {
  frio: 'casaco',
  ameno: 'roupa leve, sem casaco',
  calor: 'roupas leves e respiráveis',
};

// Takes the hour-ordered apparent-temperature (sensação térmica) series, not
// air temperature — a single reading (e.g. the day's max) systematically
// understates the cold of an early departure. min/max alone carry no sense
// of *when* each occurs, so whichever comes first in `hours` is treated as
// "now", and the advice calls out the other band as "mais tarde" with the
// matching direction (esquenta/esfria) — otherwise a cold front arriving in
// the afternoon reads as if the day were warming up. Returns null when the
// series has no usable readings — callers should omit the advice rather
// than invent one.
export function clothingAdvice(
  hours: HourPoint[],
  rainProbable: boolean
): string | null {
  let min: { value: number; index: number } | undefined;
  let max: { value: number; index: number } | undefined;
  for (let index = 0; index < hours.length; index++) {
    const value = hours[index].apparentTemperature;
    if (value === null) continue;
    if (!min || value < min.value) min = { value, index };
    if (!max || value > max.value) max = { value, index };
  }
  if (!min || !max) return null;

  const minBand = clothingBand(min.value);
  const maxBand = clothingBand(max.value);
  let base: string;
  if (minBand === maxBand) {
    base = BASE_ADVICE[minBand];
  } else if (min.index <= max.index) {
    base = `${BASE_ADVICE[minBand]} Mais tarde, conforme esquenta: ${LATER_ADVICE[maxBand]}.`;
  } else {
    base = `${BASE_ADVICE[maxBand]} Mais tarde, conforme esfria: ${LATER_ADVICE[minBand]}.`;
  }
  return rainProbable ? `${base} Leve guarda-chuva ou capa de chuva.` : base;
}

// clothingAdvice() for the part of the day that is still ahead: both the
// series and the rain flag it feeds on are taken from `fromIndex` on. A
// negative index means "the current hour is not in this series" (a day other
// than today, or an hour the forecast does not carry) and keeps the whole
// series. Every caller needs exactly this recorte and all of them must agree
// on it — the digest block (telegram-notify) and get_weather_forecast would
// otherwise each re-derive it, and a 05:00 low already past would advise
// "casaco" at 08:00 in whichever of the two drifted.
export function clothingAdviceFrom(
  hours: HourPoint[],
  fromIndex: number
): string | null {
  const visible = fromIndex > 0 ? hours.slice(fromIndex) : hours;
  return clothingAdvice(
    visible,
    visible.some((h) => isRainProbable(h.precipitationProbability))
  );
}

// The window's wall-clock bounds, in the same "YYYY-MM-DDTHH:mm" shape
// HourPoint.time has. The end is exclusive — the start of the hour after
// endIndex — since each index covers a full hour: [startIndex, endIndex]
// means dry *through the end of* endIndex's hour, not just up to its start.
// A window ending on the last hour of the series has no next hour to read,
// so it reports that day's "24:00". Shared because the digest block and
// get_weather_forecast both need exactly this off-by-one and would
// otherwise each re-derive it.
export function dryWindowRange(
  hours: HourPoint[],
  window: DryWindow
): { startTime: string; endTime: string } {
  const startTime = hours[window.startIndex].time;
  return {
    startTime,
    endTime:
      hours[window.endIndex + 1]?.time ?? `${startTime.slice(0, 10)}T24:00`,
  };
}

// "HH:mm–HH:mm" of a dry window, end exclusive (see dryWindowRange).
export function dryWindowLabel(hours: HourPoint[], window: DryWindow): string {
  const { startTime, endTime } = dryWindowRange(hours, window);
  return `${startTime.slice(-5)}–${endTime.slice(-5)}`;
}

// What is left of the day's dry windows from `fromIndex` on: windows already
// over are dropped, the one in progress starts at `fromIndex`. A negative
// index (current hour not in the series) keeps everything.
export function remainingDryWindows(
  windows: DryWindow[],
  fromIndex: number
): DryWindow[] {
  return windows
    .filter((w) => w.endIndex >= fromIndex)
    .map((w) => ({ ...w, startIndex: Math.max(w.startIndex, fromIndex) }));
}

// The digest's sentence about rain. It always says something: "dry windows
// exist but all of them are behind us" is its own case, not a silent one —
// except when the day has no rain reading at all (every hour missing
// probability or mm), where every hour reads as wet via isDryHour()'s
// fail-closed default and saying so would invent "chuva o dia inteiro" from
// data Open-Meteo never sent. That case returns null instead.
export function rainOutlookLine(
  hours: HourPoint[],
  fromIndex: number
): string | null {
  const hasRainReading = hours.some(
    (h) => h.precipitationProbability != null && h.precipitationMm != null
  );
  if (!hasRainReading) return null;
  const windows = findDryWindows(hours);
  const fullyDry =
    windows.length === 1 &&
    windows[0].startIndex === 0 &&
    windows[0].endIndex === hours.length - 1;
  if (fullyDry) return 'Sem previsão de chuva hoje.';
  if (!windows.length)
    return 'Previsão de chuva o dia inteiro — sem janela seca hoje.';
  const remaining = remainingDryWindows(windows, fromIndex);
  if (!remaining.length)
    return 'Chuva prevista pelo resto do dia — sem janela seca daqui em diante.';
  return `Janelas sem chuva previstas hoje: ${remaining.map((w) => dryWindowLabel(hours, w)).join(', ')}.`;
}

// Whether an event still lies ahead. One that already started gets no weather
// line in the digest: its hour is past and there is no departure left to plan.
export function isStillAhead(start: Date, now: Date): boolean {
  return start.getTime() >= now.getTime();
}
