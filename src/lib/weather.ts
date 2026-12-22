import { PLACE_COORDS } from "@/lib/place-coords";

// MET Norway Locationforecast 2.0 — free, no key, but the terms REQUIRE an identifying
// User-Agent (403 without one), caching, and coordinates rounded to ≤ 4 decimals.
const ENDPOINT = "https://api.met.no/weatherapi/locationforecast/2.0/compact";
const USER_AGENT = process.env.MET_USER_AGENT || "halivivu/1.0";
const REVALIDATE = 1800;
// Vietnam has no DST, so a fixed offset is exact and avoids Intl on every row.
const VN_OFFSET_MS = 7 * 3600 * 1000;

export type WeatherKind = "clear" | "partly" | "cloudy" | "fog" | "rain" | "storm";

export type WeatherDay = {
  date: string; // YYYY-MM-DD, Vietnam time
  kind: WeatherKind;
  label: string;
  min: number;
  max: number;
  rainMm: number;
};

export type WeatherNow = {
  temp: number;
  kind: WeatherKind;
  label: string;
  night: boolean;
  windKmh: number;
  windFrom: string | null;
  humidity: number;
  cloud: number;
};

export type WeatherHour = {
  time: string;
  hour: number; // 0–23, Vietnam time
  temp: number;
  kind: WeatherKind;
  label: string;
  night: boolean;
  rainMm: number;
};

export type Weather = {
  now: WeatherNow;
  hours: WeatherHour[];
  days: WeatherDay[];
  updatedAt: string;
};

type Series = {
  time: string;
  data: {
    instant: {
      details: {
        air_temperature?: number;
        wind_speed?: number;
        wind_from_direction?: number;
        relative_humidity?: number;
        cloud_area_fraction?: number;
      };
    };
    next_1_hours?: { summary: { symbol_code: string }; details: { precipitation_amount?: number } };
    next_6_hours?: { summary: { symbol_code: string }; details: { precipitation_amount?: number } };
  };
};

const COMPASS = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"];
const compass = (deg: number | undefined) =>
  deg == null ? null : COMPASS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
const isNight = (symbol: string) => symbol.endsWith("_night");

const SEVERITY: WeatherKind[] = ["clear", "partly", "cloudy", "fog", "rain", "storm"];

function classify(symbol: string): { kind: WeatherKind; label: string } {
  const s = symbol.replace(/_(day|night|polartwilight)$/, "");
  if (s.includes("thunder")) return { kind: "storm", label: "Có dông" };
  if (s.includes("snow") || s.includes("sleet")) return { kind: "rain", label: "Mưa lạnh" };
  if (s.includes("showers")) {
    return { kind: "rain", label: s.startsWith("heavy") ? "Mưa rào to" : "Mưa rào" };
  }
  if (s.includes("rain")) {
    if (s.startsWith("light")) return { kind: "rain", label: "Mưa nhẹ" };
    if (s.startsWith("heavy")) return { kind: "rain", label: "Mưa to" };
    return { kind: "rain", label: "Mưa" };
  }
  if (s === "fog") return { kind: "fog", label: "Sương mù" };
  if (s === "cloudy") return { kind: "cloudy", label: "Nhiều mây" };
  if (s === "partlycloudy") return { kind: "partly", label: "Có mây" };
  if (s === "fair") return { kind: "partly", label: "Ít mây" };
  return { kind: "clear", label: "Trời quang" };
}

const vnDate = (iso: string) => new Date(Date.parse(iso) + VN_OFFSET_MS).toISOString().slice(0, 10);
const vnHour = (iso: string) => new Date(Date.parse(iso) + VN_OFFSET_MS).getUTCHours();

const WEEKDAY = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
export const weekdayLabel = (date: string) => WEEKDAY[new Date(`${date}T00:00:00Z`).getUTCDay()];

