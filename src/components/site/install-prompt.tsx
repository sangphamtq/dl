"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Ic } from "@/components/icon";
import { Glyph } from "@/components/site/glyphs";
import { R_CARD, R_CTRL } from "@/lib/radius";
import { SHEET_BTN_PRIMARY, SHEET_BTN_SOFT, SHEET_SKIN } from "@/lib/sheet-ui";
import { cn } from "@/lib/utils";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const SNOOZE_KEY = "halivivu:install-dismissed";
const SNOOZE_MS = 30 * 24 * 60 * 60 * 1000;
const DELAY_MS = 8000;
const HIDDEN_ON = ["/cms", "/sale", "/login", "/offline"];

const snoozed = () => {
  try {
    const at = Number(localStorage.getItem(SNOOZE_KEY));
    return Boolean(at) && Date.now() - at < SNOOZE_MS;
  } catch {
    return false;
  }
};

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export function InstallPrompt({ siteName }: { siteName: string }) {
  const pathname = usePathname();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [ready, setReady] = useState<false | "native" | "ios">(false);

  useEffect(() => {
    if (isStandalone() || snoozed()) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setReady(false);
      setDeferred(null);
      try {
        localStorage.setItem(SNOOZE_KEY, String(Date.now()));
      } catch {}
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    const t = setTimeout(() => setReady(isIos() ? "ios" : "native"), DELAY_MS);
    return () => {
      clearTimeout(t);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    setReady(false);
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now()));
    } catch {}
  };

  const install = async () => {
    if (!deferred) return;
    setReady(false);
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now()));
    } catch {}
  };

  const hidden = HIDDEN_ON.some((p) => pathname.startsWith(p));
  if (hidden || !ready || (!deferred && ready !== "ios")) return null;

  const ios = !deferred;

  return (
    <div
      role="dialog"
      aria-labelledby="install-title"
      aria-describedby="install-desc"
      className={cn(
        SHEET_SKIN,
        "fixed inset-x-3 bottom-[calc(0.75rem+var(--bottom-nav-h))] z-40 p-5",
        "animate-in fade-in slide-in-from-bottom-4 duration-300",
        "sm:inset-x-auto sm:left-6 sm:w-[23rem] lg:bottom-6",
      )}
    >
      <div className="flex items-center gap-3">
        <Image
          src="/icons/icon-192.png"
          alt=""
          width={48}
          height={48}
          className={cn(R_CARD, "size-12 shrink-0 bg-muted object-contain")}
          aria-hidden
        />
        <span className="min-w-0">
          <span className="flex items-center gap-1 text-xs font-medium text-primary-ink">
            <Glyph name="download" className="size-3.5 shrink-0" />
            Ứng dụng miễn phí
          </span>
          <span className="mt-0.5 block truncate font-semibold">{siteName}</span>
        </span>
      </div>

      <p id="install-title" className="mt-5 text-lg font-semibold leading-snug">
        Cài {siteName} vào máy
      </p>
      <p id="install-desc" className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
        {ios
          ? "Hai bước trên Safari, không cần App Store."
          : "Mở nhanh như một ứng dụng, xem lại được cả khi mất sóng giữa đường."}
      </p>

      {ios && (
        <ol className="mt-4 grid gap-2">
          <Step n={1} icon={<Ic icon="ios-share" className="size-4" aria-hidden />}>
            Bấm <b className="font-medium text-foreground">Chia sẻ</b> ở thanh dưới
          </Step>
          <Step n={2} icon={<Glyph name="plus" className="size-4" />}>
            Chọn <b className="font-medium text-foreground">Thêm vào MH chính</b>
          </Step>
        </ol>
      )}

      <div className={cn("mt-6 grid gap-2", ios ? "grid-cols-1" : "grid-cols-2")}>
        <button type="button" onClick={dismiss} className={SHEET_BTN_SOFT}>
          {ios ? "Đã hiểu" : "Để sau"}
        </button>
        {!ios && (
          <button type="button" onClick={install} className={SHEET_BTN_PRIMARY}>
            <Glyph name="download" className="size-4" />
            Cài đặt
          </button>
        )}
      </div>
    </div>
  );
}

function Step({
  n,
  icon,
  children,
}: {
  n: number;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-3 text-sm text-muted-foreground">
      <span
        className={cn(R_CTRL, "grid size-8 shrink-0 place-items-center bg-muted text-foreground")}
        aria-hidden
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="sr-only">Bước {n}: </span>
        {children}
      </span>
    </li>
  );
}
