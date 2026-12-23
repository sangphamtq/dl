// One typographic voice for the public site. Headings and controls are sentence case;
// only MICRO (tiny category labels / photo badges) stays uppercase + tracked, because at
// 0.6rem it is a label tier, not a heading.
const DISPLAY = "font-[family-name:var(--font-display)] font-semibold text-balance";

export const H_PAGE = `${DISPLAY} text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.1] tracking-[-0.03em]`;
export const H_SECTION = `${DISPLAY} text-[clamp(1.625rem,3vw,2.25rem)] leading-[1.15] tracking-[-0.02em]`;
export const H_MINOR = `${DISPLAY} text-xl leading-[1.2] tracking-[-0.015em] sm:text-2xl`;

export const CTRL_TEXT = "text-sm font-medium";
export const MICRO = "text-[0.6rem] font-semibold uppercase tracking-[0.14em]";
