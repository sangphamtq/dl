import { LoadingFlag } from "@/components/site/loading-flag";
import { R_CARD, R_CTRL } from "@/lib/radius";
import { cn } from "@/lib/utils";

// Route skeletons are built from these pieces so every page waits in its own shape.
// Two invariants carried over from PageLoading:
//  · `page-loading` (CSS: appears after 120ms; `pnpm check:loading` looks for it).
//  · <LoadingFlag/> turns the overlay header solid while there is no hero under it.
export function SkeletonPage({
  label = "Đang tải trang",
  className,
  children,
}: {
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <LoadingFlag />
      <div
        className={cn("page-loading flex flex-1 flex-col", className)}
        role="status"
        aria-label={label}
        aria-busy
      >
        {children}
      </div>
    </>
  );
}

export function Bar({ className, dark = false }: { className?: string; dark?: boolean }) {
  return <div className={cn("rounded-[3px]", dark ? "bg-white/15" : "bg-muted", className)} />;
}

export function Block({ className, dark = false }: { className?: string; dark?: boolean }) {
  return <div className={cn(R_CARD, dark ? "bg-white/10" : "bg-muted", className)} />;
}

export function Ctrl({ className, dark = false }: { className?: string; dark?: boolean }) {
  return <div className={cn(R_CTRL, dark ? "bg-white/15" : "bg-muted", className)} />;
}

export function Chips({ widths, className }: { widths: number[]; className?: string }) {
  return (
    <div className={cn("flex gap-2 overflow-hidden", className)}>
      {widths.map((w, i) => (
        <div key={i} style={{ width: w }} className={cn(R_CTRL, "h-9 shrink-0 bg-muted")} />
      ))}
    </div>
  );
}

export function Lines({ widths, className }: { widths: string[]; className?: string }) {
  return (
    <div className={cn("space-y-3", className)}>
      {widths.map((w, i) => (
        <Bar key={i} className={cn("h-4", w)} />
      ))}
    </div>
  );
}

// Hero colours are literal, not tokens: the real heroes are dark photos in both themes.
const HERO_BG = "bg-[#1d2420]";

/** Centered photo banner of /diem-den · /dia-diem · /lich-trinh. */
export function PhotoBannerSkeleton() {
  return (
    <section className={cn("relative", HERO_BG)}>
      <div className="mx-auto flex min-h-[clamp(15rem,22vw,18.5rem)] max-w-7xl flex-col items-center justify-center px-4 py-12 sm:px-6 lg:min-h-[clamp(19rem,26vw,22.5rem)] lg:pb-12 lg:pt-[6.5rem]">
        <Bar dark className="h-3.5 w-36" />
        <Bar dark className="mt-6 h-12 w-[min(30rem,80%)] sm:h-16" />
        <Bar dark className="mt-6 h-5 w-[min(26rem,70%)]" />
        <div className="mt-8 flex gap-3 sm:gap-4">
          <Ctrl dark className="h-12 w-36 sm:w-44" />
          <Ctrl dark className="h-12 w-36 sm:w-52" />
        </div>
      </div>
    </section>
  );
}

export function CardGrid({
  count = 6,
  aspect = "aspect-[3/2]",
  cols = "sm:grid-cols-2 lg:grid-cols-3",
  meta = false,
  className,
}: {
  count?: number;
  aspect?: string;
  cols?: string;
  meta?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-x-5 gap-y-9", cols, className)}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <Block className={cn("w-full", aspect)} />
          {meta && <Bar className="mt-3.5 h-3 w-1/3" />}
          <Bar className={cn("h-5 w-2/3", meta ? "mt-2" : "mt-3.5")} />
          <Bar className="mt-2 h-4 w-full" />
        </div>
      ))}
    </div>
  );
}

/** Hero of /dia-diem/[slug] · /hoat-dong/[slug] · /luu-tru/[slug]: breadcrumb + actions,
 *  title block on the left, photo mosaic on the right. */
export function DetailHeroSkeleton({
  facts = true,
  weather = false,
}: {
  facts?: boolean;
  weather?: boolean;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-10 pt-6 sm:px-6 sm:pb-6 sm:pt-5">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Bar className="h-4 w-28 sm:w-80" />
        <div className="flex gap-1.5 sm:gap-2">
          <Block className="h-10 w-28 sm:w-44" />
          <Block className="h-10 w-10" />
        </div>
      </div>
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
        <div>
          <Bar className="h-10 w-11/12 sm:h-12" />
          <Bar className="mt-3 h-10 w-2/3 sm:h-12" />
          <Lines widths={["w-full max-w-lg", "w-4/5 max-w-md"]} className="mt-5" />
          {facts && (
            <div className="mt-7 flex gap-7">
              <Bar className="h-4 w-20" />
              <Bar className="h-4 w-24" />
              <Bar className="h-4 w-24" />
            </div>
          )}
          {weather && <Block className="mt-6 h-[4.75rem] w-[min(26.5rem,100%)]" />}
        </div>
        <div className="grid aspect-[4/3] grid-cols-1 gap-1.5 sm:aspect-[16/10] sm:grid-cols-[2fr_1fr]">
          <Block className="h-full" />
          <div className="hidden grid-rows-2 gap-1.5 sm:grid">
            <Block className="h-full" />
            <Block className="h-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Sticky section nav / tab bar placeholder (h-12, hairline under it). */
export function NavBarSkeleton({ items = [80, 96, 72, 88] }: { items?: number[] }) {
  return (
    <div className="border-b border-border/60">
      <div className="mx-auto flex h-12 max-w-7xl items-center gap-6 overflow-hidden px-4 sm:px-6">
        {items.map((w, i) => (
          <div key={i} style={{ width: w }} className="h-4 shrink-0 rounded-[3px] bg-muted" />
        ))}
      </div>
    </div>
  );
}

/** Two-column detail body: sections on the left, ticket card on the right. */
export function DetailBodySkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_288px] lg:gap-12">
        <div className="max-w-3xl space-y-14">
          <Lines widths={["w-full", "w-full", "w-11/12", "w-3/4"]} />
          <div>
            <Bar className="h-7 w-48" />
            <Lines widths={["w-full", "w-10/12", "w-full", "w-2/3"]} className="mt-5" />
          </div>
        </div>
        <div className="space-y-6">
          <Block className="h-56 bg-muted/70" />
          <Block className="h-32 bg-muted/70" />
        </div>
      </div>
    </div>
  );
}
