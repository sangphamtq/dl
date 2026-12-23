import { R_CARD } from "@/lib/radius";
import { cn } from "@/lib/utils";

export const HERO_ACTION = cn(
  R_CARD,
  "h-10 whitespace-nowrap border border-border bg-background hover:border-foreground/30 hover:bg-muted/60",
);

// The one skin for every clickable block on a photo hero (buttons, the weather card):
// always dark, both themes. Shape (height, padding) is added per use.
export const HERO_SURFACE_ON_DARK = cn(
  R_CARD,
  "border border-white/25 bg-black/10 text-white backdrop-blur-[2px] transition-colors hover:border-white/55 hover:bg-black/25 hover:text-white",
);

export const HERO_ACTION_ON_DARK = cn(HERO_SURFACE_ON_DARK, "h-10 whitespace-nowrap");

// White focus ring for anything on a photo (the theme ring is green and vanishes there).
export const HERO_FOCUS_ON_DARK =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent";

// Three text tiers on a photo hero. Pick one of these rather than a new white/NN.
export const INK_BODY = "text-white/85";
export const INK_MUTED = "text-white/70";
export const INK_FAINT = "text-white/50";
