"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Fade from "embla-carousel-fade";
import { ArrowUpRight, LayoutGrid, Pause, Play } from "@/components/icons";
import { cn } from "@/lib/utils";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { HeroLightbox } from "@/components/site/hero-lightbox";
import { usePlaceHeroCompact } from "@/components/site/place-hero-shell";
import type { HeroImage } from "@/components/site/place-hero-stack";
import { R_BADGE, R_CTRL } from "@/lib/radius";
import {
  HERO_ACTION_ON_DARK,
  HERO_FOCUS_ON_DARK,
  INK_BODY,
  INK_FAINT,
  INK_MUTED,
} from "@/lib/hero-actions";

const TILE_BASE = `group relative aspect-[3/4] cursor-pointer overflow-hidden transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/50 ${R_BADGE}`;

export type HeroCanvasVariant = "center" | "cover";

const V = {
  center: {
    overlay: "bg-[rgba(8,22,15,0.34)]",
    row: "flex flex-col gap-8 pt-10 sm:pt-14",
    pad: "pb-12 sm:pb-16 lg:pb-20",
    content: "min-w-0",
  },
  cover: {
    overlay:
      "bg-[linear-gradient(to_top,rgba(8,22,15,0.8),rgba(8,22,15,0.34)_55%,rgba(8,22,15,0.3))]",
    row: "flex flex-col gap-8 pt-12 sm:pt-16 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:pt-12",
    pad: "pb-8 sm:pb-10 lg:pb-12",
    content: "min-w-0 lg:max-w-[46rem]",
  },
} as const;

// Sub-tabs: same photo + name, no photo index/tiles, tighter padding.
const COMPACT = {
  center: { row: "flex flex-col pt-6 sm:pt-8", pad: "pb-8 sm:pb-10" },
  cover: { row: "flex flex-col pt-6 sm:pt-8", pad: "pb-6 sm:pb-8" },
} as const;

const CENTER_TILE =cn(TILE_BASE, "w-14 sm:w-24");
const CENTER_SIZES = "(min-width: 640px) 96px, 56px";
const CENTER_NARROW = 5;

const FILE_NAME = /\.(jpe?g|png|webp|gif|avif|heic)$/i;

const WHITE_FOCUS = HERO_FOCUS_ON_DARK;

const CONTENT_HITS = [
  "[&_a]:pointer-events-auto",
  "[&_button]:pointer-events-auto",
  "[&_h1]:pointer-events-auto",
  "[&_p]:pointer-events-auto",
  "[&_dt]:pointer-events-auto",
  "[&_dd]:pointer-events-auto",
].join(" ");

const FADE_DURATION = 55;

