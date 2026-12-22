import { Glyph, type GlyphName } from "@/components/site/glyphs";
import { cn } from "@/lib/utils";
import {
  weekdayLabel,
  type Weather,
  type WeatherDay,
  type WeatherHour,
  type WeatherKind,
} from "@/lib/weather";

const DAY_GLYPH: Record<WeatherKind, GlyphName> = {
  clear: "sun",
  partly: "cloud-sun",
  cloudy: "cloud",
  fog: "fog",
  rain: "rain",
  storm: "storm",
};

export function weatherGlyph(kind: WeatherKind, night = false): GlyphName {
  if (night && kind === "clear") return "moon";
  if (night && kind === "partly") return "cloud-moon";
  return DAY_GLYPH[kind];
}

const SEVERITY: WeatherKind[] = ["clear", "partly", "cloudy", "fog", "rain", "storm"];

const dm = (date: string) => `${Number(date.slice(8, 10))}/${Number(date.slice(5, 7))}`;
const mm = (v: number) => v.toLocaleString("vi-VN", { maximumFractionDigits: 1 });

const updatedTime = (iso: string) =>
  new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    day: "numeric",
    month: "numeric",
  }).format(new Date(iso));

// Today is partial (only the hours left), so it never competes for "best day".
function bestDay(days: WeatherDay[]) {
  const pool = days.slice(1);
  if (pool.length === 0) return null;
  const score = (d: WeatherDay) => d.rainMm + SEVERITY.indexOf(d.kind) * 0.6;
  return pool.reduce((a, b) => (score(b) < score(a) ? b : a));
}

export function WeatherForecast({ weather }: { weather: Weather }) {
  const { now, days, hours } = weather;
  const today = days[0];
  const best = bestDay(days);
  const dry = best && best.rainMm < 0.5 && (best.kind === "clear" || best.kind === "partly");

  return (
    <div>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
        <div className="min-w-0">
          <div className="flex items-center gap-5 sm:gap-6">
            <Glyph
              name={weatherGlyph(now.kind, now.night)}
              className="size-16 shrink-0 text-foreground/80 sm:size-20"
            />
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Bây giờ</p>
              <p className="flex items-baseline gap-3">
                <span className="font-display text-6xl font-semibold leading-none tracking-[-0.04em] tabular-nums">
                  {now.temp}°
                </span>
                <span className="text-lg font-medium">{now.label}</span>
              </p>
              {today && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Cao <b className="font-semibold tabular-nums text-foreground">{today.max}°</b>
                  <span className="ml-3">
                    Thấp <b className="font-semibold tabular-nums text-foreground">{today.min}°</b>
                  </span>
                </p>
              )}
            </div>
          </div>

          <dl className="mt-7 grid grid-cols-3 gap-2 text-sm sm:gap-3">
            <Fact
              label="Gió"
              value={`${now.windKmh}`}
              unit="km/h"
              note={now.windFrom ? `hướng ${now.windFrom}` : null}
            />
            <Fact label="Độ ẩm" value={`${now.humidity}`} unit="%" />
            <Fact label="Mây" value={`${now.cloud}`} unit="%" />
          </dl>

          {best && (
            <p className="mt-6 flex items-start gap-2 text-[0.9375rem] text-primary-ink">
              <Glyph name="check" className="mt-0.5 size-[1.125rem] shrink-0" />
              <span>
                {dry ? "Ngày đẹp trời nhất tuần tới" : "Ngày ít mưa nhất tuần tới"}:{" "}
                <b className="font-semibold">
                  {weekdayLabel(best.date)} {dm(best.date)}
                </b>{" "}
                ({best.label.toLowerCase()})
              </span>
            </p>
          )}

          {hours.length >= 4 && <HourlyChart hours={hours} />}
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-semibold">{days.length} ngày tới</h3>
          <DayList days={days} />
        </div>
      </div>

      <p className="mt-8 text-xs text-muted-foreground">
        Dự báo của{" "}
        <a
          href="https://www.met.no/en"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-foreground/25 underline-offset-2 transition-colors hover:text-foreground"
        >
          MET Norway
        </a>
        , cập nhật {updatedTime(weather.updatedAt)}
      </p>
    </div>
  );
}

function Fact({
  label,
  value,
  unit,
  note,
}: {
  label: string;
  value: string;
  unit: string;
  note?: string | null;
}) {
  return (
    <div className="min-w-0 rounded-[10px] bg-foreground/[0.04] px-3 py-3 sm:px-3.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1">
        <b className="text-lg font-semibold tabular-nums">{value}</b>
        <span className="ml-1 text-muted-foreground">{unit}</span>
        {note && <span className="block truncate text-xs text-muted-foreground">{note}</span>}
      </dd>
    </div>
  );
}

