import { LoadingFlag } from "@/components/site/loading-flag";
import { R_CARD, R_CTRL } from "@/lib/radius";
import { cn } from "@/lib/utils";
import {
  HERO_LINK_TEXT,
  LH_ACTIONS,
  LH_BG,
  LH_BTN,
  LH_INNER,
  LH_ROW,
  LH_SUB,
  LH_SUB_GAP,
  LH_TITLE,
} from "@/lib/listing-hero-ui";

// Route skeletons are built from these pieces so every page waits in its own shape.
// Two invariants carried over from PageLoading:
//  · `page-loading` (marker for `pnpm check:loading`; shown at once, no delay — see globals.css).
//  · <LoadingFlag/> turns the overlay header solid while there is no hero under it.
//
// `hero`: a DARK banner standing in for a photo hero. Pass it here (not in children) so
// LoadingFlag is skipped: the overlay header does sit on a hero, it must stay transparent.
export function SkeletonPage({
  label = "Đang tải trang",
  className,
  hero,
  children,
}: {
  label?: string;
  className?: string;
  hero?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <>
      {hero ?? <LoadingFlag />}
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

export function Bar({ className, dark = false, style }: { className?: string; dark?: boolean; style?: React.CSSProperties }) {
  return <div style={style} className={cn("rounded-[3px]", dark ? "bg-white/15" : "bg-muted", className)} />;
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
          {weather && <Block className="mt-6 h-12 w-[min(16rem,100%)]" />}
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

// Ghost text: the real string in transparent ink on a grey bar, so the skeleton line
// wraps and sizes exactly like the text it stands in for.
function Ghost({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-[3px] bg-white/15 text-transparent [-webkit-box-decoration-break:clone] [box-decoration-break:clone]">
      {children}
    </span>
  );
}

/** Banner of /diem-den · /dia-diem · /lich-trinh (ListingHero). Pass the page's own strings. */
export function ListingHeroSkeleton({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle: string;
  actions: string[];
}) {
  return (
    <section className={cn("relative", LH_BG)} aria-hidden>
      <div className={LH_INNER}>
        <div className="mb-4 flex h-5 items-center">
          <Bar dark className="h-3.5 w-24 sm:w-40" />
        </div>
        <div className={LH_ROW}>
          <div className="min-w-0">
            <p className={LH_TITLE}>
              <Ghost>{title}</Ghost>
            </p>
            <p className={cn(LH_SUB, LH_SUB_GAP)}>
              <Ghost>{subtitle}</Ghost>
            </p>
          </div>
          <div className={cn(LH_ACTIONS, "shrink-0")}>
            {actions.map((a) => (
              <span
                key={a}
                className={cn(R_CTRL, "inline-flex items-center bg-white/15 text-transparent", HERO_LINK_TEXT, LH_BTN)}
              >
                {a}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Mirrors ListingBar (/diem-den · /dia-diem): h-12 full-bleed row, underline tabs, bordered search + sort.
 *  Render inside the page's max-w-7xl px-4 sm:px-6 container, like the real bar. */
export function ListingBarSkeleton({ tabs }: { tabs: number[] }) {
  return (
    <div className="mx-[calc(50%-50vw)] border-b border-border/60">
      <div className="mx-auto flex h-12 max-w-7xl items-center px-4 sm:px-6">
        <div className="flex min-w-0 flex-1 gap-5 overflow-hidden sm:gap-7">
          {tabs.map((w, i) => (
            <Bar key={i} className="h-4 shrink-0" style={{ width: w }} />
          ))}
        </div>
        <div className="ml-3 flex shrink-0 items-center gap-2 border-l border-border/60 pl-3 sm:ml-4 sm:pl-4">
          <Ctrl className="hidden h-9 w-52 sm:block lg:w-64" />
          <Ctrl className="size-9 sm:hidden" />
          <Ctrl className="h-9 w-9 sm:w-[6.25rem]" />
        </div>
      </div>
    </div>
  );
}
