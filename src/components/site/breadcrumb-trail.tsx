import Link from "next/link";
import { ChevronLeft } from "@/components/icons";
import { Glyph } from "@/components/site/glyphs";
import { cn } from "@/lib/utils";

export type Crumb = { href: string; label: string };

const HOME: Crumb = { href: "/", label: "Trang chủ" };

// "Trang chủ" is always prepended. Below `sm` only the parent level survives, as a back
// link: on detail heroes the action buttons share this row, and the full trail would
// truncate down to a single character.
export function BreadcrumbTrail({
  trail = [],
  current,
  tone = "default",
  className,
}: {
  trail?: Crumb[];
  current?: string;
  tone?: "default" | "onDark";
  className?: string;
}) {
  const links = [HOME, ...trail];
  const parent = links[links.length - 1];
  const dark = tone === "onDark";
  const link = dark
    ? "transition-colors hover:text-white"
    : "transition-colors hover:text-foreground";
  const sep = (
    <Glyph
      name="chevron-down"
      className={cn(
        "size-3.5 shrink-0 -rotate-90",
        dark ? "text-white/45" : "text-muted-foreground/50",
      )}
    />
  );

  return (
    <nav
      aria-label="Đường dẫn"
      className={cn(
        "flex min-w-0 items-center text-sm",
        dark
          ? "font-medium text-white/80 [text-shadow:0_1px_3px_rgba(0,0,0,0.45)]"
          : "text-muted-foreground",
        className,
      )}
    >
      <Link
        href={parent.href}
        className={cn("group inline-flex max-w-full items-center gap-1 sm:hidden", link)}
      >
        <ChevronLeft
          className="size-4 shrink-0 transition-transform group-hover:-translate-x-0.5"
          aria-hidden
        />
        <span className="truncate">{parent.label}</span>
      </Link>
      <ol className="hidden min-w-0 items-center gap-1.5 sm:flex">
        {links.map((c, i) => (
          <li key={c.href} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && sep}
            <Link href={c.href} className={cn("truncate", link)}>
              {c.label}
            </Link>
          </li>
        ))}
        {current && (
          <li className="flex min-w-0 items-center gap-1.5">
            {sep}
            <span
              aria-current="page"
              className={cn("truncate", dark ? "text-white" : "text-foreground")}
            >
              {current}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}