export function placeCoords(place: {
  slug: string;
  lat: number | null;
  lng: number | null;
}): [number, number] | null {
  if (place.lat != null && place.lng != null) return [place.lat, place.lng];
  return PLACE_COORDS[place.slug] ?? null;
}

export async function getWeather(lat: number, lng: number, dayCount = 7): Promise<Weather | null> {
  const url = `${ENDPOINT}?lat=${lat.toFixed(4)}&lon=${lng.toFixed(4)}`;
  let series: Series[];
  let updatedAt: string;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    series = json?.properties?.timeseries ?? [];
    updatedAt = json?.properties?.meta?.updated_at ?? new Date().toISOString();
  } catch {
    return null;
  }

  // The cached response can be up to 30 min old: start from the current hour, not entry 0.
  const nowMs = Date.now() - 3600 * 1000;
  const live = series.filter((s) => Date.parse(s.time) >= nowMs);
  const first = live[0];
  const firstSymbol = first?.data.next_1_hours?.summary.symbol_code ?? first?.data.next_6_hours?.summary.symbol_code;
  const t0 = first?.data.instant.details.air_temperature;
  if (!first || !firstSymbol || t0 == null) return null;

  const d0 = first.data.instant.details;
  const now: WeatherNow = {
    temp: Math.round(t0),
    ...classify(firstSymbol),
    night: isNight(firstSymbol),
    windKmh: Math.round((d0.wind_speed ?? 0) * 3.6),
    windFrom: compass(d0.wind_from_direction),
    humidity: Math.round(d0.relative_humidity ?? 0),
    cloud: Math.round(d0.cloud_area_fraction ?? 0),
  };

  const hours: WeatherHour[] = [];
  for (const s of live.slice(0, 25)) {
    const n1 = s.data.next_1_hours;
    const temp = s.data.instant.details.air_temperature;
    if (!n1 || temp == null) break;
    hours.push({
      time: s.time,
      hour: vnHour(s.time),
      temp: Math.round(temp),
      ...classify(n1.summary.symbol_code),
      night: isNight(n1.summary.symbol_code),
      rainMm: n1.details.precipitation_amount ?? 0,
    });
  }

  const byDay = new Map<string, Series[]>();
  for (const s of live) {
    const d = vnDate(s.time);
    const list = byDay.get(d);
    if (list) list.push(s);
    else byDay.set(d, [s]);
  }

  const days: WeatherDay[] = [];
  for (const [date, rows] of byDay) {
    const temps = rows.flatMap((r) => r.data.instant.details.air_temperature ?? []);
    if (temps.length === 0) continue;

    // Hourly rows carry next_1_hours; past ~60h MET switches to 6-hourly rows. Summing the
    // finest window each row has counts every hour exactly once.
    let rain = 0;
    for (const r of rows) {
      rain +=
        r.data.next_1_hours?.details.precipitation_amount ??
        r.data.next_6_hours?.details.precipitation_amount ??
        0;
    }

    // The day's look = the worse of the two daytime 6-hour windows (07–13, 13–19 local).
    const daytime = rows.filter((r) => {
      const h = vnHour(r.time);
      return (h === 7 || h === 13) && r.data.next_6_hours;
    });
    const pool = daytime.length > 0 ? daytime : rows;
    let best: { kind: WeatherKind; label: string } | null = null;
    for (const r of pool) {
      const code = r.data.next_6_hours?.summary.symbol_code ?? r.data.next_1_hours?.summary.symbol_code;
      if (!code) continue;
      const c = classify(code);
      if (!best || SEVERITY.indexOf(c.kind) > SEVERITY.indexOf(best.kind)) best = c;
    }
    if (!best) continue;

    days.push({
      date,
      ...best,
      min: Math.round(Math.min(...temps)),
      max: Math.round(Math.max(...temps)),
      rainMm: Math.round(rain * 10) / 10,
    });
    if (days.length === dayCount) break;
  }

  return days.length > 0 ? { now, hours, days, updatedAt } : null;
}
