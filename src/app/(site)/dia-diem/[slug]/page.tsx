import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ChevronRight,
} from "@/components/icons";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { Glyph } from "@/components/site/glyphs";
import { coverUrl } from "@/lib/place-image";
import { getVisitors, resolveVideos } from "@/lib/place-meta";
import { summarizeReviews } from "@/lib/review-meta";
import { googleEmbedSrc, parseZoom, parseLatLng } from "@/lib/map-url";
import { getDrivingDistances, type Ride } from "@/lib/routing";
import {
  withDistance,
  rankNearby,
  rideLabel,
  uniqueCoords,
} from "@/lib/nearby";
import {
  parseExtraFees,
  parseTicketTiers,
  tierPriceLabel,
  ticketPriceLabel,
  type TicketTier,
} from "@/lib/tickets";
import {
  SPOT_CATEGORY_LABELS,
  EATERY_CATEGORY_LABELS,
  label,
} from "@/lib/listing-labels";
import { type HeroImage } from "@/components/site/place-hero-stack";
import { proseClass } from "@/lib/prose";
import { cleanHtml, cleanTextHtml } from "@/lib/sanitize";
import { splitLines } from "@/lib/lines";
import { SpotHighlights, type HighlightItem } from "@/components/site/spot-highlights";
import { SpotActivities, type SpotActivityItem } from "@/components/site/spot-activities";
import { RelatedPosts } from "@/components/site/related-posts";
import { ListingViewTracker } from "@/components/site/listing-view-tracker";
import { isStaffViewer } from "@/lib/preview";
import { ListingCard } from "@/components/site/listing-card";
import { Rail } from "@/components/site/rail";
import { SpotSectionNav } from "@/components/site/spot-section-nav";
import { SpotHero } from "@/components/site/spot-hero";
import { buildSpotNavItems } from "@/lib/spot-nav";
import { PeerBar } from "@/components/site/peer-bar";
import { ExtraFeesCard } from "@/components/site/extra-fees-card";
import { getListingPeers } from "@/lib/peers";
import {
  ReviewsSection,
  type ReviewListItem,
} from "@/components/site/place-reviews";
import { notFoundMetadata } from "@/lib/metadata";

const pub = { status: "published" as const };

const listingImages = {
  where: { isCover: true },
  take: 1,
  select: { url: true, isCover: true },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spot = await prisma.spot.findUnique({
    where: { slug },
    select: { name: true, description: true, status: true },
  });
  if (!spot || spot.status !== "published") return notFoundMetadata;
  return { title: spot.name, description: spot.description ?? undefined };
}

