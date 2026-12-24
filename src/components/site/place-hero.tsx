import { BreadcrumbTrail } from "@/components/site/breadcrumb-trail";
import { HERO_ACTION } from "@/lib/hero-actions";
import { cn } from "@/lib/utils";
import { PlaceHeroTitle } from "@/components/site/place-hero-shell";
import { HeroWeather } from "@/components/site/hero-weather";
import type { Weather } from "@/lib/weather";

import { HeroFrame } from "@/components/site/hero-frame";
import { type HeroImage } from "@/components/site/place-hero-stack";
import { SpotHeroGallery } from "@/components/site/spot-hero-gallery";
import { ShareButton } from "@/components/site/share-button";
import { CheckInButton } from "@/components/site/check-in-button";
import { PlanTripButton } from "@/components/site/plan-trip-button";
import { CheckInFaces, type CheckInPerson } from "@/components/site/check-in-faces";
import { SolidStar } from "@/components/site/star-rating";
import type { PlaceStat } from "@/lib/place-meta";

type PlaceHeroData = {
  id: string;
  slug: string;
  name: string;
  kind: string;
  tagline: string | null;
  provinceName: string | null;
  isFeatured: boolean;
  parent: { slug: string; name: string } | null;
};

// Same frame as SpotHero (`/dia-diem/[slug]`): change one, change the other.
export function PlaceHero({
  place,
  heroImages,
  stats,
  back,
  checkIn,
  visitors,
  reviews,
  weather,
}: {
  place: PlaceHeroData;
  heroImages: HeroImage[];
  stats: PlaceStat[];
  back?: { href: string; label: string };
  checkIn?: { checked: boolean; isAuthed: boolean };
  visitors?: { total: number; people: CheckInPerson[] };
  reviews?: { stars: number; total: number };
  weather?: Weather | null;
}) {
  const reviewsHref = `/diem-den/${place.slug}#danh-gia`;
  const hasVisitors = !!visitors && visitors.total > 0;
  const hasReviews = !!reviews && reviews.total > 0;
  const shownStats = stats.filter((s) => s.value > 0);

  return (
    <HeroFrame images={heroImages.map((i) => i.url)} ambient={false}>
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 sm:pb-6 sm:pt-5">
        <div className="mb-6 flex items-center justify-between gap-3">
          <BreadcrumbTrail
            current={place.name}
            trail={[
              ...(back ? [back] : []),
              ...(place.parent
                ? [{ href: `/diem-den/${place.parent.slug}`, label: place.parent.name }]
                : []),
            ]}
          />
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {checkIn && (
              <PlanTripButton
                image={heroImages[0]?.url ?? null}
                placeId={place.id}
                placeName={place.name}
                isAuthed={checkIn.isAuthed}
                compact
                className={cn(
                  HERO_ACTION,
                  "gap-1.5 px-2.5 text-sm font-medium text-foreground shadow-none hover:text-foreground sm:px-3.5",
                )}
              />
            )}
            {checkIn && (
              <CheckInButton
                targetKind="place"
                targetId={place.id}
                targetName={place.name}
                targetImage={heroImages[0]?.url ?? null}
                redirectTo={`/diem-den/${place.slug}`}
                initialChecked={checkIn.checked}
                isAuthed={checkIn.isAuthed}
                reviewable={place.kind === "destination"}
                labelFrom="sm"
                className={cn(
                  HERO_ACTION,
                  "w-10 justify-center text-foreground hover:text-foreground sm:w-auto sm:px-3.5",
                  "aria-pressed:border-primary/40 aria-pressed:bg-primary/5 aria-pressed:text-primary-ink aria-pressed:hover:bg-primary/10 aria-pressed:hover:text-primary-ink",
                )}
              />
            )}
            <ShareButton
              title={place.name}
              iconOnly
              className={cn(HERO_ACTION, "w-10 justify-center text-foreground")}
            />
          </div>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
          <div>
            <PlaceHeroTitle name={place.name} className="text-balance text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl" />
            {place.tagline && (
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted-foreground group-data-[compact]/place:hidden">
                {place.tagline}
              </p>
            )}

            {(hasVisitors || hasReviews || shownStats.length > 0) && (
              <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm">
                {hasVisitors && (
                  <CheckInFaces
                    image={heroImages[0]?.url ?? null}
                    people={visitors.people}
                    total={visitors.total}
                    placeName={place.name}
                    reviewsHref={hasReviews ? reviewsHref : undefined}
                    className="gap-2.5 hover:opacity-100 [&_[data-slot=avatar]]:size-7 [&_[data-slot=avatar-group]]:-translate-y-[1.5px]"
                    label={
                      <span className="whitespace-nowrap">
                        <b className="font-semibold tabular-nums text-foreground">
                          {visitors.total}
                        </b>{" "}
                        Vivu-er đã đến
                      </span>
                    }
                  />
                )}
                {hasReviews && (
                  <a
                    href={reviewsHref}
                    aria-label={`Điểm ${reviews.stars.toFixed(1).replace(".", ",")} trên 5 từ ${reviews.total} đánh giá`}
                    className="group inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <SolidStar className="size-4 shrink-0 -translate-y-[1.5px] text-warm" />
                    <b className="font-semibold tabular-nums transition-colors group-hover:text-primary-ink">
                      {reviews.stars.toFixed(1).replace(".", ",")}
                    </b>
                  </a>
                )}
                {shownStats.map((s) => (
                  <span key={s.label} className="whitespace-nowrap text-muted-foreground">
                    <b className="font-semibold tabular-nums text-foreground">
                      {s.value.toLocaleString("vi-VN")}
                    </b>{" "}
                    {s.label}
                  </span>
                ))}
              </div>
            )}

            {weather && <HeroWeather weather={weather} className="mt-6 group-data-[compact]/place:hidden" />}
          </div>

          <div className="relative z-[45] group-data-[compact]/place:hidden">
            <SpotHeroGallery images={heroImages} name={place.name} />
          </div>
        </div>
      </div>
    </HeroFrame>
  );
}
