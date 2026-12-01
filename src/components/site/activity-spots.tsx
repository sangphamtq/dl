import Link from "next/link";
import { Glyph } from "@/components/site/glyphs";
import { R_CTRL } from "@/lib/radius";
import { cn } from "@/lib/utils";

export type ActivitySpotItem = {
  slug: string;
  name: string;
  category: string | null;
  // Per-spot blurb first (how the activity happens HERE), spot's own tagline as fallback.
  body: string | null;
  // Real picture only — no stock fallback (same rule as SpotActivities).
  image: string | null;
  imageAlt: string | null;
};

// Mirror of SpotActivities: the M:N link read from the activity side.
export function ActivitySpots({ items }: { items: ActivitySpotItem[] }) {
  const withThumb = items.some((it) => it.image);
  return (
    <ul className="border-t border-border/60">
      {items.map((it) => (
        <li key={it.slug} className="border-b border-border/60">
          <Link href={`/dia-diem/${it.slug}`} className="group flex gap-x-4 py-5 sm:gap-x-5">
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
                    <Glyph name="pin" className="size-5 text-muted-foreground/40" />
                  </span>
                )}
              </span>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-4">
                <h3 className="min-w-0 flex-1 text-base font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary sm:text-lg">
                  {it.name}
                </h3>
                <Glyph
                  name="forward"
                  className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                />
              </div>
              {it.category && (
                <p className="mt-1 text-xs text-muted-foreground">{it.category}</p>
              )}
              {it.body && (
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-foreground/75">
                  {it.body}
                </p>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
