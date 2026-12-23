// Metrics shared by ListingHero and its skeleton (ListingHeroSkeleton). The skeleton
// sets the same strings in transparent ink, so both wrap and size identically —
// change a size here, never in only one of the two.
// Fallback behind the photo, and the skeleton banner: the same colour, so the hop
// skeleton → page does not shift tone.
export const LH_BG = "bg-[#0b1a12]";
export const LH_INNER =
  "relative mx-auto max-w-7xl px-4 pb-8 pt-7 sm:px-6 sm:pb-10 sm:pt-9 lg:pb-10 lg:pt-[calc(3.5rem+2.25rem)]";
export const LH_ROW =
  "flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10";
// pb in the title's own em: Curtain's clip margin is in the wrapper's em (16px),
// too small for the dot under Ị/Ệ at 36px.
export const LH_TITLE =
  "font-[family-name:var(--font-display)] text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[1.05] pb-[0.12em] tracking-[-0.03em]";
export const LH_SUB_GAP = "mt-2 sm:mt-3";
export const LH_SUB =
  "max-w-[36rem] text-[clamp(1rem,1.6vw,1.25rem)] font-normal leading-snug";
export const LH_ACTIONS = "flex flex-wrap items-center gap-2 sm:gap-3";
export const LH_BTN = "h-10 px-4 sm:h-11 sm:px-5";
// HeroLink's type; listed here so the skeleton's ghost buttons get the same width.
export const HERO_LINK_TEXT =
  "text-sm font-semibold sm:text-[0.9375rem]";
