// Floating modal surface shared by the review form and the un-check-in confirm
// (same language as the ⌘K search box). Width is set per use with `max-w-*`.
// SHEET_SKIN is the look without the centred-modal placement (install prompt).
export const SHEET_SKIN =
  "rounded-[16px] bg-background shadow-[0_32px_80px_-24px_rgb(0_0_0/0.5),0_0_0_1px_rgb(0_0_0/0.04)] dark:shadow-[0_32px_80px_-24px_rgb(0_0_0/0.8),0_0_0_1px_rgb(255_255_255/0.08)]";

export const SHEET = `fixed left-1/2 top-1/2 z-50 flex max-h-[88dvh] w-[calc(100%-1.5rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden ${SHEET_SKIN} outline-none duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95`;

// No backdrop-blur on full-screen overlays: re-blurring the whole page on every frame of the
// fade drops frames on weak / software-rendered GPUs (Windows PCs without HW acceleration).
export const SHEET_OVERLAY = "bg-black/45";

export const SHEET_BTN_SOFT =
  "h-10 rounded-[10px] bg-foreground/[0.05] px-4 text-sm font-medium transition-colors hover:bg-foreground/[0.1] disabled:opacity-50";

export const SHEET_BTN_PRIMARY =
  "inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90";
