import { ChevronRight } from "@/components/icons";
import { Glyph } from "@/components/site/glyphs";
import { weatherGlyph } from "@/components/site/weather-forecast";
import { cn } from "@/lib/utils";
import { R_CARD } from "@/lib/radius";
import { HERO_FOCUS_ON_DARK, HERO_SURFACE_ON_DARK, INK_MUTED } from "@/lib/hero-actions";
import type { Weather } from "@/lib/weather";

// The whole card is one link to the 7-day section, so it may carry a border (§3: only
// clickable things get one). Hero answers "what is it like now" only; detail lives below.
export function HeroWeather({
  weather,
  onDark = false,
  className,
}: {
  weather: Weather;
  onDark?: boolean;
  className?: string;
}) {
  const { now } = weather;
  const muted = onDark ? INK_MUTED : "text-muted-foreground";
  const strong = onDark ? "text-white" : "text-foreground";

  return (
    <a
      href="#thoi-tiet"
      aria-label={`Thời tiết bây giờ ${now.temp}°C, ${now.label}. Xem dự báo 7 ngày`}
      className={cn(
        "group inline-flex h-12 max-w-full items-center gap-3 pl-3 pr-3.5 text-left transition-colors",
        onDark
          ? cn(HERO_SURFACE_ON_DARK, HERO_FOCUS_ON_DARK)
          : cn(
              R_CARD,
              "border border-border bg-background hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            ),
        className,
      )}
    >
      <Glyph name={weatherGlyph(now.kind, now.night)} className={cn("size-7 shrink-0", strong)} />
      <b className={cn("font-display text-xl font-semibold leading-none tracking-[-0.02em] tabular-nums", strong)}>
        {now.temp}°
      </b>
      <span className={cn("min-w-0 truncate text-sm font-medium", strong)}>{now.label}</span>
      <span className={cn("ml-3 flex shrink-0 items-center gap-1 border-l pl-3 text-sm", muted, onDark ? "border-white/20" : "border-border")}>
        7 ngày
        <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
    </a>
  );
}

// Inline variant: one more fact in the hero's stats row (bold number + keyword), no box.
// Below `sm` the label drops, the number stays (§3: bỏ chữ, không bỏ số).
export function HeroWeatherInline({ weather, className }: { weather: Weather; className?: string }) {
  const { now } = weather;
  return (
    <a
      href="#thoi-tiet"
      aria-label={`Thời tiết bây giờ ${now.temp}°C, ${now.label}. Xem dự báo 7 ngày`}
      className={cn(
        "group inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-white",
        HERO_FOCUS_ON_DARK,
        className,
      )}
    >
      <Glyph name={weatherGlyph(now.kind, now.night)} className="size-5 shrink-0 -translate-y-px text-white" />
      <b className="font-semibold tabular-nums text-white">{now.temp}°</b>
      <span className="hidden sm:inline">{now.label.toLowerCase()}</span>
    </a>
  );
}
