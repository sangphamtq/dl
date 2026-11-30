import Link from "next/link";
import { Glyph } from "@/components/site/glyphs";
import { R_CTRL } from "@/lib/radius";
import { cn } from "@/lib/utils";

export type SpotActivityItem = {
  slug: string;
  name: string;
  // Per-spot blurb first (how this activity happens HERE), activity description as fallback.
  body: string | null;
  // Real picture only — no stock fallback (CLAUDE.md: a stranger's photo under a real
  // activity's name is worse than no photo).
  image: string | null;
  imageAlt: string | null;
  duration: string | null;
  season: string | null;
  price: string | null;
};

export function SpotActivities({ items }: { items: SpotActivityItem[] }) {
  const withThumb = items.some((it) => it.image);
  return (
    <ul className="border-t border-border/60">
      {items.map((it) => (
        <li key={it.slug} className="border-b border-border/60">
          <Row it={it} withThumb={withThumb} />
        </li>
      ))}
    </ul>
  );
}

function Row({ it, withThumb }: { it: SpotActivityItem; withThumb: boolean }) {
  const free = it.price === "Miễn phí";
  const priceClass = cn(
    "text-sm tabular-nums",
    free ? "text-muted-foreground" : "font-semibold text-foreground",
  );

  return (
    <Link href={`/hoat-dong/${it.slug}`} className="group flex gap-x-4 py-5 sm:gap-x-5">
      {withThumb && (
        <span
          className={cn(
            R_CTRL,
            "relative aspect-[4/3] w-24 shrink-0 self-start overflow-hidden bg-muted sm:w-32",
          )}
        >
          {it.image ? (
            // eslint-disable-next-line @next/next/no-img-element -- per-spot imageUrl is free-form, not in next/image remotePatterns
            <img
              src={it.image}
              alt={it.imageAlt ?? ""}
              loading="lazy"
              className="absolute inset-0 size-full object-cover"
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center">
              <Glyph name="sparkle" className="size-5 text-muted-foreground/40" />
            </span>
          )}
        </span>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-4">
          <h3 className="min-w-0 flex-1 text-base font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary sm:text-lg">
            {it.name}
          </h3>
          {it.price && (
            <span className={cn(priceClass, "hidden shrink-0 pt-0.5 sm:block")}>
              {it.price}
            </span>
          )}
        </div>

        {(it.duration || it.season || it.price) && (
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            {it.duration && (
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Glyph name="clock" className="size-3.5 shrink-0" />
                {it.duration}
              </span>
            )}
            {it.season && (
              <span className="inline-flex items-center gap-1.5 font-medium text-primary-ink">
                <Glyph name="calendar" className="size-3.5 shrink-0" />
                {it.season}
              </span>
            )}
            {it.price && <span className={cn(priceClass, "sm:hidden")}>{it.price}</span>}
          </p>
        )}

        {it.body && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-foreground/75">
            {it.body}
          </p>
        )}
      </div>
    </Link>
  );
}
