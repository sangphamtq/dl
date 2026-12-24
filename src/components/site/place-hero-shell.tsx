"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { placeTabTitle } from "@/lib/place-tab-title";

const CompactCtx = createContext(false);

/** True on a destination's sub-tabs: the hero lives in the (tabs) layout and shrinks there. */
export function usePlaceHeroCompact() {
  return useContext(CompactCtx);
}

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

// The layout never re-renders on tab switches, so "which tab" must be read on the client.
// Server-rendered parts of the hero react through `group-data-[compact]/place:*` classes.
export function PlaceHeroShell({
  overviewHref,
  children,
}: {
  overviewHref: string;
  children: React.ReactNode;
}) {
  const compact = usePathname() !== overviewHref;
  const ref = useRef<HTMLDivElement | null>(null);
  const lastH = useRef(0);
  const animating = useRef(false);
  const prevCompact = useRef(compact);

  // Remember the hero's settled height: by the time the switch commits, the DOM is already new.
  useEffect(() => {
    const hero = ref.current?.firstElementChild as HTMLElement | null;
    if (!hero) return;
    lastH.current = hero.offsetHeight;
    const ro = new ResizeObserver(() => {
      if (!animating.current) lastH.current = hero.offsetHeight;
    });
    ro.observe(hero);
    return () => ro.disconnect();
  }, []);

  // Animate the hero's OWN height (not a wrapper's): its photo layer is `inset-0`, so the photo
  // keeps filling it — a wrapper taller than the hero would flash page background.
  useIsoLayoutEffect(() => {
    if (prevCompact.current === compact) return;
    prevCompact.current = compact;
    const hero = ref.current?.firstElementChild as HTMLElement | null;
    if (!hero) return;
    const from = lastH.current;
    const to = hero.offsetHeight;
    lastH.current = to;
    if (!from || from === to) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Hero already scrolled away (tab bar stuck) ⇒ nothing to see; PlaceTabs re-scrolls instead.
    const header = window.matchMedia("(min-width: 1024px)").matches ? 56 : 0;
    if (hero.getBoundingClientRect().top + from <= header) return;

    // Every hero root is already `overflow-hidden`, so the shrinking box clips its own content.
    animating.current = true;
    const grow = hero.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: 420,
      easing: EASE,
    });
    const body = hero.querySelector<HTMLElement>("[data-hero-body]");
    const fade = body?.animate(
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 360, delay: 80, easing: EASE, fill: "backwards" },
    );
    const done = () => {
      animating.current = false;
    };
    grow.onfinish = done;
    grow.oncancel = done;
    return () => {
      grow.cancel();
      fade?.cancel();
    };
  }, [compact]);

  return (
    <CompactCtx.Provider value={compact}>
      <div ref={ref} className="group/place" data-compact={compact ? "" : undefined}>
        {children}
      </div>
    </CompactCtx.Provider>
  );
}

/** The hero's h1: the place name on the overview, the tab's "task + place" heading on a tab. */
export function PlaceHeroTitle({ name, className }: { name: string; className?: string }) {
  const title = placeTabTitle(usePathname(), name) ?? name;
  return <h1 className={className}>{title}</h1>;
}