export default async function SpotPublicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const spot = await prisma.spot.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      tagline: true,
      description: true,
      category: true,
      status: true,
      address: true,
      lat: true,
      lng: true,
      openingHours: true,
      phone: true,
      website: true,
      bookingUrl: true,
      mapUrl: true,
      priceRange: true,
      bestTime: true,
      bestTimeNote: true,
      ticketFree: true,
      ticketTiers: true,
      ticketInfo: true,
      extraFees: true,
      notice: true,
      gettingThere: true,
      tips: true,
      highlights: {
        orderBy: { order: "asc" },
        select: { id: true, title: true, body: true, imageId: true },
      },
      provinceName: true,
      wardName: true,
      placeId: true,
      place: {
        select: {
          slug: true,
          name: true,
          parent: { select: { slug: true, name: true } },
          spots: {
            where: { ...pub, slug: { not: slug } },
            orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { name: "asc" }],
            take: 12,
            select: {
              slug: true,
              name: true,
              description: true,
              category: true,
              lat: true,
              lng: true,
              images: listingImages,
            },
          },
          eateries: {
            where: pub,
            orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { name: "asc" }],
            take: 12,
            select: {
              slug: true,
              name: true,
              description: true,
              category: true,
              lat: true,
              lng: true,
              images: listingImages,
            },
          },
        },
      },
      activityLinks: {
        where: { activity: pub },
        orderBy: { order: "asc" },
        select: {
          blurb: true,
          imageUrl: true,
          imageAlt: true,
          activity: {
            select: {
              slug: true,
              name: true,
              description: true,
              category: true,
              kind: true,
              durationText: true,
              seasonText: true,
              ticketFree: true,
              ticketTiers: true,
              images: { where: { isCover: true }, take: 1, select: { url: true, isCover: true } },
            },
          },
        },
      },
      images: {
        orderBy: [{ isCover: "desc" }, { order: "asc" }],
        select: { id: true, url: true, alt: true, caption: true, credit: true, isCover: true },
      },
      videos: {
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        select: { videoId: true, caption: true },
      },
    },
  });

  const staff = await isStaffViewer();
  if (!spot || (spot.status !== "published" && !staff)) notFound();

  const session = await auth();
  const userId = session?.user?.id;
  const [checkInRow, visitors, reviewRows, myReviewRow] = await Promise.all([
    userId
      ? prisma.checkIn.findUnique({
          where: { userId_spotId: { userId, spotId: spot.id } },
          select: { id: true },
        })
      : Promise.resolve(null),
    getVisitors("spot", spot.id),
    prisma.review.findMany({
      where: {
        spotId: spot.id,
        isHidden: false,
        author: { checkIns: { some: { spotId: spot.id } } },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        stance: true,
        highlights: true,
        caveats: true,
        content: true,
        createdAt: true,
        author: { select: { id: true, name: true, image: true } },
      },
    }),
    userId
      ? prisma.review.findUnique({
          where: { spotId_authorId: { spotId: spot.id, authorId: userId } },
          select: {
            stance: true,
            highlights: true,
            caveats: true,
            content: true,
          },
        })
      : Promise.resolve(null),
  ]);
  const checkIn = { checked: !!checkInRow, isAuthed: !!userId };
  const reviewSummary = summarizeReviews(reviewRows);
  const reviewItems: ReviewListItem[] = reviewRows.map((r) => ({
    id: r.id,
    author: r.author,
    stance: r.stance,
    highlights: r.highlights,
    caveats: r.caveats,
    content: r.content,
    createdAt: r.createdAt.toISOString(),
    isMine: r.author.id === userId,
  }));

  const spotPeers = await getListingPeers("spot", spot.placeId);

  const introPost = await prisma.post.findFirst({
    where: { status: "published", refs: { some: { spotId: spot.id } } },
    orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
    select: {
      slug: true,
      title: true,
      images: { where: { isCover: true }, take: 1, select: { url: true, isCover: true } },
    },
  });

  const heroImages: HeroImage[] = spot.images.map((i) => ({
    url: i.url,
    alt: i.alt,
    caption: i.caption,
    credit: i.credit,
  }));
  if (heroImages.length === 0) {
    heroImages.push({ url: coverUrl([], spot.slug, 1200, 800), alt: spot.name });
  }
  const highlightItems: HighlightItem[] = spot.highlights.map((h) => {
    const at = h.imageId ? spot.images.findIndex((i) => i.id === h.imageId) : -1;
    const html = h.body ? cleanTextHtml(h.body) : "";
    return {
      id: h.id,
      title: h.title,
      html: html || null,
      imageIndex: at >= 0 ? at : null,
    };
  });
  const notices = splitLines(spot.notice);
  const gettingThereHtml = spot.gettingThere ? cleanHtml(spot.gettingThere) : "";
  const activityItems: SpotActivityItem[] = spot.activityLinks.map((link) => {
    const a = link.activity;
    return {
      slug: a.slug,
      name: a.name,
      body: link.blurb || a.description,
      image: link.imageUrl || a.images[0]?.url || null,
      imageAlt: link.imageAlt,
      duration: a.durationText,
      season: a.seasonText,
      price: ticketPriceLabel(a.ticketFree, a.ticketTiers),
    };
  });
  const videos = await resolveVideos(spot.videos);
  const tiers = parseTicketTiers(spot.ticketTiers);
  const extraFees = parseExtraFees(spot.extraFees);


  const hasMap = spot.lat != null && spot.lng != null;

  const adminAddress = [spot.wardName, spot.provinceName]
    .filter(Boolean)
    .join(", ");
  const mapPoint =
    (spot.mapUrl ? parseLatLng(spot.mapUrl) : null) ??
    (hasMap ? { lat: spot.lat!, lng: spot.lng! } : null);
  const mapEmbedSrc = mapPoint
    ? googleEmbedSrc(
        mapPoint.lat,
        mapPoint.lng,
        (spot.mapUrl && parseZoom(spot.mapUrl)) || 12,
      )
    : null;

  const origin = { lat: spot.lat, lng: spot.lng };
  const preSpots = withDistance(spot.place.spots, origin, 8);
  const preEateries = withDistance(spot.place.eateries, origin, 8);

  let driving: Record<string, Ride> = {};
  if (origin.lat != null && origin.lng != null) {
    const pts = uniqueCoords([...preSpots, ...preEateries]);
    if (pts.length > 0) {
      driving = await getDrivingDistances(
        { lat: origin.lat, lng: origin.lng },
        pts,
      );
    }
  }

  const nearbySpots = rankNearby(preSpots, driving, 6);
  const nearbyEateries = rankNearby(preEateries, driving, 6);
  const hasNearby = nearbySpots.length > 0 || nearbyEateries.length > 0;

  const navItems = buildSpotNavItems(spot.slug, spot.place.slug, {
    hasIntro: !!(spot.description || introPost),
    hasHighlights: spot.highlights.length > 0,
    hasActivities: spot.activityLinks.length > 0,
    hasExperience: spot.tips.length > 0 || notices.length > 0,
    hasBestTime: !!spot.bestTimeNote,
    hasGettingThere: !!spot.gettingThere,
    hasNearby,
  });

  return (
    <div className="flex flex-1 flex-col">
      <ListingViewTracker
        type="spot"
        id={spot.id}
        name={spot.name}
        placeId={spot.placeId}
        provinceName={spot.provinceName}
      />

      <main className="flex-1">
        <SpotHero
          id={spot.id}
          name={spot.name}
          tagline={spot.tagline}
          place={spot.place}
          checkInImage={coverUrl(spot.images, spot.slug, 96, 96)}
          heroImages={heroImages}
          videos={videos}
          checkIn={checkIn}
          visitors={visitors}
          reviewSummary={reviewSummary}
          reviewsHref="#danh-gia"
          checkInRedirect={`/dia-diem/${spot.slug}`}
        />

        <SpotSectionNav items={navItems} />

        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_288px] lg:gap-12">
            <div className="min-w-0 space-y-14">
              {(spot.description || introPost) && (
                <section id="gioi-thieu" className="max-w-3xl scroll-mt-32">
                  {spot.description && (
                    <p className="whitespace-pre-line text-lg leading-8 text-foreground/90">
                      {spot.description}
                    </p>
                  )}
                  {introPost && (
                    <Link
                      href={`/blog/${introPost.slug}`}
                      className="group mt-6 inline-flex max-w-full items-center gap-3 rounded-xl border border-border/60 bg-card p-2 pr-4 text-sm transition-colors hover:border-primary/40 hover:bg-muted/40"
                    >
                      <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <Image
                          src={coverUrl(introPost.images, introPost.slug, 96, 96)}
                          alt=""
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs text-muted-foreground">
                          Bài giới thiệu
                        </span>
                        <span className="block truncate font-medium">
                          {introPost.title}
                        </span>
                      </span>
                      <ChevronRight
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                        aria-hidden
                      />
                    </Link>
                  )}
                </section>
              )}

              {spot.highlights.length > 0 && (
                <section id="diem-nhan" className="max-w-3xl scroll-mt-32">
                  <h2 className="mb-6 text-xl font-bold tracking-tight sm:text-2xl">
                    Điểm nhấn
                  </h2>
                  <SpotHighlights
                    items={highlightItems}
                    images={heroImages}
                    proseClass={proseClass}
                  />
                </section>
              )}

              {activityItems.length > 0 && (
                <section id="hoat-dong" className="max-w-3xl scroll-mt-32">
                  <h2 className="mb-5 text-xl font-bold tracking-tight sm:text-2xl">
                    Làm gì ở đây
                  </h2>
                  <SpotActivities items={activityItems} />
                </section>
              )}

              {(spot.tips.length > 0 || notices.length > 0) && (
                <section id="kinh-nghiem" className="max-w-3xl scroll-mt-32">
                  <h2 className="mb-5 text-xl font-bold tracking-tight sm:text-2xl">
                    Kinh nghiệm &amp; lưu ý
                  </h2>
                  <ul className="space-y-3.5">
                    {spot.tips.map((t, i) => (
                      <AdviceItem key={`t${i}`} tone="tip" text={t} />
                    ))}
                    {notices.map((t, i) => (
                      <AdviceItem key={`n${i}`} tone="warn" text={t} />
                    ))}
                  </ul>
                </section>
              )}

              {spot.bestTimeNote && (
                <section id="khi-nao" className="max-w-3xl scroll-mt-32">
                  <h2 className="mb-5 text-xl font-bold tracking-tight sm:text-2xl">
                    Khi nào đẹp nhất?
                  </h2>
                  <div className="border-l-2 border-primary/40 pl-5">
                    {spot.bestTime && (
                      <p className="mb-3 inline-flex items-center gap-2 font-semibold text-primary-ink">
                        <Glyph name="sunrise" className="size-[1.125rem] shrink-0 -translate-y-px" />
                        {spot.bestTime}
                      </p>
                    )}
                    <div className="space-y-3">
                      {paragraphs(spot.bestTimeNote).map((p, i) => (
                        <p
                          key={i}
                          className="whitespace-pre-line leading-relaxed text-foreground/85"
                        >
                          {p}
                        </p>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {gettingThereHtml && (
                <section id="cach-den" className="max-w-3xl scroll-mt-32">
                  <h2 className="mb-4 text-xl font-bold tracking-tight sm:text-2xl">
                    Cách đến
                  </h2>
                  <div
                    className={proseClass}
                    dangerouslySetInnerHTML={{ __html: gettingThereHtml }}
                  />
                </section>
              )}

            </div>

            <aside className="space-y-6 lg:sticky lg:top-32 lg:self-start">
              <VisitCardD
                openingHours={spot.openingHours}
                ticketFree={spot.ticketFree}
                tiers={tiers}
                ticketInfo={spot.ticketInfo}
                bookingUrl={spot.bookingUrl}
                phone={spot.phone}
                website={spot.website}
              />

              <ExtraFeesCard fees={extraFees} />

              {(mapEmbedSrc || spot.address || adminAddress) && (
                <div className="overflow-hidden rounded-2xl border border-border/60 bg-card">
                  {mapEmbedSrc && (
                    <iframe
                      title={`Bản đồ ${spot.name}`}
                      className="aspect-[16/10] w-full"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      src={mapEmbedSrc}
                    />
                  )}
                  {(spot.address || adminAddress) && (
                    <div className="flex gap-2.5 p-4">
                      <Glyph name="pin" className="mt-0.5 size-4 shrink-0 text-primary" />
                      <div className="min-w-0 text-sm">
                        <p className="font-medium leading-snug">
                          {spot.address || adminAddress}
                        </p>
                        {spot.address && adminAddress && (
                          <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                            {adminAddress}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

            </aside>
          </div>

          {hasNearby && (
            <div
              id="quanh-day"
              className="mt-16 scroll-mt-32 space-y-14 border-t border-border/60 pt-14"
            >
              {nearbySpots.length > 0 && (
                <section>
                  <SectionHead
                    eyebrow="Lân cận"
                    title="Địa điểm gần đây"
                    href={`/diem-den/${spot.place.slug}/dia-diem`}
                  />
                  <Rail itemClassName="basis-1/2 sm:basis-1/3 lg:basis-1/4">
                    {nearbySpots.map((s) => (
                      <ListingCard
                        key={s.slug}
                        href={`/dia-diem/${s.slug}`}
                        name={s.name}
                        slug={s.slug}
                        images={s.images}
                        subtitle={s.description}
                        tag={s.category ? label(SPOT_CATEGORY_LABELS, s.category) : null}
                        meta={[rideLabel(s)].filter(
                          (x): x is string => Boolean(x),
                        )}
                      />
                    ))}
                  </Rail>
                </section>
              )}

              {nearbyEateries.length > 0 && (
                <section>
                  <SectionHead
                    eyebrow="Ăn uống"
                    title="Quán ăn gần đây"
                    href={`/diem-den/${spot.place.slug}/am-thuc`}
                  />
                  <Rail itemClassName="basis-1/2 sm:basis-1/3 lg:basis-1/4">
                    {nearbyEateries.map((e) => (
                      <ListingCard
                        key={e.slug}
                        href={`/diem-den/${spot.place.slug}/am-thuc#eatery-${e.slug}`}
                        name={e.name}
                        slug={e.slug}
                        images={e.images}
                        subtitle={e.description}
                        tag={e.category ? label(EATERY_CATEGORY_LABELS, e.category) : null}
                        meta={[rideLabel(e)].filter(
                          (x): x is string => Boolean(x),
                        )}
                      />
                    ))}
                  </Rail>
                </section>
              )}

            </div>
          )}
        </div>

        <div className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 sm:pb-20">
          <ReviewsSection
            target={{
              kind: "spot",
              id: spot.id,
              slug: spot.slug,
              name: spot.name,
              image: coverUrl(spot.images, spot.slug, 96, 96),
            }}
            summary={reviewSummary}
            reviews={reviewItems}
            myReview={myReviewRow}
            isAuthed={checkIn.isAuthed}
          />
        </div>

        <RelatedPosts type="spot" id={spot.id} />
      </main>

      <PeerBar
        groups={[{ items: spotPeers }]}
        currentSlug={spot.slug}
        prefix="dia-diem"
        title="Địa điểm khác"
      />
    </div>
  );
}

function SectionHead({
  eyebrow,
  title,
  href,
}: {
  eyebrow: string;
  title: string;
  href?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
          <span className="h-px w-6 bg-primary/40" aria-hidden />
          {eyebrow}
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </h2>
      </div>
      {href && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-3.5 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/15"
        >
          Xem tất cả
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}

type VisitProps = {
  openingHours: string | null;
  ticketFree: boolean;
  tiers: TicketTier[];
  ticketInfo: string | null;
  bookingUrl: string | null;
  phone: string | null;
  website: string | null;
};

function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function AdviceItem({ tone, text }: { tone: "tip" | "warn"; text: string }) {
  return (
    <li className="flex gap-3">
      <Glyph
        name={tone === "tip" ? "check" : "warn"}
        className={cn(
          "mt-[3px] size-[1.125rem] shrink-0",
          tone === "tip" ? "text-primary" : "text-warm",
        )}
      />
      <span className="leading-relaxed text-foreground/85">
        {tone === "warn" && <span className="sr-only">Lưu ý: </span>}
        {text}
      </span>
    </li>
  );
}

function ContactRows({
  phone,
  website,
}: {
  phone: string | null;
  website: string | null;
}) {
  if (!phone && !website) return null;
  const webLabel = website
    ?.replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/$/, "");
  return (
    <div className="border-t border-border/60 p-2 text-sm">
      {phone && (
        <a
          href={`tel:${phone.replace(/\s+/g, "")}`}
          className="flex items-center gap-2.5 rounded-lg px-2 py-2.5 font-medium transition-colors hover:bg-muted/60 hover:text-primary"
        >
          <Glyph name="phone" className="size-4 shrink-0 text-muted-foreground" />
          {phone}
        </a>
      )}
      {website && (
        <a
          href={website}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 rounded-lg px-2 py-2.5 font-medium transition-colors hover:bg-muted/60 hover:text-primary"
        >
          <Glyph name="globe" className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate">{webLabel}</span>
        </a>
      )}
    </div>
  );
}

function BookButton({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex w-full items-center justify-center rounded-lg bg-warm px-4 py-2.5 text-sm font-semibold text-warm-foreground transition-colors hover:bg-warm/90"
    >
      Đặt chỗ
    </a>
  );
}

function TierList({
  tiers,
  accent = true,
}: {
  tiers: TicketTier[];
  accent?: boolean;
}) {
  return (
    <dl className="space-y-1.5 text-sm">
      {tiers.map((t, i) => (
        <div key={i} className="flex items-center justify-between gap-3">
          <dt className="flex min-w-0 items-center gap-2 text-muted-foreground">
            {i === 0 ? (
              <Glyph name="ticket" className="size-4 shrink-0 -translate-y-px" />
            ) : (
              <span aria-hidden className="size-4 shrink-0" />
            )}
            <span>
              {t.label}
              {t.note && <span className="ml-1 text-xs">({t.note})</span>}
            </span>
          </dt>
          <dd
            className={cn(
              "font-semibold tabular-nums",
              accent && "text-primary",
            )}
          >
            {tierPriceLabel(t)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function VisitCardD({
  openingHours,
  ticketFree,
  tiers,
  ticketInfo,
  bookingUrl,
  phone,
  website,
}: VisitProps) {
  const hasTicket = ticketFree || tiers.length > 0 || !!ticketInfo;
  const hasStub = hasTicket || !!bookingUrl;
  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card">
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
            <Glyph name="clock" className="size-4 shrink-0 -translate-y-px" />
            Mở cửa
          </span>
          <span
            className={cn(
              "text-right text-sm font-semibold",
              !openingHours && "font-medium text-muted-foreground",
            )}
          >
            {openingHours || "Cả ngày"}
          </span>
        </div>
      </div>
      {hasStub && (
        <>
          <div className="relative h-4">
            <span
              aria-hidden
              className="absolute -left-2 top-1/2 size-4 -translate-y-1/2 rounded-full bg-background"
            />
            <span
              aria-hidden
              className="absolute -right-2 top-1/2 size-4 -translate-y-1/2 rounded-full bg-background"
            />
            <div className="absolute inset-x-4 top-1/2 border-t border-dashed border-border" />
          </div>
          <div className="p-5 pt-1">
            {ticketFree ? (
              <p className="flex items-center gap-2 text-lg font-bold tracking-tight text-primary">
                <Glyph name="ticket" className="size-4 shrink-0 text-muted-foreground" />
                Miễn phí
              </p>
            ) : tiers.length > 0 ? (
              <TierList tiers={tiers} />
            ) : null}
            {ticketInfo && (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {ticketInfo}
              </p>
            )}
            {bookingUrl && (
              <div className="mt-4">
                <BookButton href={bookingUrl} />
              </div>
            )}
          </div>
        </>
      )}
      <ContactRows phone={phone} website={website} />
    </div>
  );
}