export function PlaceHeroCanvas({
  images,
  topBar,
  children,
  variant = "center",
  placeName,
  intervalMs = 6500,
}: {
  variant?: HeroCanvasVariant;
  placeName?: string;
  images: HeroImage[];
  topBar?: React.ReactNode;
  children: React.ReactNode;
  intervalMs?: number;
}) {
  const shots = images.slice(0, 5);
  const n = shots.length;
  const total = images.length;
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const [lbIndex, setLbIndex] = useState(0);
  const [reduced, setReduced] = useState(false);
  const compact = usePlaceHeroCompact();

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(m.matches);
    update();
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setIndex(api.selectedScrollSnap());
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  // No pause control on sub-tabs (index hidden) ⇒ no autoplay there either.
  const playing = !paused && !lightbox && !reduced && !compact && n > 1;
  useEffect(() => {
    if (!playing || !api) return;
    const t = setTimeout(() => api.scrollNext(), intervalMs);
    return () => clearTimeout(t);
  }, [index, playing, intervalMs, api]);

  if (n === 0) return null;
  const active = shots[index];
  const rest = total - n;
  const v = compact ? { ...V[variant], ...COMPACT[variant] } : V[variant];
  const restNarrow = total - Math.min(n, CENTER_NARROW);
  const more = images[n] ?? null;
  const openAll = () => {
    setLbIndex(rest > 0 ? n : index);
    setLightbox(true);
  };

  return (
    <section className="relative isolate w-full overflow-hidden bg-neutral-900">
      <div aria-hidden className="absolute inset-0">
        <Carousel
          setApi={setApi}
          plugins={n > 1 ? [Fade()] : []}
          opts={{ loop: n > 1, watchDrag: n > 1, duration: FADE_DURATION }}
          className="h-full [&>div]:h-full"
        >
          <CarouselContent className="ml-0 h-full touch-pan-y">
            {shots.map((img, i) => (
              <CarouselItem key={i} className="h-full overflow-hidden pl-0">
                <div className="relative h-full w-full">
                  <Image
                    src={img.url}
                    alt=""
                    fill
                    priority={i === 0}
                    // Hero bó trong `max-w-7xl` (= 90rem ở dự án này), nên trên
                    // màn rộng hơn thế nó KHÔNG còn full-viewport: khai `100vw`
                    // là bắt trình duyệt tải bản to hơn mức dùng, và Next log
                    // đúng cảnh báo đó.
                    sizes="(min-width: 90rem) 90rem, 100vw"
                    draggable={false}
                    style={{ transitionDuration: `${intervalMs}ms` }}
                    className={cn(
                      "object-cover transition-transform ease-out motion-reduce:transition-none",
                      i === index ? "scale-100" : "scale-110",
                    )}
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        {/* ONE overlay layer only (stacking gradients muddied the photo); deep green, not black. */}
        <div className={cn("pointer-events-none absolute inset-0", v.overlay)} />
      </div>

      <div
        className={cn(
          "pointer-events-none relative mx-auto flex w-full max-w-7xl flex-col px-4 pt-[calc(env(safe-area-inset-top)+0.875rem)] sm:px-6 lg:pt-[calc(3.5rem+1.25rem)]",
          v.pad,
          CONTENT_HITS,
        )}
      >
        {topBar}

        <div data-hero-body className={v.row}>
          <div className={v.content}>{children}</div>

          {compact ? null : variant === "cover" ? (
            <CoverIndex
              shots={shots}
              placeName={placeName}
              index={index}
              total={total}
              playing={playing}
              paused={paused}
              intervalMs={intervalMs}
              onPick={(i) => api?.scrollTo(i)}
              onTogglePause={() => setPaused((p) => !p)}
              onOpenAll={openAll}
            />
          ) : (
          <div className={cn("flex shrink-0 flex-col items-center text-center", n === 1 && "hidden")}>
            <div className="flex w-full flex-col items-center gap-3.5">
              <div className="flex w-full items-center justify-center gap-1.5 sm:gap-2.5">
                {shots.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => api?.scrollTo(i)}
                    aria-label={img.alt || `Ảnh ${i + 1}`}
                    aria-current={i === index ? "true" : undefined}
                    className={cn(
                      CENTER_TILE,
                      i >= CENTER_NARROW && "hidden sm:block",
                      i === index
                        ? "shadow-[0_0_0_2px_var(--warm-bright)]"
                        // Tách ô khỏi ảnh nền bằng một vòng SÁNG mảnh thay cho
                        // bóng đen dày: từ khi hero chỉ còn một lớp phủ nhẹ,
                        // bóng đen quanh mỗi ô cộng dồn với lớp phủ làm cả dải
                        // ảnh xỉn hẳn so với vùng ảnh quanh nó.
                        : "ring-1 ring-white/25 group-hover:ring-white/60",
                    )}
                  >
                    <Image
                      src={img.url}
                      alt=""
                      fill
                      sizes={CENTER_SIZES}
                      className="object-cover"
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-0 bg-black transition-opacity duration-500",
                        // 55% là mức của thời hero còn ba lớp phủ; giữ nguyên
                        // ở nền sáng bây giờ thì ô chưa chọn thành mảng bùn.
                        i === index
                          ? "opacity-0"
                          : "opacity-30 group-hover:opacity-0",
                      )}
                    />
                  </button>
                ))}

                <button
                  type="button"
                  onClick={openAll}
                  aria-label={`Xem tất cả ${total} ảnh`}
                  title={`Xem tất cả ${total} ảnh`}
                  className={cn(CENTER_TILE, "ring-1 ring-white/25 hover:ring-white/60")}
                >
                  {more ? (
                    <>
                      <Image
                        src={more.url}
                        alt=""
                        fill
                        sizes={CENTER_SIZES}
                        className="object-cover"
                      />
                      <span
                        aria-hidden
                        className="absolute inset-0 bg-black/45 transition-opacity duration-500 group-hover:opacity-70"
                      />
                    </>
                  ) : (
                    <span
                      aria-hidden
                      className="absolute inset-0 border border-white/45 bg-white/10 transition-colors group-hover:bg-white/20"
                    />
                  )}
                  {/* Chỉ in số khi CÒN ảnh chưa hiện (`+3`). Hết ảnh dư thì ô
                      này nghĩa là "xem tất cả" — in trơ con số tổng ("5") cạnh
                      đúng 5 ô ảnh đang bày ra thì nó đọc như một ô thứ sáu bị
                      hỏng, không ai hiểu là nút. Số tổng vẫn có ở `aria-label`
                      và tooltip. */}
                  <span className="relative flex h-full flex-col items-center justify-center gap-1 text-white">
                    <LayoutGrid className="size-4 shrink-0" aria-hidden />
                    {restNarrow > 0 && (
                      <span className="text-[0.65rem] font-semibold leading-none tabular-nums sm:hidden">
                        +{restNarrow}
                      </span>
                    )}
                    {rest > 0 && (
                      <span className="hidden text-[0.65rem] font-semibold leading-none tabular-nums sm:inline">
                        +{rest}
                      </span>
                    )}
                  </span>
                </button>
              </div>

              <div className="flex h-5 items-center justify-center gap-3">
                {n > 1 && (
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? "Tiếp tục" : "Tạm dừng"}
                    className="relative shrink-0 cursor-pointer text-white/70 transition-colors before:absolute before:-inset-2 before:content-[''] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                  >
                    {paused ? (
                      <Play className="size-3.5" aria-hidden />
                    ) : (
                      <Pause className="size-3.5" aria-hidden />
                    )}
                  </button>
                )}

                {active.caption &&
                  (active.href ? (
                    <Link
                      key={index}
                      href={active.href}
                      className="group inline-flex min-w-0 animate-in items-center gap-1.5 fade-in text-sm font-medium text-white/85 transition-colors duration-500 hover:text-white"
                    >
                      <span className="truncate">{active.caption}</span>
                      <ArrowUpRight
                        className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden
                      />
                    </Link>
                  ) : (
                    <p
                      key={index}
                      className="animate-in truncate fade-in text-sm font-medium text-white/85 duration-500"
                    >
                      {active.caption}
                    </p>
                  ))}
              </div>
            </div>
          </div>
          )}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Ảnh {index + 1} trên {n}
        {active.caption ? `: ${active.caption}` : ""}
      </p>

      {lightbox && (
        <HeroLightbox
          images={images}
          index={lbIndex}
          onClose={(i) => {
            setLbIndex(i);
            setLightbox(false);
            if (i < n) api?.scrollTo(i, true);
          }}
        />
      )}
    </section>
  );
}

