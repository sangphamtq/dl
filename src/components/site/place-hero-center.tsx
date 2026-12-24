import Link from "next/link";
import { ChevronDown, Star } from "@/components/icons";
import { PlaceHeroCanvas } from "@/components/site/place-hero-canvas";
import { BreadcrumbTrail } from "@/components/site/breadcrumb-trail";
import { HERO_ACTION_ON_DARK } from "@/lib/hero-actions";
import { cn } from "@/lib/utils";
import { PlaceHeroTitle } from "@/components/site/place-hero-shell";
import type { HeroImage } from "@/components/site/place-hero-stack";
import { ShareButton } from "@/components/site/share-button";
import { CheckInButton } from "@/components/site/check-in-button";
import { PlanTripButton } from "@/components/site/plan-trip-button";
import { CheckInFaces, type CheckInPerson } from "@/components/site/check-in-faces";
import type { PlaceStat } from "@/lib/place-meta";
import { HeroWeather } from "@/components/site/hero-weather";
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

const MICRO = "text-[0.72rem] font-medium uppercase tracking-[0.1em]";
const DT = `${MICRO} text-white/70`;

const ITEM =
  "px-2 text-center sm:border-l sm:border-white/25 sm:px-8 sm:first:border-l-0";

export function PlaceHeroCenter({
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
  const metaCount =
    stats.length +
    (visitors && visitors.total > 0 ? 1 : 0) +
    (reviews && reviews.total > 0 ? 1 : 0);
  const hasMeta = metaCount >= 2;

  return (
    <PlaceHeroCanvas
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
      <div className="mx-auto w-full max-w-3xl text-center">
        <PlaceHeroTitle name={place.name} className="text-balance font-[family-name:var(--font-display)] text-[clamp(3.25rem,10vw,8.5rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-white group-data-[compact]/place:text-[clamp(2.5rem,6vw,4.5rem)]" />

        {place.tagline && (
          <>
            <span
              aria-hidden
              className="mx-auto mt-5 block h-px w-10 bg-white/30 sm:mt-7 group-data-[compact]/place:hidden"
            />
            <p className="mx-auto mt-4 max-w-2xl text-balance group-data-[compact]/place:hidden sm:mt-6 text-[clamp(1.125rem,2.4vw,1.65rem)] leading-snug text-white/85">
              {place.tagline}
            </p>
          </>
        )}


        {hasMeta && (
          <dl className="mx-auto mt-7 flex flex-wrap items-start justify-center gap-y-5 [text-shadow:0_0_12px_rgba(0,0,0,0.55)] sm:mt-10 sm:gap-y-6">
            {stats.map((s) => (
              <div key={s.label} className={ITEM}>
                <dt className={DT}>{s.label}</dt>
                <dd className="mt-1.5 flex h-8 items-center justify-center text-xl font-semibold tabular-nums text-white">
                  {s.value.toLocaleString("vi-VN")}
                </dd>
              </div>
            ))}

            {reviews && reviews.total > 0 && (
              <div className={ITEM}>
                <dt className={DT}>Đánh giá</dt>
                <dd className="mt-1.5 flex h-8 items-center justify-center">
                  <Link
                    href={`/diem-den/${place.slug}#danh-gia`}
                    scroll
                    className="group inline-flex items-baseline gap-1.5 text-xl font-semibold text-white"
                  >
                    <Star
                      className="size-4 shrink-0 translate-y-0.5 fill-warm-bright text-warm-bright"
                      aria-hidden
                    />
                    <span className="tabular-nums">
                      {reviews.stars.toFixed(1).replace(".", ",")}
                    </span>
                    <span className="hidden text-sm font-normal text-white/70 transition-colors group-hover:text-white sm:inline">
                      {reviews.total} nhận xét
                    </span>
                    <ChevronDown
                      className="hidden size-4 shrink-0 translate-y-0.5 text-white/70 transition-transform group-hover:translate-y-1 sm:block"
                      aria-hidden
                    />
                  </Link>
                </dd>
              </div>
            )}

            {visitors && visitors.total > 0 && (
              <div className={ITEM}>
                <dt className={DT}>Đã đến</dt>
                <dd className="mt-1.5 flex h-8 items-center justify-center">
                  <CheckInFaces
                    image={heroImages[0]?.url ?? null}
                    people={visitors.people}
                    total={visitors.total}
                    tone="onDark"
                    placeName={place.name}
                    reviewsHref={
                      reviews && reviews.total > 0
                        ? `/diem-den/${place.slug}#danh-gia`
                        : undefined
                    }
                    label={`${visitors.total.toLocaleString("vi-VN")} Vivu-er`}
                    dense
                  />
                </dd>
              </div>
            )}
          </dl>
        )}

        {weather && (
          <div className="mt-6 flex justify-center group-data-[compact]/place:hidden sm:mt-8">
            <HeroWeather weather={weather} onDark />
          </div>
        )}

      </div>
    </PlaceHeroCanvas>
  );
}
