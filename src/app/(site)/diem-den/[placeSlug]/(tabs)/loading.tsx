"use client";

import { usePathname } from "next/navigation";
import { R_BADGE, R_CARD, R_CTRL } from "@/lib/radius";
import { cn } from "@/lib/utils";

// Hero + PlaceTabs live in the (tabs) layout and stay mounted, so this only stands in for the
// body — of a tab, or of the overview (depth 2). loading.tsx gets no params — read the URL.
// Keep each variant in step with its section component (title → filter row → content).
export default function TabContentLoading() {
  const parts = usePathname().split("/").filter(Boolean);
  const tab = parts.length > 2 ? parts[parts.length - 1] : null;

  // `min-h-svh`: PlaceTabs scrolls the bar to the top on a tab switch — a short skeleton would
  // clamp that scroll and leave the page resting part-way into the hero once content arrives.
  // Listing tabs: heading sits in the hero ⇒ body opens on the filter row (as [loai]/page.tsx).
  const bare = tab !== null && tab !== "di-chuyen";
  return (
    <div
      className={cn(
        "page-loading mx-auto min-h-svh w-full max-w-7xl px-4 sm:px-6",
        bare ? "pb-14 pt-2 sm:pb-20 sm:pt-3" : "py-14 sm:py-20",
      )}
      aria-busy
      aria-label="Đang tải nội dung"
    >
      {tab === null ? (
        <>
          <Title w="w-64" />
          <CardGrid count={3} className="mt-7" />
        </>
      ) : tab === "di-chuyen" ? (
        <ArticleSkeleton />
      ) : tab === "am-thuc" ? (
        <FoodSkeleton />
      ) : (
        <ListingSkeleton withToggle={tab === "dia-diem" || tab === "hoat-dong"} />
      )}
    </div>
  );
}

const bar = "rounded-[3px] bg-muted";

function Title({ w = "w-72" }: { w?: string }) {
  return <div className={cn(bar, "h-9 max-w-full sm:h-10", w)} />;
}

function Chips({ widths, small = false }: { widths: number[]; small?: boolean }) {
  return (
    <div className="flex gap-2 overflow-hidden">
      {widths.map((w, i) => (
        <div
          key={i}
          className={cn(R_CTRL, "shrink-0 bg-muted", small ? "h-8" : "h-9")}
          style={{ width: w }}
        />
      ))}
    </div>
  );
}

function CardGrid({
  meta = false,
  count = 6,
  className,
}: {
  meta?: boolean;
  count?: number;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <div className={cn(R_CARD, "aspect-[3/2] w-full bg-muted")} />
          {meta && <div className={cn(bar, "mt-3.5 h-3 w-1/3")} />}
          <div className={cn(bar, meta ? "mt-2 h-5 w-2/3" : "mt-3.5 h-5 w-2/3")} />
          <div className={cn(bar, "mt-2 h-4 w-full")} />
        </div>
      ))}
    </div>
  );
}

// Địa điểm · Trải nghiệm · Lưu trú: chip row (the heading is in the hero).
function ListingSkeleton({ withToggle }: { withToggle: boolean }) {
  return (
    <>
      <div className="mt-6 flex items-start gap-3 sm:mt-7">
        <div className="min-w-0 flex-1">
          <Chips widths={[64, 92, 84, 78]} />
        </div>
        {withToggle && <div className={cn(R_CTRL, "h-9 w-20 shrink-0 bg-muted")} />}
      </div>
      <CardGrid meta={!withToggle} className="mt-8" />
    </>
  );
}

// Ẩm thực (heading in the hero): sticky two-row filter bar (meals, then kind), a count line, then the grid.
function FoodSkeleton() {
  return (
    <>
      <div className="-mx-4 mt-3 border-b border-border/60 px-4 sm:-mx-6 sm:mt-4 sm:px-6">
        <div className="flex items-center gap-2 py-3">
          <div className={cn(R_CTRL, "h-9 w-24 shrink-0 bg-muted")} />
          <span className="h-5 w-px shrink-0 bg-border" aria-hidden />
          <Chips widths={[76, 56, 56, 52, 68]} />
        </div>
        <div className="flex items-center gap-1.5 pb-3">
          <div className={cn(bar, "h-3 w-8 shrink-0")} />
          <Chips small widths={[52, 110, 70, 84]} />
        </div>
      </div>
      <div className={cn(bar, "mt-6 h-4 w-16")} />
      <CardGrid meta className="mt-6" />
    </>
  );
}

// Di chuyển: one blog article, with a sticky table of contents from `lg`.
function ArticleSkeleton() {
  return (
    <div className="lg:flex lg:items-start lg:gap-14">
      <div className="min-w-0 max-w-[48rem] flex-1">
        <Title w="w-[28rem]" />
        <div className={cn(bar, "mt-3 h-4 w-40")} />
        <div className="mt-6 space-y-2.5">
          <div className={cn(bar, "h-5 w-full")} />
          <div className={cn(bar, "h-5 w-11/12")} />
        </div>
        <div className="mt-8 space-y-3">
          {["w-full", "w-full", "w-10/12", "w-full", "w-9/12"].map((w, i) => (
            <div key={i} className={cn(bar, "h-4", w)} />
          ))}
        </div>
        <div className={cn(bar, "mt-9 h-6 w-56")} />
        <div className="mt-4 space-y-3">
          {["w-full", "w-11/12", "w-full", "w-8/12"].map((w, i) => (
            <div key={i} className={cn(bar, "h-4", w)} />
          ))}
        </div>
      </div>
      <div className="hidden lg:block lg:w-[20rem] lg:shrink-0">
        <div className={cn(R_BADGE, "h-4 w-24 bg-muted")} />
        <div className="mt-4 space-y-3">
          {["w-48", "w-56", "w-40", "w-52"].map((w, i) => (
            <div key={i} className={cn(bar, "h-4", w)} />
          ))}
        </div>
      </div>
    </div>
  );
}