function CoverIndex({
  shots,
  placeName,
  index,
  total,
  playing,
  paused,
  intervalMs,
  onPick,
  onTogglePause,
  onOpenAll,
}: {
  shots: HeroImage[];
  placeName?: string;
  index: number;
  total: number;
  playing: boolean;
  paused: boolean;
  intervalMs: number;
  onPick: (i: number) => void;
  onTogglePause: () => void;
  onOpenAll: () => void;
}) {
  const n = shots.length;
  if (n < 2) return null;
  const active = shots[index];
  // `alt` is often the upload filename ("pt.jpeg") — only use it when it reads like words.
  const label = (img: HeroImage, i: number) =>
    img.caption ||
    (img.alt && !FILE_NAME.test(img.alt) ? img.alt : null) ||
    placeName ||
    `Ảnh ${i + 1}`;
  const listed = shots.some((s) => s.caption);
  const pad = (i: number) => String(i + 1).padStart(2, "0");

  // Key on `playing` too: the advance timer restarts on resume, so the bar must restart with it.
  const fill = (
    <span
      key={`${index}-${playing}`}
      aria-hidden
      className={cn("absolute inset-0 bg-white", playing && "hero-progress")}
      style={playing ? { animationDuration: `${intervalMs}ms` } : undefined}
    />
  );

  const pause = (
    <button
      type="button"
      onClick={onTogglePause}
      aria-label={paused ? "Tiếp tục" : "Tạm dừng"}
      className={cn(
        R_CTRL,
        INK_MUTED,
        "-ml-2.5 inline-flex size-10 shrink-0 cursor-pointer items-center justify-center transition-colors hover:bg-white/10 hover:text-white",
        WHITE_FOCUS,
      )}
    >
      {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
    </button>
  );

  const all = (
    <button
      type="button"
      onClick={onOpenAll}
      className={cn(
        HERO_ACTION_ON_DARK,
        "inline-flex shrink-0 cursor-pointer items-center gap-2 px-3.5 text-sm font-medium",
        WHITE_FOCUS,
      )}
    >
      <LayoutGrid className="size-4" aria-hidden />
      <span>
        <span className="hidden sm:inline">Xem tất cả </span>
        <b className="font-semibold tabular-nums">{total}</b> ảnh
      </span>
    </button>
  );

  return (
    <div className="w-full min-w-0 shrink-0 lg:w-[21rem]">
      <ol className={cn("hidden", listed && "lg:block")}>
        {shots.map((img, i) => {
          const on = i === index;
          return (
            <li key={i} className="relative flex items-center">
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-current={on ? "true" : undefined}
                className={cn(
                  "group flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1.5 text-left",
                  WHITE_FOCUS,
                )}
              >
                <span
                  className={cn(
                    "w-5 shrink-0 text-xs font-semibold tabular-nums transition-colors",
                    on ? "text-white" : cn(INK_FAINT, "group-hover:text-white/85"),
                  )}
                >
                  {pad(i)}
                </span>
                <span className="relative h-8 w-11 shrink-0 overflow-hidden rounded-[4px]">
                  <Image src={img.url} alt="" fill sizes="48px" className="object-cover" />
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-0 bg-black transition-opacity duration-500",
                      on ? "opacity-0" : "opacity-40 group-hover:opacity-10",
                    )}
                  />
                </span>
                <span
                  className={cn(
                    "truncate text-[0.9375rem] font-medium transition-colors",
                    on ? "text-white" : cn(INK_MUTED, "group-hover:text-white"),
                  )}
                >
                  {label(img, i)}
                </span>
              </button>
              {on && img.href && (
                <Link
                  href={img.href}
                  aria-label={`Xem ${label(img, i)}`}
                  className={cn(
                    R_CTRL,
                    INK_MUTED,
                    "ml-2 inline-flex size-8 shrink-0 items-center justify-center transition-colors hover:bg-white/10 hover:text-white",
                    WHITE_FOCUS,
                  )}
                >
                  <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              )}
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-px overflow-hidden bg-white/15">
                {on && fill}
              </span>
            </li>
          );
        })}
      </ol>

      <div className={cn("flex gap-1.5", listed ? "lg:hidden" : "lg:gap-2")}>
        {shots.map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onPick(i)}
            aria-label={label(img, i)}
            aria-current={i === index ? "true" : undefined}
            className={cn("group min-w-0 flex-1 cursor-pointer py-2", WHITE_FOCUS)}
          >
            {!listed && (
              <span className="relative mb-2.5 hidden aspect-[4/3] overflow-hidden rounded-[4px] lg:block">
                <Image src={img.url} alt="" fill sizes="64px" className="object-cover" />
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-0 bg-black transition-opacity duration-500",
                    i === index ? "opacity-0" : "opacity-40 group-hover:opacity-10",
                  )}
                />
              </span>
            )}
            <span className="relative block h-[3px] overflow-hidden rounded-[3px] bg-white/25 transition-colors group-hover:bg-white/45">
              {i === index && fill}
            </span>
          </button>
        ))}
      </div>

      <div className={cn("mt-1 flex items-center justify-between gap-3", listed && "lg:mt-3")}>
        <div className="flex min-w-0 items-center gap-1">
          {pause}
          <p className={cn("flex min-w-0 items-baseline gap-2 text-sm", listed && "lg:hidden")}>
            <span className={cn("shrink-0 text-xs font-semibold tabular-nums", INK_FAINT)}>
              {pad(index)}/{pad(n - 1)}
            </span>
            {active.href ? (
              <Link
                key={index}
                href={active.href}
                className={cn("animate-in truncate fade-in font-medium duration-500 hover:text-white", INK_BODY)}
              >
                {label(active, index)}
              </Link>
            ) : (
              <span key={index} className={cn("animate-in truncate fade-in font-medium duration-500", INK_BODY)}>
                {label(active, index)}
              </span>
            )}
          </p>
        </div>
        {all}
      </div>
    </div>
  );
}
