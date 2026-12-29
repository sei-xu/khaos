// Pure geometry for the calendar's background weather ribbon: maps a value
// (temperature or rain probability) onto a horizontal offset within the
// day column, given the series' own min/max. No SVG/DOM — WeatherRibbon.tsx
// turns these points into a <path>.
export function valueToX(
  value: number,
  min: number,
  max: number,
  width: number
): number {
  if (max === min) return width / 2;
  const clamped = Math.min(max, Math.max(min, value));
  return ((clamped - min) / (max - min)) * width;
}

export interface RibbonPoint {
  y: number;
  x: number | null;
}

// `values[i]` pairs with `ys[i]` (the hour's vertical position); a null
// value stays x: null rather than being guessed from neighbors.
//
// `domain`, when given, fixes the min/max instead of deriving them from the
// series. Rain probability is already 0–100 with absolute meaning — a day
// that varies 0–3% would otherwise draw the same full-amplitude wave as a
// day that varies 0–90%. Temperature has no such absolute scale, so callers
// leave `domain` out and let it derive from the series (and a flat series
// still lands on a straight line via valueToX's max===min case).
export function buildRibbonPoints(
  values: (number | null)[],
  ys: number[],
  width: number,
  domain?: { min: number; max: number }
): RibbonPoint[] {
  const present = values.filter((v): v is number => v !== null);
  if (!present.length) {
    return values.map((_, i) => ({ y: ys[i], x: null }));
  }
  const min = domain?.min ?? Math.min(...present);
  const max = domain?.max ?? Math.max(...present);
  return values.map((v, i) => ({
    y: ys[i],
    x: v === null ? null : valueToX(v, min, max, width),
  }));
}
