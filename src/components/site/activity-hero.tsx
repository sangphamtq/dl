import { HeroFrame } from "@/components/site/hero-frame";
import { BreadcrumbTrail, type Crumb } from "@/components/site/breadcrumb-trail";
import { type HeroImage } from "@/components/site/place-hero-stack";
import { SpotHeroGallery } from "@/components/site/spot-hero-gallery";
import { AddToTripButton } from "@/components/site/add-to-trip-button";
import { ShareButton } from "@/components/site/share-button";
import { Glyph } from "@/components/site/glyphs";
import { HERO_ACTION as ACTION } from "@/lib/hero-actions";
import { cn } from "@/lib/utils";

// Same frame as SpotHero. An activity has no check-ins or reviews, so the fact row
// carries what decides an activity instead: how long, which season, how much.
export function ActivityHero({
  id,
  slug,
  name,
  summary,
  trail,
  heroImages,
  duration,
  season,
  price,
  isAuthed,
}: {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  trail: Crumb[];
  heroImages: HeroImage[];
  duration: string | null;
  season: string | null;
  price: string | null;
  isAuthed: boolean;
}) {
  const hasFacts = Boolean(duration || season || price);
  return (
    <HeroFrame images={heroImages.map((i) => i.url)} ambient={false}>
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 sm:pb-6 sm:pt-5">
        <div className="mb-6 flex items-center justify-between gap-3">
          <BreadcrumbTrail trail={trail} current={name} />
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <AddToTripButton
              target={{ kind: "activity", id }}
              name={name}
              redirectTo={`/hoat-dong/${slug}`}
              isAuthed={isAuthed}
              variant="bare"
              shortLabel="Lịch trình"
              className={cn(ACTION, "px-2.5 sm:px-3.5")}
            />
            <ShareButton
              title={name}
              iconOnly
              className={cn(ACTION, "w-10 justify-center text-foreground")}
            />
          </div>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
          <div>
            <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
              {name}
            </h1>
            {summary && (
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted-foreground">
                {summary}
              </p>
            )}

            {hasFacts && (
              <dl className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm">
                {duration && (
                  <Fact glyph="clock" label="Thời lượng">
                    <b className="font-semibold text-foreground">{duration}</b>
                  </Fact>
                )}
                {season && (
                  <Fact glyph="calendar" label="Mùa đẹp" tone="season">
                    <b className="font-semibold">{season}</b>
                  </Fact>
                )}
                {price && (
                  <Fact glyph="ticket" label="Giá">
                    <b className="font-semibold tabular-nums text-foreground">{price}</b>
                  </Fact>
                )}
              </dl>
            )}
          </div>

          <div className="relative z-[45]">
            <SpotHeroGallery images={heroImages} name={name} />
          </div>
        </div>
      </div>
    </HeroFrame>
  );
}

function Fact({
  glyph,
  label,
  tone,
  children,
}: {
  glyph: "clock" | "calendar" | "ticket";
  label: string;
  tone?: "season";
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "whitespace-nowrap",
        tone === "season" ? "text-primary-ink" : "text-muted-foreground",
      )}
    >
      <dt className="sr-only">{label}</dt>
      <dd className="inline-flex items-center gap-2">
        <Glyph name={glyph} className="size-4 shrink-0 -translate-y-px" />
        {children}
      </dd>
    </div>
  );
}
