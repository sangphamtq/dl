import { R_CARD } from "@/lib/radius";
import { cn } from "@/lib/utils";

export const HERO_ACTION = cn(
  R_CARD,
  "h-10 whitespace-nowrap border border-border bg-background hover:border-foreground/30 hover:bg-muted/60",
);

// Same shape as HERO_ACTION, for heroes that sit on a photo (always dark, both themes).
export const HERO_ACTION_ON_DARK = cn(
  R_CARD,
  "h-10 whitespace-nowrap border border-white/35 bg-black/25 text-white backdrop-blur-sm hover:border-white/70 hover:bg-black/40 hover:text-white",
);
