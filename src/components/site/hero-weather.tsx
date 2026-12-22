import { ChevronRight } from "@/components/icons";
import { Glyph } from "@/components/site/glyphs";
import { weatherGlyph } from "@/components/site/weather-forecast";
import { cn } from "@/lib/utils";
import { weekdayLabel, type Weather } from "@/lib/weather";

// The whole card is one link to the 7-day section, so it may carry a border (§3: only
// clickable things get one). Below `sm` the secondary words drop; every number stays.
export function HeroWeather({
  weather,
  onDark = false,
  className,
}: {
  weather: Weather;
  onDark?: boolean;
  className?: string;
}) {
  const { now, days } = weather;
  const today = days[0];
  const next = days.slice(1, 4);
  const muted = onDark ? "text-white/70" : "text-muted-foreground";
  const strong = onDark ? "text-white" : "text-foreground";

  return (
    <a
      href="#thoi-tiet"
      aria-label={`Thời tiết bây giờ ${now.temp}°C, ${now.label}. Xem dự báo 7 ngày`}
      className={cn(
        "group inline-flex max-w-full items-center gap-5 rounded-[10px] border py-3 pl-3.5 pr-3 text-left transition-colors sm:gap-7 sm:pl-4",
        onDark
          ? "border-white/20 bg-black/20 backdrop-blur-md hover:border-white/40 hover:bg-black/30"
          : "border-border bg-background hover:border-foreground/30",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-3">
        <Glyph name={weatherGlyph(now.kind, now.night)} className={cn("size-9 shrink-0 sm:size-10", strong)} />
        <span className="min-w-0">
          <span className="flex items-baseline gap-2">
            <b className={cn("font-display text-[1.75rem] font-semibold leading-none tracking-[-0.02em] tabular-nums", strong)}>
              {now.temp}°
            </b>
            <span className={cn("truncate text-sm font-medium", strong)}>{now.label}</span>
          </span>
          <span className={cn("mt-1.5 flex gap-x-3 whitespace-nowrap text-xs", muted)}>
            {today && (
              <span>
                <b className={cn("font-semibold tabular-nums", strong)}>{today.max}°</b>
                <span className="tabular-nums"> / {today.min}°</span>
              </span>
            )}
            {today && today.rainMm >= 0.5 ? (
              <span>
                Mưa <b className={cn("font-semibold tabular-nums", strong)}>{today.rainMm.toLocaleString("vi-VN")}</b> mm
              </span>
            ) : (
              <span className="hidden sm:inline">
                Ẩm <b className={cn("font-semibold tabular-nums", strong)}>{now.humidity}</b>%
              </span>
            )}
            <span className="hidden sm:inline">
              Gió <b className={cn("font-semibold tabular-nums", strong)}>{now.windKmh}</b> km/h
            </span>
          </span>
        </span>
      </span>

      {next.length > 0 && (
        <span className="flex shrink-0 items-center gap-3.5 sm:gap-4">
          {next.map((d) => (
            <span key={d.date} className="flex flex-col items-center gap-1" title={d.label}>
              <span className={cn("text-[0.6875rem] font-medium", muted)}>{weekdayLabel(d.date)}</span>
              <Glyph name={weatherGlyph(d.kind)} className={cn("size-5", strong)} />
              <b className={cn("text-xs font-semibold tabular-nums", strong)}>{d.max}°</b>
            </span>
          ))}
          <ChevronRight
            className={cn("hidden size-4 shrink-0 transition-transform group-hover:translate-x-0.5 sm:block", muted)}
            aria-hidden
          />
        </span>
      )}
    </a>
  );
}
