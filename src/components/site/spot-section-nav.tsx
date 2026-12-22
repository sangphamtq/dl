"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { NavIcon } from "@/components/site/nav-icons";
import { cn } from "@/lib/utils";

// id = mục cuộn trong trang (anchor). href = mục điều hướng sang trang khác.
// icon = mục nút đặc biệt render BÊN PHẢI thanh (Cộng đồng / Bản đồ) kèm icon,
// giống PlaceTabs bên điểm đến.
export type SectionItem = {
  id: string;
  label: string;
  href?: string;
  icon?: "map" | "community";
};

export function SpotSectionNav({
  items,
  currentId,
}: {
  items: SectionItem[];
  currentId?: string;
}) {
  const [active, setActive] = useState(currentId ?? items[0]?.id ?? "");
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [stuck, setStuck] = useState(false);

  const navItems = items.filter((it) => !it.icon);
  const communityItem = items.find((it) => it.icon === "community");
  const mapItem = items.find((it) => it.icon === "map");

  const sectionKey = navItems
    .filter((i) => !i.href)
    .map((i) => i.id)
    .join("|");
  // Set while a tab click scrolls smoothly: the sections passed on the way must not
  // repaint the active tab, or it hops through every one of them.
  const lockRef = useRef(false);

  useEffect(() => {
    if (currentId || !sectionKey) return;
    const ids = sectionKey.split("|");
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el != null);
    if (els.length === 0) return;

    // Entries only report elements whose state CHANGED, so keep the full set here.
    const inBand = new Set<string>();
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inBand.add(e.target.id);
          else inBand.delete(e.target.id);
        }
        if (lockRef.current) return;
        const first = ids.find((id) => inBand.has(id));
        if (first) setActive(first);
      },
      { rootMargin: "-25% 0px -65% 0px", threshold: 0 },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [sectionKey, currentId]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const offset = window.matchMedia("(min-width: 1024px)").matches ? 64 : 0;
    const obs = new IntersectionObserver(
      ([e]) => setStuck(!e.isIntersecting),
      { rootMargin: `-${offset}px 0px 0px 0px`, threshold: 0 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (navItems.length <= 1 && !communityItem && !mapItem) return null;

  function jump(e: React.MouseEvent, id: string) {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    setActive(id);
    lockRef.current = true;
    let timer = 0;
    const release = () => {
      lockRef.current = false;
      window.clearTimeout(timer);
      window.removeEventListener("scrollend", release);
    };
    window.addEventListener("scrollend", release, { once: true });
    // Fallback for browsers without `scrollend`, and for a click on the section
    // already in view (no scroll happens, so no scrollend fires).
    timer = window.setTimeout(release, 1200);
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const itemClass = (isActive: boolean) =>
    cn(
      "relative shrink-0 whitespace-nowrap px-3 py-3.5 text-sm font-medium transition-colors",
      isActive
        ? "text-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary"
        : "text-muted-foreground hover:text-foreground",
    );
  const rightClass = (isActive: boolean) =>
    cn(
      "inline-flex shrink-0 items-center gap-1.5 py-3.5 text-sm font-medium transition-colors",
      isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
    );

  return (
    <>
      <div ref={sentinelRef} aria-hidden className="h-0" />
      <div
        className={cn(
          "sticky top-0 lg:top-14 z-40 border-b border-border/60 bg-background/80 backdrop-blur-lg transition-shadow duration-200",
          stuck && "shadow-sm",
        )}
      >
        <div className="mx-auto flex h-12 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <nav className="flex min-w-0 items-center gap-1 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {navItems.map((it) => {
              const isActive = active === it.id;
              if (it.href) {
                return (
                  <Link
                    key={it.id}
                    href={it.href}
                    aria-current={isActive ? "true" : undefined}
                    className={itemClass(isActive)}
                  >
                    {it.label}
                  </Link>
                );
              }
              return (
                <a
                  key={it.id}
                  href={`#${it.id}`}
                  onClick={(e) => jump(e, it.id)}
                  aria-current={isActive ? "true" : undefined}
                  className={itemClass(isActive)}
                >
                  {it.label}
                </a>
              );
            })}
          </nav>

          {(communityItem || mapItem) && (
            <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
              {communityItem && (
                <Link
                  href={communityItem.href ?? "#"}
                  aria-current={active === communityItem.id ? "true" : undefined}
                  className={rightClass(active === communityItem.id)}
                >
                  <NavIcon
                    name="community"
                    active={active === communityItem.id}
                    className="size-[1.1rem]"
                  />
                  {communityItem.label}
                </Link>
              )}
              {mapItem && (
                <Link
                  href={mapItem.href ?? "#"}
                  aria-current={active === mapItem.id ? "true" : undefined}
                  className={rightClass(active === mapItem.id)}
                >
                  <NavIcon
                    name="map"
                    active={active === mapItem.id}
                    className="size-[1.1rem]"
                  />
                  {mapItem.label}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
