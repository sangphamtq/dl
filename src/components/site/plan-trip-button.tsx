"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Route } from "@/components/icons";
import { Glyph } from "@/components/site/glyphs";
import { cn } from "@/lib/utils";
import { LoginDrawer } from "@/components/site/login-drawer";
import { tripBagChanged } from "@/components/trip/trip-bag-events";
import { Dialog as DialogPrimitive } from "radix-ui";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
} from "@/components/ui/dialog";
import { SheetHeader } from "@/components/site/sheet-header";
import { SHEET, SHEET_BTN_SOFT, SHEET_OVERLAY } from "@/lib/sheet-ui";
import { Button } from "@/components/ui/button";
import {
  cloneTrip,
  getPlanOptions,
  setPlanningTrip,
  type PlanOptions,
} from "@/app/(site)/lich-trinh/actions";

const INTENT_KEY = "halivivu:plan-intent";

export function PlanTripButton({
  placeId,
  placeName,
  image,
  isAuthed,
  className,
  compact = false,
  children,
}: {
  placeId: string;
  placeName: string;
  image?: string | null;
  isAuthed?: boolean;
  className?: string;
  compact?: boolean;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [loginOpen, setLoginOpen] = useState(false);
  const [options, setOptions] = useState<PlanOptions | null>(null);
  const claimed = useRef(false);
  // Bước tạo chuyến là một TRANG — điền sẵn nơi đến.
  const newTripHref = `/lich-trinh/cua-toi/tao?noi-den=${encodeURIComponent(placeId)}`;

  function rememberIntent() {
    try {
      sessionStorage.setItem(INTENT_KEY, placeId);
    } catch {
      /* chế độ riêng tư chặn storage — chỉ mất phần tự mở lại */
    }
  }

  const [busy, setBusy] = useState<string | null>(null);

  function run(id: string, task: () => Promise<unknown>) {
    setBusy(id);
    start(async () => {
      try {
        await task();
      } finally {
        setBusy(null);
      }
    });
  }

  function go(id: string) {
    setOptions(null);
    tripBagChanged();
    router.push(`/lich-trinh/cua-toi/${id}`);
  }

  function open() {
    start(async () => {
      const res = await getPlanOptions(placeId);
      if (!res.ok) {
        if (res.error.includes("đăng nhập")) {
          rememberIntent();
          setLoginOpen(true);
          return;
        }
        toast.error(res.error);
        return;
      }

      // Chưa có chuyến nào cũng không có mẫu ⇒ thẳng vào bước tạo chuyến (nơi đến điền sẵn).
      if (res.data.trips.length === 0 && res.data.templates.length === 0) {
        router.push(newTripHref);
        return;
      }
      setOptions(res.data);
    });
  }

  useEffect(() => {
    if (isAuthed === false || claimed.current) return;
    let pendingId: string | null = null;
    try {
      pendingId = sessionStorage.getItem(INTENT_KEY);
    } catch {
      pendingId = null;
    }
    if (pendingId !== placeId) return;
    claimed.current = true;
    sessionStorage.removeItem(INTENT_KEY);
    open();
    // open() chỉ chạy một lần nhờ `claimed`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthed, placeId]);

  function onClick() {
    if (isAuthed === false) {
      rememberIntent();
      setLoginOpen(true);
      return;
    }
    open();
  }

  const dialogs = (
    <>
        <Dialog open={options !== null} onOpenChange={(o) => !o && setOptions(null)}>
          <DialogPortal>
            <DialogOverlay className={SHEET_OVERLAY} />
            <DialogPrimitive.Content
              onOpenAutoFocus={(e) => e.preventDefault()}
              className={cn(SHEET, "max-w-md")}
            >
              <SheetHeader image={image} label="Lên lịch trình" title={placeName} />
              <DialogDescription className="sr-only">
                Tiếp tục một chuyến đang có, sao một lịch trình mẫu, hoặc tạo chuyến mới.
              </DialogDescription>

              <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 pb-2 pt-5 sm:px-6">
                {options && options.trips.length > 0 && (
                  <PlanGroup title="Tiếp tục chuyến của bạn">
                    {options.trips.map((t) => (
                      <PlanRow
                        key={t.id}
                        busy={busy === t.id}
                        disabled={pending}
                        tile={<Glyph name="route" className="size-5" />}
                        title={t.title}
                        sub={
                          <>
                            <b className="font-semibold tabular-nums text-foreground">{t.count}</b> mục đã thêm
                          </>
                        }
                        onClick={() =>
                          run(t.id, async () => {
                            const res = await setPlanningTrip(t.id);
                            if (!res.ok) return toast.error(res.error);
                            go(t.id);
                          })
                        }
                      />
                    ))}
                  </PlanGroup>
                )}

                {options && options.templates.length > 0 && (
                  <PlanGroup title="Bắt đầu từ lịch trình mẫu">
                    {options.templates.map((t) => (
                      <PlanRow
                        key={t.id}
                        busy={busy === t.id}
                        disabled={pending}
                        tileClassName="bg-primary/10 text-primary-ink"
                        tile={
                          <span className="flex flex-col items-center leading-none">
                            <span className="text-lg font-bold tabular-nums">{t.days}</span>
                            <span className="mt-0.5 text-[0.6rem] font-medium">ngày</span>
                          </span>
                        }
                        title={t.title}
                        sub="Sao về rồi sửa thoải mái"
                        onClick={() =>
                          run(t.id, async () => {
                            const res = await cloneTrip(t.id);
                            if (!res.ok) return toast.error(res.error);
                            toast.success(`Đã sao “${t.title}” về lịch trình của bạn`);
                            go(res.data.id);
                          })
                        }
                      />
                    ))}
                  </PlanGroup>
                )}
              </div>

              <div className="flex gap-2 px-5 pb-5 pt-4 sm:grid sm:grid-cols-2 sm:px-6">
                <DialogClose className={cn(SHEET_BTN_SOFT, "shrink-0 px-5")}>Huỷ</DialogClose>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    setOptions(null);
                    router.push(newTripHref);
                  }}
                  className="inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] bg-warm px-4 text-sm font-medium text-warm-foreground transition-colors hover:bg-warm/90 disabled:opacity-50"
                >
                  <Glyph name="plus" className="size-4" />
                  Tạo chuyến mới
                </button>
              </div>
            </DialogPrimitive.Content>
          </DialogPortal>
        </Dialog>

        <LoginDrawer
          open={loginOpen}
          onOpenChange={setLoginOpen}
          redirectTo={pathname ?? "/"}
          title={`Đăng nhập để lên lịch trình đi ${placeName}`}
          description="Đăng nhập rồi bạn quay lại đúng trang này và tiếp tục ngay."
        />
    </>
  );

  if (children) {
    return (
      <>
        <button
          type="button"
          onClick={onClick}
          disabled={pending}
          className={cn("text-left disabled:opacity-60", className)}
        >
          {children}
        </button>
        {dialogs}
      </>
    );
  }

  return (
    <>
      <Button
        onClick={onClick}
        disabled={pending}
        className={cn(
          "rounded-[6px] bg-warm text-warm-foreground hover:bg-warm/90",
          className,
        )}
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <Route className="size-4" aria-hidden />
        )}
        {compact ? (
          <span>
            <span className="hidden sm:inline">Lên lịch trình</span>
            <span className="sm:hidden">Lịch trình</span>
          </span>
        ) : (
          <span>
            Lên lịch trình
            <span className="hidden sm:inline"> đi {placeName}</span>
          </span>
        )}
      </Button>

      {dialogs}
    </>
  );
}

function PlanGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-base font-semibold">{title}</h3>
      <ul className="mt-3 space-y-1.5">{children}</ul>
    </section>
  );
}

function PlanRow({
  tile,
  tileClassName,
  title,
  sub,
  busy = false,
  disabled,
  onClick,
}: {
  tile: React.ReactNode;
  tileClassName?: string;
  title: string;
  sub: React.ReactNode;
  busy?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        disabled={disabled}
        aria-busy={busy || undefined}
        onClick={onClick}
        className={cn(
          "group flex w-full cursor-pointer items-center gap-3 rounded-[10px] bg-foreground/[0.04] p-2.5 text-left transition-colors hover:bg-foreground/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
          disabled && !busy && "opacity-50",
        )}
      >
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-[6px] bg-background text-muted-foreground",
            tileClassName,
          )}
        >
          {tile}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[0.9375rem] font-medium">{title}</span>
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">{sub}</span>
        </span>
        {busy ? (
          <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" aria-hidden />
        ) : (
          <Glyph
            name="forward"
            className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
          />
        )}
      </button>
    </li>
  );
}
