"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Loader2,
  PenLine,
  Trash2,
  ThumbsUp,
  TriangleAlert,
  MapPin,
  Plus,
  MoreHorizontal,
  Info,
  XIcon,
  type LucideIcon,
} from "@/components/icons";
import { toast } from "sonner";
import { Glyph } from "@/components/site/glyphs";
import { cn } from "@/lib/utils";
import { R_BADGE, R_CTRL } from "@/lib/radius";
import { SHEET, SHEET_BTN_SOFT, SHEET_OVERLAY } from "@/lib/sheet-ui";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog as DialogPrimitive } from "radix-ui";
import {
  Dialog,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { LoginDrawer } from "@/components/site/login-drawer";
import { StarRating } from "@/components/site/star-rating";
import { SectionHeading } from "@/components/site/section-heading";
import { submitReview, deleteReview } from "@/app/(site)/diem-den/review-actions";
import {
  REVIEW_STANCES,
  REVIEW_HIGHLIGHTS,
  REVIEW_CAVEATS,
  stanceMeta,
  MIN_REVIEWS,
  STANCE_TEXT,
  MAX_CONTENT,
  type ReviewStance,
  type ReviewSummary,
  type StanceTone,
} from "@/lib/review-meta";

export type ReviewListItem = {
  id: string;
  author: { id: string; name: string | null; image: string | null };
  stance: ReviewStance;
  highlights: string[];
  caveats: string[];
  content: string | null;
  createdAt: string;
  isMine: boolean;
};

export type MyReview = {
  stance: ReviewStance;
  highlights: string[];
  caveats: string[];
  content: string | null;
};

const BAR_TONE: Record<StanceTone, string> = {
  positive: "bg-primary",
  posSoft: "bg-primary/45",
  neutral: "bg-foreground/15",
  negSoft: "bg-foreground/25",
  negative: "bg-foreground/40",
};
const STANCE_SELECTED: Record<StanceTone, string> = {
  positive: "bg-primary/[0.12] text-primary-ink",
  posSoft: "bg-primary/[0.12] text-primary-ink",
  neutral: "bg-foreground/[0.1] text-foreground",
  negSoft: "bg-warm/[0.14] text-warm-ink",
  negative: "bg-destructive/[0.1] text-destructive",
};
const HL_CHIP = "bg-primary/10 text-primary-ink";
const CV_CHIP = "bg-warm/10 text-warm-ink";


const initial = (name: string | null) =>
  (name?.trim().charAt(0) || "?").toUpperCase();

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("vi-VN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export type ReviewTarget = {
  kind: "place" | "spot";
  id: string;
  slug: string;
  name: string;
  image?: string | null;
};

function targetHref(t: ReviewTarget) {
  return t.kind === "place" ? `/diem-den/${t.slug}` : `/dia-diem/${t.slug}`;
}

export function ReviewsSection({
  target,
  summary,
  reviews,
  myReview,
  isAuthed,
  serif = false,
}: {
  target: ReviewTarget;
  summary: ReviewSummary;
  reviews: ReviewListItem[];
  myReview: MyReview | null;
  isAuthed: boolean;
  serif?: boolean;
}) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [openKey, setOpenKey] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [stanceFilter, setStanceFilter] = useState<ReviewStance | null>(null);
  const [contentOnly, setContentOnly] = useState(false);
  const [preset, setPreset] = useState<ReviewStance | null>(null);
  const router = useRouter();

  useEffect(() => {
    function onSync(e: Event) {
      if ((e as CustomEvent<{ id: string }>).detail?.id !== target.id) return;
      setFormOpen(false);
      router.refresh();
    }
    window.addEventListener("halivivu:checkedin", onSync);
    window.addEventListener("halivivu:uncheckin", onSync);
    return () => {
      window.removeEventListener("halivivu:checkedin", onSync);
      window.removeEventListener("halivivu:uncheckin", onSync);
    };
  }, [target.id, router]);

  function onWrite(stance: ReviewStance | null = null) {
    if (!isAuthed) {
      setLoginOpen(true);
      return;
    }
    setPreset(stance);
    setOpenKey((k) => k + 1);
    setFormOpen(true);
  }

  const hasReviews = summary.total > 0;
  const INITIAL = 5;
  const filtered = reviews.filter(
    (r) =>
      (!stanceFilter || r.stance === stanceFilter) &&
      (!contentOnly || Boolean(r.content?.trim())),
  );
  const shown = showAll ? filtered : filtered.slice(0, INITIAL);

  const writeBtn = (
    <button
      type="button"
      onClick={() => onWrite()}
      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-border bg-background px-4 text-sm font-semibold transition-colors hover:border-foreground/30 hover:bg-muted/60"
    >
      <PenLine className="size-4" aria-hidden />
      {myReview ? "Sửa đánh giá của bạn" : "Viết đánh giá"}
    </button>
  );

  return (
    <section id="danh-gia" className="scroll-mt-32">
      <SectionHeading
        serif={serif}
        title={`Vivu-er nói gì về ${target.name}`}
        size="lead"
      />

      {hasReviews ? (
        // Hai cột ngăn bằng MỘT vạch dọc, không đóng hộp: không phần nào ở đây là
        // một khối bấm được, và nền trang (xám ở điểm đến, trắng ở địa điểm) khác
        // nhau nên tấm nền riêng sẽ chìm ở một trong hai nơi.
        <div className="mt-7 grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-0">
          <div className="md:sticky md:top-28 md:self-start md:pr-10 lg:pr-14">
            <Summary
              summary={summary}
              action={writeBtn}
              activeStance={stanceFilter}
              onSelectStance={(s) =>
                setStanceFilter((cur) => (cur === s ? null : s))
              }
            />
          </div>

          <div className="border-t border-border pt-6 md:border-l md:border-t-0 md:pl-10 md:pt-0 lg:pl-14">
            <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-2">
              {stanceFilter && (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  <span className="text-muted-foreground">Đang lọc:</span>
                  <span className="font-medium">
                    {stanceMeta(stanceFilter).label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStanceFilter(null)}
                    className="text-xs font-medium text-primary transition-colors hover:text-primary/80"
                  >
                    Bỏ lọc
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setContentOnly((v) => !v)}
                aria-pressed={contentOnly}
                className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <span
                  className={cn(
                    R_BADGE,
                    "flex size-4 items-center justify-center border transition-colors",
                    contentOnly
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border",
                  )}
                >
                  {contentOnly && <Glyph name="tick" className="size-3" />}
                </span>
                Chỉ đánh giá có viết
              </button>
            </div>

            {shown.length > 0 ? (
              <ul className="divide-y divide-border/60">
                {shown.map((r) => (
                  <ReviewCard
                    key={r.id}
                    review={r}
                    target={target}
                    onEdit={() => onWrite()}
                  />
                ))}
              </ul>
            ) : (
              <p className="py-6 text-sm text-muted-foreground">
                Không có đánh giá phù hợp bộ lọc.
              </p>
            )}

            {filtered.length > INITIAL && (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="mt-5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
              >
                {showAll
                  ? "Thu gọn"
                  : `Xem thêm ${filtered.length - INITIAL} đánh giá`}
              </button>
            )}
          </div>
        </div>
      ) : (
        // Same two-column frame as the populated state, so the first review doesn't reshape
        // the section. The scale itself is the call to action: picking a sentence opens the
        // form with it already chosen.
        <div className="mt-7 grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-0">
          <div className="md:pr-10 lg:pr-14">
            <p className="font-[family-name:var(--font-display)] text-3xl font-semibold leading-tight tracking-tight">
              Chưa có đánh giá
            </p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Đã đến {target.name}? Cảm nhận của bạn sẽ là điều đầu tiên người sau đọc được.
            </p>
            <div className="mt-6 md:max-w-xs">{writeBtn}</div>
          </div>

          <div className="border-t border-border pt-6 md:border-l md:border-t-0 md:pl-10 md:pt-0 lg:pl-14">
            <p className="text-sm font-medium">Bạn thấy {target.name} thế nào?</p>
            <ul className="-mx-2 mt-3">
              {REVIEW_STANCES.map((s) => (
                <li key={s.value}>
                  <button
                    type="button"
                    onClick={() => onWrite(myReview ? null : s.value)}
                    className={cn(
                      R_CTRL,
                      "group flex w-full items-center gap-3 px-2 py-2.5 text-left text-sm transition-colors hover:bg-muted/60",
                    )}
                  >
                    <span className={cn("size-2.5 shrink-0 rounded-[3px]", BAR_TONE[s.tone])} aria-hidden />
                    <span className="min-w-0 flex-1 text-foreground/85 transition-colors group-hover:text-foreground">
                      {s.label}
                    </span>
                    <StarRating value={s.stars} size="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Glyph name="check" className="size-3.5 shrink-0" />
              Gửi đánh giá là tự đánh dấu bạn đã đến.
            </p>
          </div>
        </div>
      )}

      {!isAuthed && (
        <LoginDrawer
          open={loginOpen}
          onOpenChange={setLoginOpen}
          redirectTo={targetHref(target)}
          title="Đăng nhập để đánh giá"
          description="Đăng nhập và đánh dấu đã đến để chia sẻ cảm nhận của bạn."
        />
      )}
      {isAuthed && (
        <ReviewForm
          key={openKey}
          open={formOpen}
          onOpenChange={setFormOpen}
          defaultExpanded
          target={target}
          initial={myReview}
          presetStance={preset}
        />
      )}
    </section>
  );
}

function ScoreInfo() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Cách tính điểm"
          className="relative text-muted-foreground transition-colors before:absolute before:-inset-3 before:content-[''] hover:text-foreground"
        >
          <Info className="size-4" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72">
        <p className="text-sm font-semibold">Sao tổng hợp từ cảm nhận</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Mỗi Vivu-er chọn một câu cảm nhận, mỗi câu ứng với một số sao. Điểm là
          trung bình số sao:
        </p>
        <ul className="mt-2 space-y-1 text-sm">
          {REVIEW_STANCES.map((s) => (
            <li key={s.value} className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">{s.label}</span>
              <StarRating value={s.stars} size="size-3" />
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function StanceBreakdown({
  summary,
  active,
  onSelect,
}: {
  summary: ReviewSummary;
  active: ReviewStance | null;
  onSelect: (s: ReviewStance) => void;
}) {
  const present = summary.stance.filter((s) => s.count > 0);
  return (
    <div>
      <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-[4px]" aria-hidden>
        {present.map((s) => (
          <span
            key={s.value}
            className={cn("h-full transition-opacity", BAR_TONE[s.tone], active && active !== s.value && "opacity-30")}
            style={{ flexGrow: s.count }}
          />
        ))}
      </div>
      <div className="-mx-2 mt-3">
        {summary.stance.map((s) => {
          const on = active === s.value;
          const empty = s.count === 0;
          return (
            <button
              key={s.value}
              type="button"
              disabled={empty}
              onClick={() => onSelect(s.value)}
              aria-pressed={on}
              className={cn(
                R_CTRL,
                "flex w-full items-center gap-2.5 px-2 py-1 text-left text-sm transition-colors",
                empty ? "cursor-default" : on ? "bg-muted" : "hover:bg-muted/60",
              )}
            >
              <span
                className={cn("size-2 shrink-0 rounded-[2px]", empty ? "bg-muted" : BAR_TONE[s.tone])}
                aria-hidden
              />
              <span
                className={cn(
                  "min-w-0 flex-1 truncate",
                  empty
                    ? "text-muted-foreground/50"
                    : on
                      ? "font-semibold text-foreground"
                      : "text-foreground/80",
                )}
              >
                {s.label}
              </span>
              <span
                className={cn(
                  "tabular-nums",
                  empty ? "text-muted-foreground/50" : "text-muted-foreground",
                )}
              >
                {s.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AspectLine({
  title,
  items,
  tone,
}: {
  title: string;
  items: { value: string; label: string; count: number }[];
  tone?: "warn";
}) {
  return (
    <div className="flex gap-3 text-sm">
      <p
        className={cn(
          "w-[4.75rem] shrink-0 font-medium",
          tone === "warn" ? "text-warm-ink" : "text-primary-ink",
        )}
      >
        {title}
      </p>
      <ul className="flex min-w-0 flex-wrap gap-x-4 gap-y-1 text-foreground/85">
        {items.map((it) => (
          <li key={it.value}>
            {it.label}
            {it.count > 1 && (
              <span className="ps-1 tabular-nums text-muted-foreground">×{it.count}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Summary({
  summary,
  action,
  activeStance,
  onSelectStance,
}: {
  summary: ReviewSummary;
  action: React.ReactNode;
  activeStance: ReviewStance | null;
  onSelectStance: (s: ReviewStance) => void;
}) {
  const topHl = summary.highlights.slice(0, 3);
  const topCv = summary.caveats.slice(0, 2);
  const score = summary.stars.toFixed(1).replace(".", ",");
  const verdict = summary.total >= MIN_REVIEWS;
  return (
    <div>
      {verdict ? (
        <>
          <p className="font-[family-name:var(--font-display)] text-6xl font-semibold leading-none tracking-tight tabular-nums">
            {summary.worthGoingPct}%
          </p>
          <p className="mt-2 font-medium">Vivu-er thấy đáng đi</p>
        </>
      ) : (
        <>
          <p className="font-[family-name:var(--font-display)] text-6xl font-semibold leading-none tracking-tight tabular-nums">
            {score}
          </p>
          <StarRating value={summary.stars} size="size-4" className="mt-3" />
        </>
      )}
      <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
        {verdict && (
          <>
            <StarRating value={summary.stars} size="size-3.5" />
            <b className="font-semibold tabular-nums text-foreground">{score}</b>
          </>
        )}
        <span>
          từ <b className="font-semibold tabular-nums text-foreground">{summary.total}</b> đánh giá
        </span>
        <ScoreInfo />
      </p>

      <div className="mt-6">
        <StanceBreakdown
          summary={summary}
          active={activeStance}
          onSelect={onSelectStance}
        />
      </div>

      <div className="mt-6">{action}</div>

      {(topHl.length > 0 || topCv.length > 0) && (
        <div className="mt-6 space-y-2.5">
          {topHl.length > 0 && <AspectLine title="Điểm cộng" items={topHl} />}
          {topCv.length > 0 && <AspectLine title="Cần lưu ý" items={topCv} tone="warn" />}
        </div>
      )}
    </div>
  );
}

function ReviewCard({
  review,
  target,
  onEdit,
}: {
  review: ReviewListItem;
  target: ReviewTarget;
  onEdit: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const meta = stanceMeta(review.stance);

  function onDelete() {
    if (!confirm("Xoá đánh giá của bạn?")) return;
    startTransition(async () => {
      const res = await deleteReview({ kind: target.kind, id: target.id });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Đã xoá đánh giá.");
      router.refresh();
    });
  }

  // Nhãn điểm cộng / lưu ý KHÔNG lặp lại ở từng đánh giá — cột tổng hợp đã gom
  // chúng; in thêm dưới mỗi bài làm mục này nói mọi thứ hai lần.
  return (
    <li className="flex gap-3 py-5 first:pt-0">
      <Avatar className="mt-0.5 size-9 shrink-0">
        {review.author.image && (
          <AvatarImage
            src={review.author.image}
            alt={review.author.name ?? "Vivu-er"}
          />
        )}
        <AvatarFallback>{initial(review.author.name)}</AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <p className="truncate text-sm font-semibold">
            {review.author.name ?? "Vivu-er ẩn danh"}
          </p>
          <p className="shrink-0 text-xs text-muted-foreground">
            {fmtDate(review.createdAt)}
          </p>

          {review.isMine && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  disabled={pending}
                  aria-label="Tùy chọn đánh giá"
                  className="ml-auto shrink-0 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 data-[state=open]:bg-muted"
                >
                  {pending ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <MoreHorizontal className="size-4" aria-hidden />
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuItem onClick={onEdit}>
                  <PenLine className="size-4" aria-hidden />
                  Sửa
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={onDelete}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="size-4" aria-hidden />
                  Xoá
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <p className="mt-1 flex items-center gap-2">
          <StarRating value={meta.stars} size="size-3.5" />
          <span className={cn("text-sm font-medium", STANCE_TEXT[meta.tone])}>
            {meta.label}
          </span>
        </p>

        {review.content && (
          <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-foreground/90">
            {review.content}
          </p>
        )}

      </div>
    </li>
  );
}

export type ReviewFormTarget = {
  kind: "place" | "spot";
  id: string;
  name: string;
  image?: string | null;
};

export function ReviewForm({
  open,
  onOpenChange,
  defaultExpanded,
  target,
  initial,
  presetStance = null,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  defaultExpanded: boolean;
  target: ReviewFormTarget;
  initial: MyReview | null;
  /** Pre-select a stance for a NEW review without switching the form into edit mode. */
  presetStance?: ReviewStance | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [stance, setStance] = useState<ReviewStance | null>(
    initial?.stance ?? presetStance,
  );
  const [highlights, setHighlights] = useState<string[]>(
    initial?.highlights ?? [],
  );
  const [caveats, setCaveats] = useState<string[]>(initial?.caveats ?? []);
  const [content, setContent] = useState(initial?.content ?? "");
  const hasExisting = Boolean(
    initial &&
      (initial.highlights.length || initial.caveats.length || initial.content),
  );
  const [showDetails, setShowDetails] = useState(defaultExpanded || hasExisting);

  const toggle = (
    list: string[],
    setList: (v: string[]) => void,
    value: string,
  ) =>
    setList(
      list.includes(value) ? list.filter((v) => v !== value) : [...list, value],
    );

  function onSubmit() {
    if (!stance) {
      toast.info("Hãy chọn cảm nhận chung của bạn.");
      return;
    }
    startTransition(async () => {
      const res = await submitReview({
        target: { kind: target.kind, id: target.id },
        stance,
        highlights,
        caveats,
        content,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      window.dispatchEvent(
        new CustomEvent("halivivu:checkedin", { detail: { id: target.id } }),
      );
      toast.success("Đã lưu đánh giá — đã đánh dấu đã đến.");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className={SHEET_OVERLAY} />
        <DialogPrimitive.Content className={cn(SHEET, "max-w-lg")}>
          <div className="flex items-center gap-3.5 px-5 pb-4 pt-5 sm:px-6">
            <div className="relative size-12 shrink-0 overflow-hidden rounded-[10px] bg-muted">
              {target.image ? (
                <Image src={target.image} alt="" fill sizes="48px" className="object-cover" />
              ) : (
                <span className="flex size-full items-center justify-center text-muted-foreground">
                  <MapPin className="size-5" aria-hidden />
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">
                {initial ? "Sửa đánh giá" : "Đánh dấu đã đến"}
              </p>
              <DialogTitle className="mt-0.5 truncate font-[family-name:var(--font-display)] text-xl font-semibold leading-tight tracking-tight">
                {target.name}
              </DialogTitle>
            </div>
            <DialogPrimitive.Close
              aria-label="Đóng"
              className="grid size-9 shrink-0 place-items-center self-start rounded-[10px] bg-foreground/[0.05] text-foreground/70 transition-colors hover:bg-foreground/[0.1] hover:text-foreground"
            >
              <XIcon className="size-[1.125rem]" />
            </DialogPrimitive.Close>
          </div>
          <div aria-hidden className="h-px bg-border" />
          <DialogDescription className="sr-only">
            Chọn cảm nhận chung (bắt buộc), thêm nhãn điểm cộng / cần lưu ý và viết
            cảm nhận nếu muốn.
          </DialogDescription>

          <div className="min-h-0 flex-1 space-y-7 overflow-y-auto px-5 pb-2 pt-5 sm:px-6">
            <fieldset>
              <legend className="text-base font-semibold">
                {initial ? "Cảm nhận của bạn" : "Chuyến đi thế nào?"}
              </legend>
              {!initial && (
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Chọn một câu là đủ, phần còn lại tuỳ bạn.
                </p>
              )}
              <div className="mt-3 space-y-1">
                {REVIEW_STANCES.map((s) => {
                  const on = stance === s.value;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setStance(s.value)}
                      aria-pressed={on}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-[10px] px-4 py-3 text-left transition-colors",
                        on
                          ? STANCE_SELECTED[s.tone]
                          : "bg-foreground/[0.035] hover:bg-foreground/[0.07]",
                      )}
                    >
                      <span className="min-w-0 flex-1 text-[0.9375rem] font-medium">
                        {s.label}
                      </span>
                      <StarRating
                        value={s.stars}
                        size="size-3"
                        className={cn("shrink-0 transition-opacity", !on && "opacity-40")}
                      />
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {showDetails ? (
              <>
                <ChipPicker
                  title="Điểm cộng"
                  hint="Điều khiến bạn thích nơi này"
                  icon={ThumbsUp}
                  iconClass="text-primary-ink"
                  options={REVIEW_HIGHLIGHTS}
                  selected={highlights}
                  onToggle={(v) => toggle(highlights, setHighlights, v)}
                  activeClass={HL_CHIP}
                />

                <ChipPicker
                  title="Cần lưu ý"
                  hint="Điều Vivu-er khác nên biết trước"
                  icon={TriangleAlert}
                  iconClass="text-warm-ink"
                  options={REVIEW_CAVEATS}
                  selected={caveats}
                  onToggle={(v) => toggle(caveats, setCaveats, v)}
                  activeClass={CV_CHIP}
                />

                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <label htmlFor="review-content" className="text-sm font-semibold">
                      Kể lại trải nghiệm{" "}
                      <span className="font-normal text-muted-foreground">(tuỳ chọn)</span>
                    </label>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {content.length}/{MAX_CONTENT}
                    </span>
                  </div>
                  <Textarea
                    id="review-content"
                    value={content}
                    onChange={(e) => setContent(e.target.value.slice(0, MAX_CONTENT))}
                    placeholder={`Điều gì khiến chuyến đi ${target.name} đáng nhớ? Mẹo cho người đi sau?`}
                    rows={3}
                    className="mt-2 resize-none rounded-[10px] border-0 bg-foreground/[0.035] px-4 py-3 shadow-none focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-primary/30"
                  />
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setShowDetails(true)}
                className="group inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3 -ml-3 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground"
              >
                <Plus className="size-4 transition-transform group-hover:rotate-90" aria-hidden />
                Thêm điểm cộng, lưu ý, cảm nhận
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 px-5 pb-5 pt-4 sm:px-6">
            <p className="hidden text-xs text-muted-foreground sm:block">
              Hiện công khai kèm tên bạn.
            </p>
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                disabled={pending}
                className={SHEET_BTN_SOFT}
              >
                Huỷ
              </button>
              <Button
                onClick={onSubmit}
                disabled={pending || !stance}
                className="h-10 rounded-[10px] px-5"
              >
                {pending && <Loader2 className="size-4 animate-spin" />}
                {initial ? "Cập nhật" : "Đánh dấu đã đến"}
              </Button>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}

function ChipPicker({
  title,
  hint,
  icon: Icon,
  iconClass,
  options,
  selected,
  onToggle,
  activeClass,
}: {
  title: string;
  hint: string;
  icon: LucideIcon;
  iconClass: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  selected: string[];
  onToggle: (value: string) => void;
  activeClass: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <Icon className={cn("size-4 shrink-0", iconClass)} aria-hidden />
        <p className="shrink-0 whitespace-nowrap text-sm font-semibold">{title}</p>
        <span className="min-w-0 truncate text-xs text-muted-foreground">{hint}</span>
        {selected.length > 0 && (
          <span className="ml-auto shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
            đã chọn {selected.length}
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {options.map((o) => {
          const on = selected.includes(o.value);
          return (
            <button
              key={o.value}
              type="button"
              onClick={() => onToggle(o.value)}
              aria-pressed={on}
              className={cn(
                "h-9 rounded-[10px] px-3.5 text-sm font-medium transition-colors",
                on
                  ? activeClass
                  : "bg-foreground/[0.035] text-foreground/75 hover:bg-foreground/[0.07] hover:text-foreground",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