function HourlyChart({ hours }: { hours: WeatherHour[] }) {
  // Every 3rd hour keeps 9 readable columns; rain is the sum of the 3 hours each column covers.
  const points = hours
    .filter((_, i) => i % 3 === 0)
    .slice(0, 9)
    .map((h, j) => ({
      ...h,
      rain: hours.slice(j * 3, j * 3 + 3).reduce((s, x) => s + x.rainMm, 0),
    }));
  const n = points.length;
  const lo = Math.min(...points.map((p) => p.temp));
  const hi = Math.max(...points.map((p) => p.temp));
  const span = Math.max(1, hi - lo);
  const x = (i: number) => ((i + 0.5) / n) * 100;
  // 30–90% keeps the labels above the dots inside the band.
  const y = (t: number) => 90 - ((t - lo) / span) * 60;
  const maxRain = Math.max(2, ...points.map((p) => p.rain));
  const cols = { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` };

  return (
    <div className="mt-10">
      <h3 className="text-sm font-semibold">24 giờ tới</h3>
      <div className="-mx-4 mt-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="min-w-[32rem]">
          <div className="grid" style={cols}>
            {points.map((p) => (
              <span key={p.time} className="flex justify-center" title={p.label}>
                <Glyph name={weatherGlyph(p.kind, p.night)} className="size-6 text-foreground/75" />
              </span>
            ))}
          </div>

          <div className="relative mt-1 h-20">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden
              className="absolute inset-0 size-full overflow-visible"
            >
              <polyline
                points={points.map((p, i) => `${x(i)},${y(p.temp)}`).join(" ")}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className="text-foreground/30"
              />
            </svg>
            {points.map((p, i) => (
              <span
                key={p.time}
                className="absolute -translate-x-1/2"
                style={{ left: `${x(i)}%`, top: `${y(p.temp)}%` }}
              >
                <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-sm font-semibold tabular-nums">
                  {p.temp}°
                </span>
                <span className="block size-2 -translate-y-1/2 rounded-[3px] bg-foreground" />
              </span>
            ))}
          </div>

          <div className="grid" style={cols}>
            {points.map((p) => (
              <span key={p.time} className="flex h-8 flex-col items-center justify-end gap-1">
                {p.rain >= 0.1 && (
                  <>
                    <span className="text-[0.6875rem] tabular-nums text-muted-foreground">
                      {mm(p.rain)}
                    </span>
                    <span
                      className="w-3 rounded-[3px] bg-foreground/25"
                      style={{ height: `${Math.max(2, (p.rain / maxRain) * 12)}px` }}
                    />
                  </>
                )}
              </span>
            ))}
          </div>

          <div className="mt-2 grid border-t border-border pt-2" style={cols}>
            {points.map((p, i) => (
              <span
                key={p.time}
                className={cn(
                  "text-center text-xs tabular-nums",
                  i === 0 ? "font-semibold text-foreground" : "text-muted-foreground",
                )}
              >
                {i === 0 ? "Bây giờ" : `${p.hour}h`}
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Cột xám là lượng mưa dự báo (mm).</p>
    </div>
  );
}

function DayList({ days }: { days: WeatherDay[] }) {
  // One scale for every row so a hotter day sits further right, not just reads a bigger number.
  const lo = Math.min(...days.map((d) => d.min));
  const hi = Math.max(...days.map((d) => d.max));
  const span = Math.max(1, hi - lo);

  return (
    <ol className="mt-3">
      {days.map((d, i) => (
        <li
          key={d.date}
          className="grid grid-cols-[4.25rem_1.75rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-3 last:border-b-0 sm:grid-cols-[4.5rem_2rem_minmax(0,1fr)_auto] sm:gap-4"
        >
          <span className="leading-tight">
            <span className={cn("block text-sm", i === 0 ? "font-semibold" : "font-medium")}>
              {i === 0 ? "Hôm nay" : weekdayLabel(d.date)}
            </span>
            <span className="text-xs tabular-nums text-muted-foreground">{dm(d.date)}</span>
          </span>
          <Glyph name={weatherGlyph(d.kind)} className="size-7 text-foreground/75" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm">{d.label}</span>
            {d.rainMm >= 0.5 && (
              <span className="text-xs tabular-nums text-muted-foreground">
                Mưa {mm(d.rainMm)} mm
              </span>
            )}
          </span>
          <span className="flex items-center gap-2 text-sm tabular-nums sm:gap-2.5">
            <span className="w-7 text-right text-muted-foreground">{d.min}°</span>
            <span aria-hidden className="relative h-1.5 w-12 rounded-[3px] bg-foreground/[0.08] sm:w-28">
              <span
                className={cn(
                  "absolute inset-y-0 rounded-[3px]",
                  i === 0 ? "bg-foreground/60" : "bg-foreground/35",
                )}
                style={{
                  left: `${((d.min - lo) / span) * 100}%`,
                  right: `${((hi - d.max) / span) * 100}%`,
                }}
              />
            </span>
            <span className="w-7 font-semibold">{d.max}°</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
