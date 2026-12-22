import { HeroFrame } from "@/components/site/hero-frame";
import { BreadcrumbTrail } from "@/components/site/breadcrumb-trail";
import { type HeroImage } from "@/components/site/place-hero-stack";
import { SpotHeroGallery } from "@/components/site/spot-hero-gallery";
import { PlaceVideos, type PlaceVideo } from "@/components/site/tiktok-videos";
import { CheckInButton } from "@/components/site/check-in-button";
import { AddToTripButton } from "@/components/site/add-to-trip-button";
import { CheckInFaces, type CheckInPerson } from "@/components/site/check-in-faces";
import { ShareButton } from "@/components/site/share-button";
import { SolidStar } from "@/components/site/star-rating";
import { HERO_ACTION as ACTION } from "@/lib/hero-actions";
import { cn } from "@/lib/utils";

export type SpotHeroProps = {
  id: string;
  name: string;
  tagline: string | null;
  place: {
    slug: string;
    name: string;
    parent?: { slug: string; name: string } | null;
  };
  checkInImage: string;
  heroImages: HeroImage[];
  videos: PlaceVideo[];
  checkIn: { checked: boolean; isAuthed: boolean };
  visitors: { total: number; people: CheckInPerson[] };
  reviewSummary: { total: number; stars: number };
  reviewsHref: string;
  checkInRedirect: string;
};

export function SpotHero({
  id,
  name,
  tagline,
  place,
  checkInImage,
  heroImages,
  videos,
  checkIn,
  visitors,
  reviewSummary,
  reviewsHref,
  checkInRedirect,
}: SpotHeroProps) {
  return (
    <HeroFrame images={heroImages.map((i) => i.url)} ambient={false}>
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 sm:pb-6 sm:pt-5">
        <div className="mb-6 flex items-center justify-between gap-3">
          <SpotBreadcrumb place={place} current={name} />
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <AddToTripButton
              target={{ kind: "spot", id }}
              name={name}
              redirectTo={checkInRedirect}
              isAuthed={checkIn.isAuthed}
              variant="bare"
              shortLabel="Lịch trình"
              className={cn(ACTION, "px-2.5 sm:px-3.5")}
            />
            <CheckInButton
              targetKind="spot"
              targetId={id}
              targetName={name}
              targetImage={checkInImage}
              redirectTo={checkInRedirect}
              initialChecked={checkIn.checked}
              isAuthed={checkIn.isAuthed}
              labelFrom="sm"
              className={cn(
                ACTION,
                "w-10 justify-center text-foreground hover:text-foreground sm:w-auto sm:px-3.5",
                "aria-pressed:border-primary/40 aria-pressed:bg-primary/5 aria-pressed:text-primary-ink aria-pressed:hover:bg-primary/10 aria-pressed:hover:text-primary-ink",
              )}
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
            {tagline && (
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted-foreground">
                {tagline}
              </p>
            )}

            {(visitors.total > 0 || reviewSummary.total > 0) && (
              <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm">
                {visitors.total > 0 && (
                  <CheckInFaces
                    image={heroImages[0]?.url ?? null}
                    people={visitors.people}
                    total={visitors.total}
                    placeName={name}
                    reviewsHref={reviewSummary.total > 0 ? reviewsHref : undefined}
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
                {reviewSummary.total > 0 && (
                  <a
                    href={reviewsHref}
                    aria-label={`Điểm ${reviewSummary.stars.toFixed(1).replace(".", ",")} trên 5 từ ${reviewSummary.total} đánh giá`}
                    className="group inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <SolidStar className="size-4 shrink-0 -translate-y-[1.5px] text-warm" />
                    <b className="font-semibold tabular-nums transition-colors group-hover:text-primary-ink">
                      {reviewSummary.stars.toFixed(1).replace(".", ",")}
                    </b>
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="relative z-[45]">
            <SpotHeroGallery images={heroImages} name={name} />
            {videos.length > 0 && (
              <PlaceVideos
                videos={videos}
                placeName={name}
                className="absolute bottom-3 right-3 z-40 w-[88px] sm:bottom-4 sm:right-4 lg:-bottom-5 lg:-right-5 lg:w-[112px]"
              />
            )}
          </div>
        </div>
      </div>
    </HeroFrame>
  );
}

function SpotBreadcrumb({
  place,
  current,
}: {
  place: SpotHeroProps["place"];
  current: string;
}) {
  return (
    <BreadcrumbTrail
      current={current}
      trail={[
        { href: "/diem-den", label: "Điểm đến" },
        ...(place.parent
          ? [{ href: `/diem-den/${place.parent.slug}`, label: place.parent.name }]
          : []),
        { href: `/diem-den/${place.slug}`, label: place.name },
        { href: `/diem-den/${place.slug}/dia-diem`, label: "Địa điểm" },
      ]}
    />
  );
}
