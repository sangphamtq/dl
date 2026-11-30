"use client";

import { useState } from "react";
import { Share2, Link2, Check, MoreHorizontal } from "@/components/icons";
import { cn } from "@/lib/utils";
import { R_CARD, R_CTRL } from "@/lib/radius";
import { PILL_BASE, PILL_SURFACE } from "@/components/site/check-in-button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

const SHARE_ICON =
  "inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function ShareButton({
  title,
  className,
  iconOnly = false,
}: {
  title: string;
  className?: string;
  iconOnly?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [href, setHref] = useState("");
  const [canNative, setCanNative] = useState(false);

  function onOpenChange(open: boolean) {
    if (!open) return;
    setHref(window.location.href);
    setCanNative(typeof navigator.share === "function");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  function openWindow(u: string) {
    window.open(u, "_blank", "noopener,noreferrer");
  }

  function shareMessenger() {
    const link = encodeURIComponent(href);
    const appId = process.env.NEXT_PUBLIC_FB_APP_ID;
    openWindow(
      appId
        ? `https://www.facebook.com/dialog/send?app_id=${appId}&link=${link}&redirect_uri=${link}`
        : `fb-messenger://share/?link=${link}`,
    );
  }

  async function shareNative() {
    try {
      await navigator.share({ title, url: href });
    } catch {
      /* user cancelled */
    }
  }

  const display = href.replace(/^https?:\/\//, "").replace(/^www\./, "");

  return (
    <DropdownMenu onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Chia sẻ ${title}`}
          title={iconOnly ? "Chia sẻ" : undefined}
          className={cn(
            iconOnly ? SHARE_ICON : cn(PILL_BASE, PILL_SURFACE),
            className,
          )}
        >
          <Share2 className="size-4" aria-hidden />
          {!iconOnly && "Chia sẻ"}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className={cn(R_CARD, "w-[19rem] p-2 shadow-lg")}
      >
        <div className="px-2 pb-2.5 pt-1.5">
          <p className="text-xs text-muted-foreground">Chia sẻ</p>
          <p className="mt-0.5 truncate text-sm font-semibold">{title}</p>
        </div>

        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            copy();
          }}
          className={cn(
            R_CTRL,
            "gap-2.5 border border-border px-2.5 py-2 focus:bg-muted/60",
          )}
        >
          <Link2 className="size-4 text-muted-foreground" aria-hidden />
          <span className="min-w-0 flex-1 truncate text-muted-foreground">
            {display}
          </span>
          {copied ? (
            <Check className="size-4 text-primary-ink" aria-hidden />
          ) : (
            <CopyIcon />
          )}
          <span className="sr-only" aria-live="polite">
            {copied ? "Đã sao chép" : "Sao chép liên kết"}
          </span>
        </DropdownMenuItem>

        <div className="mt-2 grid gap-0.5">
          <ShareRow icon={<MessengerIcon />} label="Messenger" onSelect={shareMessenger} />
          {canNative && (
            <ShareRow
              icon={<MoreHorizontal className="size-4 text-foreground" aria-hidden />}
              label="Ứng dụng khác"
              hint="Zalo, tin nhắn…"
              onSelect={shareNative}
            />
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ShareRow({
  icon,
  label,
  hint,
  onSelect,
}: {
  icon: React.ReactNode;
  label: string;
  hint?: string;
  onSelect: () => void;
}) {
  return (
    <DropdownMenuItem
      onSelect={onSelect}
      className={cn(R_CTRL, "gap-3 px-2 py-1.5 focus:bg-muted/60")}
    >
      <span
        className={cn(
          R_CTRL,
          "grid size-8 shrink-0 place-items-center bg-muted text-foreground",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{label}</span>
        {hint && (
          <span className="block text-xs text-muted-foreground">{hint}</span>
        )}
      </span>
    </DropdownMenuItem>
  );
}

function CopyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4 shrink-0 text-foreground"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
    </svg>
  );
}

function MessengerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 text-foreground" fill="currentColor" aria-hidden>
      <path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.14.26.35.27.57l.05 1.78c.04.57.62.94 1.14.71l1.99-.88c.17-.07.36-.09.54-.04.91.25 1.88.39 2.87.39 5.64 0 10-4.13 10-9.7C22 6.13 17.64 2 12 2Zm6.01 7.46-2.94 4.66c-.47.74-1.47.93-2.18.4l-2.33-1.75a.6.6 0 0 0-.72 0l-3.15 2.39c-.42.32-.97-.18-.69-.63l2.94-4.66c.47-.74 1.47-.93 2.18-.4l2.33 1.75c.21.16.51.16.72 0l3.15-2.39c.42-.32.97.18.69.63Z" />
    </svg>
  );
}
