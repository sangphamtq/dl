"use client";

import Link from "next/link";
import { prefetchFor } from "@/lib/prefetch";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { NavGroupMenu, NavLabel } from "./nav-group-menu";

export type NavLink = {
  href: string;
  label: string;
  badge?: string;
  exclude?: string[];
  include?: string[];
};
export type NavColumn = {
  href: string;
  title: string;
  desc?: string;
  badge?: string;
};

export type NavGroup = { label: string; href: string } & (
  | { items: NavLink[]; columns?: never }
  | { columns: NavColumn[]; items?: never }
);
export type NavEntry = NavLink | NavGroup;

export function SiteNav({
  entries,
  className,
}: {
  entries: NavEntry[];
  className?: string;
}) {
  const pathname = usePathname();

  return (
    <nav className={cn("h-full items-center gap-1 font-heading", className)}>
      {entries.map((e) => {
        if ("items" in e || "columns" in e)
          return (
            <NavGroupMenu
              key={e.label}
              label={e.label}
              href={e.href}
              items={e.items}
              columns={e.columns}
            />
          );
        const under = (h: string) =>
          pathname === h || pathname.startsWith(`${h}/`);
        const active =
          (under(e.href) || (e.include?.some(under) ?? false)) &&
          !e.exclude?.some(under);
        return (
          <Link
            key={e.href}
            href={e.href}
            prefetch={prefetchFor(e.href)}
            aria-current={active ? "page" : undefined}
            className="group/nav relative flex h-full items-center px-3 text-base font-normal text-foreground"
          >
            <NavLabel active={active}>{e.label}</NavLabel>
            {e.badge && (
              <Badge className="ml-1 h-4 shrink-0 -translate-y-1.5 border-transparent bg-warm/15 px-1 text-[0.6rem] font-semibold normal-case leading-none text-warm">
                {e.badge}
              </Badge>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
