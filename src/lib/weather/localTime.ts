// A `Date` -> the local date / hour keys Open-Meteo's series are indexed by,
// in one place. Both `DayForecast.date` ("YYYY-MM-DD") and `HourPoint.time`
// ("YYYY-MM-DDTHH:mm") are wall-clock strings in the forecast's own
// timezone, so every consumer — the digest block, the get_weather_forecast
// tool and the calendar's per-event chip — needs the same two conversions
// to look a moment up in them.
//
// Pure (no browser/Deno globals beyond Intl), so it runs unchanged in the
// browser app and in the Edge Functions, same as the rest of weather/*.

// Formatters are the expensive part of Intl, and these run inside loops
// (one per event in the digest, one per rendered event in the calendar), so
// they're built once per timezone.
const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(timezone: string): Intl.DateTimeFormat {
  let found = formatters.get(timezone);
  if (!found) {
    found = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      hour12: false,
    });
    formatters.set(timezone, found);
  }
  return found;
}

export interface LocalMoment {
  date: string; // "YYYY-MM-DD"
  hour: number; // 0–23
}

export function localMoment(date: Date, timezone: string): LocalMoment {
  const parts = formatter(timezone).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    // `hour12: false` renders midnight as "24" under an h24 hour cycle,
    // which some engines pick for this locale — so it's normalized here
    // rather than at each call site.
    hour: Number(get('hour')) % 24,
  };
}

// "YYYY-MM-DD" — the shape DayForecast.date has.
export function localDateKey(date: Date, timezone: string): string {
  return localMoment(date, timezone).date;
}

// "YYYY-MM-DDTHH:00" — the shape HourPoint.time has, so the result can be
// matched against the forecast's own hours with findIndex/===.
export function localHourKey(date: Date, timezone: string): string {
  const { date: day, hour } = localMoment(date, timezone);
  return `${day}T${String(hour).padStart(2, '0')}:00`;
}
