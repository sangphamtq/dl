"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2, MapPinCheckInside, MapPinPlus } from "@/components/icons";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { Dialog as DialogPrimitive } from "radix-ui";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { SHEET, SHEET_BTN_SOFT, SHEET_OVERLAY } from "@/lib/sheet-ui";
import { LoginDrawer } from "@/components/site/login-drawer";
import { toggleCheckIn } from "@/app/(site)/diem-den/check-in-actions";
import { ReviewForm } from "@/components/site/place-reviews";

type TargetKind = "place" | "spot";

// Pill mờ cho các nút chia sẻ ngoài hero (StaySeek, ShareMap…). Hero điểm đến
// KHÔNG dùng nữa — ở đó nút là hành động editorial trần (xem className bên dưới).
const PILL_BASE =
  "inline-flex h-9 items-center gap-1.5 rounded-[6px] border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60";
const PILL_SURFACE =
  "border-border/60 bg-background/70 text-foreground backdrop-blur-sm hover:bg-muted";

export { PILL_BASE, PILL_SURFACE };

const ACTION_BASE =
  "group inline-flex items-center gap-1.5 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60";

// Nút "Đã đến" cho điểm đến HOẶC địa điểm.
// - Chưa đến: bấm → mở form đánh giá (đánh giá = xác nhận đã đến). Huỷ/bỏ qua → KHÔNG đánh dấu.
// - Đã đến: bấm → hỏi xác nhận → bỏ đánh dấu.
export function CheckInButton({
  targetKind,
  targetId,
  targetName,
  targetImage,
  redirectTo,
  initialChecked,
  isAuthed,
  reviewable = true,
  tone = "default",
  variant = "bare",
  iconOnly = false,
  labelFrom = "always",
  className,
}: {
  targetKind: TargetKind;
  targetId: string;
  targetName: string;
  targetImage?: string | null;
  redirectTo: string;
  initialChecked: boolean;
  isAuthed: boolean;
  reviewable?: boolean;
  tone?: "default" | "onDark";
  variant?: "bare" | "solid";
  iconOnly?: boolean;
  labelFrom?: "always" | "sm";
  className?: string;
}) {
  const [checked, setChecked] = useState(initialChecked);
  const [pending, startTransition] = useTransition();
  const [loginOpen, setLoginOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [openKey, setOpenKey] = useState(0);

  useEffect(() => {
    function onCheckedin(e: Event) {
      if ((e as CustomEvent<{ id: string }>).detail?.id !== targetId) return;
      setChecked(true);
    }
    window.addEventListener("halivivu:checkedin", onCheckedin);
    return () => window.removeEventListener("halivivu:checkedin", onCheckedin);
  }, [targetId]);

  function onClick() {
    if (!isAuthed) {
      setLoginOpen(true);
      return;
    }
    if (!checked) {
      if (reviewable) {
        setOpenKey((k) => k + 1);
        setReviewOpen(true);
      } else {
        startTransition(async () => {
          const res = await toggleCheckIn({ kind: targetKind, id: targetId });
          if (!res.ok) {
            toast.error(res.error);
            return;
          }
          setChecked(res.data.checked);
          if (res.data.checked)
            toast.success(`Đã đánh dấu đã đến ${targetName}`);
        });
      }
      return;
    }
    setConfirmOpen(true);
  }

  function doUncheck() {
    startTransition(async () => {
      const res = await toggleCheckIn({ kind: targetKind, id: targetId });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setChecked(false);
      window.dispatchEvent(
        new CustomEvent("halivivu:uncheckin", { detail: { id: targetId } }),
      );
      toast(`Đã bỏ đánh dấu ${targetName}`);
    });
  }

  const label = checked ? "Đã đến" : "Đánh dấu đã đến";

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        aria-pressed={checked}
        aria-label={iconOnly || labelFrom === "sm" ? label : undefined}
        title={iconOnly || labelFrom === "sm" ? label : undefined}
        className={cn(
          ACTION_BASE,
          variant === "solid"
            ? checked
              ? "border border-white/40 bg-white/10 text-white hover:bg-white/20"
              : "bg-white text-neutral-900 shadow-lg shadow-black/20 hover:bg-white/90"
            : checked
              ? tone === "onDark"
                ? "text-warm-bright hover:text-warm-bright/80"
                : "text-warm hover:text-warm/80"
              : tone === "onDark"
                ? "text-white/85 hover:text-white"
                : "text-foreground hover:text-warm",
          className,
        )}
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : checked ? (
          <MapPinCheckInside className="size-4" aria-hidden />
        ) : (
          <MapPinPlus className="size-4 transition-transform group-hover:-translate-y-0.5" aria-hidden />
        )}
        {!iconOnly &&
          (labelFrom === "sm" ? (
            <span className="hidden sm:inline">{label}</span>
          ) : (
            label
          ))}
      </button>

      {isAuthed && reviewable && (
        <ReviewForm
          key={openKey}
          open={reviewOpen}
          onOpenChange={setReviewOpen}
          defaultExpanded={false}
          target={{
            kind: targetKind,
            id: targetId,
            name: targetName,
            image: targetImage,
          }}
          initial={null}
        />
      )}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogPortal>
          <DialogOverlay className={SHEET_OVERLAY} />
          <DialogPrimitive.Content className={cn(SHEET, "max-w-sm p-6")}>
            <div className="flex items-center gap-3">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-[10px] bg-muted">
                {targetImage ? (
                  <Image src={targetImage} alt="" fill sizes="48px" className="object-cover" />
                ) : (
                  <span className="grid size-full place-items-center text-muted-foreground">
                    <MapPinCheckInside className="size-5" aria-hidden />
                  </span>
                )}
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1 text-xs font-medium text-primary-ink">
                  <MapPinCheckInside className="size-3.5 shrink-0" aria-hidden />
                  Bạn đã đến
                </span>
                <span className="mt-0.5 block truncate font-semibold">{targetName}</span>
              </span>
            </div>

            <DialogTitle className="mt-5 text-lg font-semibold leading-snug">
              Bỏ đánh dấu đã đến?
            </DialogTitle>
            <DialogDescription className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {reviewable
                ? "Nơi này sẽ rời khỏi danh sách đã đến của bạn, và đánh giá của bạn sẽ tạm ẩn khỏi công khai. Đánh dấu lại để hiện lại."
                : "Nơi này sẽ rời khỏi danh sách đã đến của bạn."}
            </DialogDescription>

            <div className="mt-6 grid grid-cols-2 gap-2">
              <DialogClose className={SHEET_BTN_SOFT}>Giữ lại</DialogClose>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  doUncheck();
                }}
                className="h-10 rounded-[10px] bg-warm px-4 text-sm font-medium text-warm-foreground transition-colors hover:bg-warm/90"
              >
                Bỏ đánh dấu
              </button>
            </div>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>

      {!isAuthed && (
        <LoginDrawer
          open={loginOpen}
          onOpenChange={setLoginOpen}
          redirectTo={redirectTo}
        />
      )}
    </>
  );
}
