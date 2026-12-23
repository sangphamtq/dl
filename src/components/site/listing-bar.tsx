"use client";

import { useState } from "react";
import { ChevronDown, Search, X } from "@/components/icons";
import { Glyph } from "@/components/site/glyphs";
import { cn } from "@/lib/utils";
import { R_BADGE, R_CTRL } from "@/lib/radius";
import { TOUCH_INPUT } from "@/lib/touch";
import { CTRL_TEXT } from "@/lib/type";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type SortOption = { key: string; label: string };

// Sticky bar shared by /diem-den and /dia-diem: one h-12 row (same grammar as PlaceTabs),
// underline tabs on the left, bordered search + sort on the right. Below `sm` the search is an
// icon that covers the whole row — never a second row. Must render inside a max-w-7xl px-4
// sm:px-6 container (it bleeds to the viewport edge from there).
export function ListingBar({
  tabs,
  query,
  onQuery,
  onClear,
  placeholder,
  sort,
  sorts,
  onSort,
}: {
  tabs: React.ReactNode;
  query: string;
  onQuery: (q: string) => void;
  onClear?: () => void;
  placeholder: string;
  sort: string;
  sorts: readonly SortOption[];
  onSort: (key: string) => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const sortLabel = sorts.find((s) => s.key === sort)?.label;
  const field = (props: { autoFocus?: boolean; className?: string }) => (
    <BarSearch
      query={query}
      onQuery={onQuery}
      onClear={onClear}
      placeholder={placeholder}
      {...props}
    />
  );

  return (
    <div className="sticky top-0 z-30 mx-[calc(50%-50vw)] border-b border-border/60 bg-background lg:top-14">
      <div className="relative mx-auto flex h-12 max-w-7xl items-center px-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center overflow-x-auto [-ms-overflow-style:none] [mask-image:linear-gradient(to_right,#000_calc(100%-1.5rem),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs}
        </div>

        <div className="ml-3 flex shrink-0 items-center gap-2 border-l border-border/60 pl-3 sm:ml-4 sm:pl-4">
          {field({ className: "hidden w-52 sm:block lg:w-64" })}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={placeholder.replace(/…$/, "")}
            className={cn(BORDERED, "grid size-9 place-items-center text-muted-foreground sm:hidden", query && "border-foreground text-foreground")}
          >
            <Search className="size-4" aria-hidden />
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`Sắp xếp: ${sortLabel}`}
                className={cn(BORDERED, CTRL_TEXT, "inline-flex h-9 shrink-0 items-center justify-center gap-2 max-sm:w-9 sm:pl-3.5 sm:pr-3 data-[state=open]:border-foreground")}
              >
                <Glyph name="sliders" className="size-4 shrink-0 text-muted-foreground sm:hidden" />
                <span className="hidden sm:inline">{sortLabel}</span>
                <ChevronDown className="hidden size-3.5 shrink-0 text-muted-foreground sm:block" aria-hidden />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[9rem]">
              <DropdownMenuRadioGroup value={sort} onValueChange={onSort}>
                {sorts.map((s) => (
                  <DropdownMenuRadioItem
                    key={s.key}
                    value={s.key}
                    className={cn(
                      "pl-2 [&>span:first-child]:hidden",
                      sort === s.key ? "font-semibold text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {s.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {searchOpen && (
          <div
            className="absolute inset-0 flex items-center gap-2 bg-background px-4 sm:hidden"
            onKeyDown={(e) => {
              if (e.key === "Escape") setSearchOpen(false);
            }}
          >
            {field({ autoFocus: true, className: "min-w-0 flex-1" })}
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className={cn(R_CTRL, CTRL_TEXT, "h-9 shrink-0 px-2 text-muted-foreground transition-colors hover:text-foreground")}
            >
              Xong
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Underline tab with the same metrics as SectionTabs indicator="underline" (h-12 row).
export function BarTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        CTRL_TEXT,
        "relative h-12 shrink-0 whitespace-nowrap px-2.5 transition-colors sm:px-3.5",
        active
          ? "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:bg-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

const BORDERED = cn(
  R_CTRL,
  "border border-border bg-transparent transition-colors hover:border-foreground/40 focus-visible:border-foreground focus-visible:outline-none",
);

function BarSearch({
  query,
  onQuery,
  onClear,
  placeholder,
  autoFocus,
  className,
}: {
  query: string;
  onQuery: (q: string) => void;
  onClear?: () => void;
  placeholder: string;
  autoFocus?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("group relative", className)}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-foreground"
        aria-hidden
      />
      <input
        type="search"
        value={query}
        autoFocus={autoFocus}
        onChange={(e) => onQuery(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder.replace(/…$/, "")}
        className={cn(
          BORDERED,
          TOUCH_INPUT,
          "h-9 w-full pl-8 pr-8 text-sm outline-none placeholder:text-muted-foreground/80 focus:border-foreground [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
        )}
      />
      {query && (
        <button
          type="button"
          onClick={() => (onClear ? onClear() : onQuery(""))}
          aria-label="Xóa tìm kiếm"
          className={cn(R_BADGE, "absolute right-1.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground")}
        >
          <X className="size-3.5" aria-hidden />
        </button>
      )}
    </div>
  );
}
