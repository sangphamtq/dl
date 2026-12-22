"use client";

import { useState } from "react";
import Link from "next/link";
import { Glyph } from "@/components/site/glyphs";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar";
import { Dialog as DialogPrimitive } from "radix-ui";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SheetHeader } from "@/components/site/sheet-header";
import { SHEET, SHEET_BTN_SOFT, SHEET_OVERLAY } from "@/lib/sheet-ui";
import { cn } from "@/lib/utils";
import { timeAgo } from "@/lib/format";
import { R_CTRL } from "@/lib/radius";
import {
  MIN_REVIEWS,
  REVIEW_STANCES,
  STANCE_BAR,
  STANCE_TEXT,
  isWorthGoing,
  stanceMeta,
  type ReviewStance,
} from "@/lib/review-meta";

export type CheckInPerson = {
  id: string;
  name: string | null;
  image: string | null;
  stance?: ReviewStance | null;
  checkedAt?: string;
};

const FACES = 5;
const DENSE_FACES = 3;
const initial = (name: string | null) =>
  (name?.trim().charAt(0) || "?").toUpperCase();

export function CheckInFaces({
  people,
  total,
  label = "Vivu-er đã đến",
  placeName,
  image,
  reviewsHref,
  tone = "default",
  dense = false,
  className,
}: {
  people: CheckInPerson[];
  total: number;
  label?: React.ReactNode;
  placeName?: string;
  image?: string | null;
  reviewsHref?: string;
  tone?: "default" | "onDark";
  dense?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  if (total <= 0 || people.length === 0) return null;

  const faces = people.slice(0, FACES);
  const overflow = total - faces.length;
  const denseOverflow = total - Math.min(faces.length, DENSE_FACES);

  // Only count stances when the list is complete: `people` is capped server-side,
  // and a ratio over a partial list would describe a different set than `total`.
  const complete = people.length >= total;
  const reviewed = people.filter((p) => p.stance).length;
  const worth = people.filter((p) => isWorthGoing(p.stance)).length;
  const rest = total - people.length;
  // Same threshold as the review cards: a ratio from one or two people misleads.
  const showStances = complete && reviewed >= MIN_REVIEWS;
  const stanceCounts: Partial<Record<ReviewStance, number>> = {};
  for (const p of people) if (p.stance) stanceCounts[p.stance] = (stanceCounts[p.stance] ?? 0) + 1;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={`Xem ${total} Vivu-er đã đến`}
          className={cn(
            R_CTRL,
            "group inline-flex cursor-pointer items-center text-left transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            dense ? "gap-2 sm:gap-3" : "gap-3",
            className,
          )}
        >
          <AvatarGroup>
            {faces.map((p, i) => (
              <Avatar
                key={p.id}
                className={cn(
                  dense && "size-6 sm:size-8",
                  dense && i >= DENSE_FACES && "hidden sm:flex",
                )}
              >
                {p.image && (
                  <AvatarImage src={p.image} alt={p.name ?? "Vivu-er"} />
                )}
                <AvatarFallback>{initial(p.name)}</AvatarFallback>
              </Avatar>
            ))}
            {dense && denseOverflow > 0 && (
              <AvatarGroupCount className="size-6 text-xs sm:hidden">
                +{denseOverflow > 99 ? "99" : denseOverflow}
              </AvatarGroupCount>
            )}
            {overflow > 0 && (
              <AvatarGroupCount
                className={cn(dense && "hidden sm:flex sm:size-8 sm:text-sm")}
              >
                +{overflow > 99 ? "99" : overflow}
              </AvatarGroupCount>
            )}
          </AvatarGroup>
          <span
            className={cn(
              "text-sm transition-colors",
              dense && "hidden sm:inline",
              tone === "onDark"
                ? "text-white/70 group-hover:text-white"
                : "text-muted-foreground group-hover:text-foreground",
            )}
          >
            {label}
          </span>
        </button>
      </DialogTrigger>

      <DialogPortal>
        <DialogOverlay className={SHEET_OVERLAY} />
        <DialogPrimitive.Content
          // Opening with the mouse would otherwise land focus on the close button.
          onOpenAutoFocus={(e) => e.preventDefault()}
          className={cn(SHEET, "max-w-md")}
        >
          <SheetHeader
            image={image}
            label="Vivu-er đã đến"
            title={placeName ?? "Vivu-er đã đến"}
          />
          <DialogDescription className="sr-only">
            Danh sách người đã đánh dấu đã đến, kèm cảm nhận nếu họ có đánh giá.
          </DialogDescription>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-3 pt-5 sm:px-6">
            <div className="flex items-end justify-between gap-4">
              <p className="flex items-baseline gap-2">
                <span className="font-[family-name:var(--font-display)] text-4xl font-bold leading-none tracking-tight tabular-nums">
                  {total.toLocaleString("vi-VN")}
                </span>
                <span className="text-sm text-muted-foreground">người đã đến</span>
              </p>
              {showStances && (
                <p className="text-right text-sm text-muted-foreground">
                  <b className="font-semibold tabular-nums text-primary-ink">
                    {worth}/{reviewed}
                  </b>{" "}
                  thấy đáng đi
                </p>
              )}
            </div>
            {showStances && (
              <div className="mt-4 flex h-1.5 gap-0.5 overflow-hidden rounded-[3px]" aria-hidden>
                {REVIEW_STANCES.map((st) => {
                  const n = stanceCounts[st.value] ?? 0;
                  return n > 0 ? (
                    <span key={st.value} className={STANCE_BAR[st.tone]} style={{ flexGrow: n }} />
                  ) : null;
                })}
              </div>
            )}

            <ul className="mt-5 space-y-1">
              {people.map((p) => {
                const meta = p.stance ? stanceMeta(p.stance) : null;
                return (
                  <li
                    key={p.id}
                    className="-mx-2.5 flex items-center gap-3 rounded-[10px] px-2.5 py-2 transition-colors hover:bg-foreground/[0.04]"
                  >
                    <Avatar className="size-10">
                      {p.image && <AvatarImage src={p.image} alt={p.name ?? "Vivu-er"} />}
                      <AvatarFallback>{initial(p.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.9375rem] font-medium">
                        {p.name ?? "Vivu-er ẩn danh"}
                      </p>
                      {/* Stance on its own line: beside the name, a long stance squeezes the name on narrow screens. */}
                      {meta && (
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs">
                          <span
                            aria-hidden
                            className={cn("size-2 shrink-0 rounded-[2px]", STANCE_BAR[meta.tone])}
                          />
                          <span className={cn("font-medium", STANCE_TEXT[meta.tone])}>
                            {meta.label}
                          </span>
                        </p>
                      )}
                    </div>
                    {p.checkedAt && (
                      <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                        {timeAgo(new Date(p.checkedAt))}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            {rest > 0 && (
              <p className="mt-2 text-sm text-muted-foreground">
                và <b className="font-semibold tabular-nums text-foreground">{rest.toLocaleString("vi-VN")}</b> người khác
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 px-5 pb-5 pt-3 sm:px-6">
            <DialogClose className={SHEET_BTN_SOFT}>Đóng</DialogClose>
            {reviewsHref && reviewed > 0 && (
              <Link
                href={reviewsHref}
                onClick={() => setOpen(false)}
                className="group inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Đọc đánh giá
                <Glyph name="forward" className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
