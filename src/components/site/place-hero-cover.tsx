import Link from "next/link";
import { Star } from "@/components/icons";
import { PlaceHeroCanvas } from "@/components/site/place-hero-canvas";
import { BreadcrumbTrail } from "@/components/site/breadcrumb-trail";
import { HERO_ACTION_ON_DARK, INK_BODY, INK_MUTED } from "@/lib/hero-actions";
import { cn } from "@/lib/utils";
import { PlaceHeroTitle } from "@/components/site/place-hero-shell";
import type { HeroImage } from "@/components/site/place-hero-stack";
import { ShareButton } from "@/components/site/share-button";
import { CheckInButton } from "@/components/site/check-in-button";
import { PlanTripButton } from "@/components/site/plan-trip-button";
import { CheckInFaces, type CheckInPerson } from "@/components/site/check-in-faces";
import type { PlaceStat } from "@/lib/place-meta";
import { HeroWeatherInline } from "@/components/site/hero-weather";
import type { Weather } from "@/lib/weather";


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



export function PlaceHeroCover({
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
  const hasReviews = !!reviews && reviews.total > 0;
  const hasVisitors = !!visitors && visitors.total > 0;
  const shownStats = stats.filter((s) => s.value > 0);

  return (
    <PlaceHeroCanvas
      variant="cover"
      placeName={place.name}
      images={heroImages}
      topBar={
        <div className="flex items-center justify-between gap-3">
          <BreadcrumbTrail
            current={place.name}
            tone="onDark"
            trail={[
              ...(back ? [back] : []),
              ...(place.parent
                ? [{ href: `/diem-den/${place.parent.slug}`, label: place.parent.name }]
                : []),
            ]}
          />
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {checkIn && (
              <>
                <PlanTripButton
                  image={heroImages[0]?.url ?? null}
                  placeId={place.id}
                  placeName={place.name}
                  isAuthed={checkIn.isAuthed}
                  compact
                  className={cn(
                    HERO_ACTION_ON_DARK,
                    "gap-1.5 px-2.5 text-sm font-medium shadow-none sm:px-3.5",
                  )}
                />
                <CheckInButton
                  targetKind="place"
                  targetId={place.id}
                  targetName={place.name}
                  targetImage={heroImages[0]?.url ?? null}
                  redirectTo={`/diem-den/${place.slug}`}
                  initialChecked={checkIn.checked}
                  isAuthed={checkIn.isAuthed}
                  reviewable={place.kind === "destination"}
                  tone="onDark"
                  labelFrom="sm"
                  className={cn(
                    HERO_ACTION_ON_DARK,
                    "w-10 justify-center sm:w-auto sm:px-3.5",
                    "aria-pressed:border-white/70 aria-pressed:bg-white/20 aria-pressed:text-white aria-pressed:hover:bg-white/25 aria-pressed:hover:text-white",
                  )}
                />
              </>
            )}
            <ShareButton
              title={place.name}
              iconOnly
              className={cn(HERO_ACTION_ON_DARK, "w-10 justify-center")}
            />
          </div>
        </div>
      }
    >
      <div>
        <PlaceHeroTitle name={place.name} className="text-balance font-[family-name:var(--font-display)] text-[clamp(2.75rem,6.5vw,5.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-white group-data-[compact]/place:text-[clamp(2rem,4.5vw,3.75rem)]" />

        {place.tagline && (
          <p className={cn("mt-4 max-w-xl text-balance text-[clamp(1.0625rem,1.8vw,1.375rem)] leading-snug sm:mt-5 group-data-[compact]/place:hidden", INK_BODY)}>
            {place.tagline}
          </p>
        )}

        {(weather || hasReviews || hasVisitors || shownStats.length > 0) && (
          <div className={cn("mt-6 flex flex-wrap items-center gap-y-3 text-[0.9375rem] [text-shadow:0_0_12px_rgba(0,0,0,0.55)] sm:mt-7 sm:gap-x-8", INK_MUTED, "gap-x-4")}>
            {weather && <HeroWeatherInline weather={weather} />}

            {hasReviews && (
              <Link
                href={reviewsHref}
                scroll
                aria-label={`Điểm ${reviews.stars.toFixed(1).replace(".", ",")} trên 5 từ ${reviews.total} nhận xét`}
                className="group inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-white"
              >
                <Star
                  className="size-4 shrink-0 -translate-y-px fill-warm-bright text-warm-bright"
                  aria-hidden
                />
                <b className="font-semibold tabular-nums text-white">
                  {reviews.stars.toFixed(1).replace(".", ",")}
                </b>
                <span className="hidden sm:inline">{reviews.total} nhận xét</span>
              </Link>
            )}

            {hasVisitors && (
              <CheckInFaces
                image={heroImages[0]?.url ?? null}
                people={visitors.people}
                total={visitors.total}
                tone="onDark"
                placeName={place.name}
                reviewsHref={hasReviews ? reviewsHref : undefined}
                className="gap-2.5 [&_[data-slot=avatar]]:size-7"
                label={
                  <span className="whitespace-nowrap">
                    <b className="font-semibold tabular-nums text-white">
                      {visitors.total.toLocaleString("vi-VN")}
                    </b>{" "}
                    <span className="hidden sm:inline">Vivu-er </span>đã đến
                  </span>
                }
              />
            )}

            {shownStats.map((s) => (
              <span key={s.label} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <s.icon className="size-4 shrink-0 sm:hidden" aria-hidden />
                <b className="font-semibold tabular-nums text-white">
                  {s.value.toLocaleString("vi-VN")}
                </b>
                <span className="hidden sm:inline">{s.label}</span>
                <span className="sr-only sm:hidden">{s.label}</span>
              </span>
            ))}
          </div>
        )}

      </div>
    </PlaceHeroCanvas>
  );
}
