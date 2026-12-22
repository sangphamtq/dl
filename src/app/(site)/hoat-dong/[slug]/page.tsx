import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { coverUrl } from "@/lib/place-image";
import { proseClass } from "@/lib/prose";
import { cleanHtml } from "@/lib/sanitize";
import {
  parseExtraFees,
  parseTicketTiers,
  ticketPriceLabel,
} from "@/lib/tickets";
import { SPOT_CATEGORY_LABELS, label } from "@/lib/listing-labels";
import { buildActivityNavItems } from "@/lib/spot-nav";
import { ExtraFeesCard } from "@/components/site/extra-fees-card";
import { VisitCard, type VisitRow } from "@/components/site/visit-card";
import { ActivityHero } from "@/components/site/activity-hero";
import { ActivitySpots, type ActivitySpotItem } from "@/components/site/activity-spots";
import { SpotSectionNav } from "@/components/site/spot-section-nav";
import { RelatedPosts } from "@/components/site/related-posts";
import { ListingViewTracker } from "@/components/site/listing-view-tracker";
import { type HeroImage } from "@/components/site/place-hero-stack";
import { PeerBar } from "@/components/site/peer-bar";
import { getListingPeers } from "@/lib/peers";
import { isStaffViewer } from "@/lib/preview";
import { auth } from "@/auth";
import { cn } from "@/lib/utils";
import { notFoundMetadata } from "@/lib/metadata";

const pub = { status: "published" as const };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = await prisma.activity.findUnique({
    where: { slug },
    select: { name: true, description: true, status: true },
  });
  if (!a || a.status !== "published") return notFoundMetadata;
  return { title: a.name, description: a.description ?? undefined };
}

export default async function ActivityPublicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const activity = await prisma.activity.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      content: true,
      status: true,
      durationText: true,
      seasonText: true,
      operatorName: true,
      bookingUrl: true,
      website: true,
      phone: true,
      ticketFree: true,
      ticketTiers: true,
      extraFees: true,
      placeId: true,
      place: {
        select: { slug: true, name: true, parent: { select: { slug: true, name: true } } },
      },
      spotLinks: {
        where: { spot: pub },
        orderBy: { order: "asc" },
        select: {
          blurb: true,
          imageUrl: true,
          imageAlt: true,
          spot: {
            select: {
              slug: true,
              name: true,
              tagline: true,
              category: true,
              // Cover only ⇒ always an uploaded photo, never the stock fallback.
              images: { where: { isCover: true }, take: 1, select: { url: true, alt: true } },
            },
          },
        },
      },
      images: {
        orderBy: [{ isCover: "desc" }, { order: "asc" }],
        select: { url: true, alt: true, caption: true, credit: true },
      },
    },
  });

  const [staff, session] = await Promise.all([isStaffViewer(), auth()]);
  const isAuthed = Boolean(session?.user?.id);
  if (!activity || (activity.status !== "published" && !staff)) notFound();

  const peers = await getListingPeers("activity", activity.placeId);

  const tiers = parseTicketTiers(activity.ticketTiers);
  const extraFees = parseExtraFees(activity.extraFees);
  const price = ticketPriceLabel(activity.ticketFree, activity.ticketTiers);
  const contentHtml = activity.content ? cleanHtml(activity.content) : "";

  const heroImages: HeroImage[] = activity.images.map((i) => ({
    url: i.url,
    alt: i.alt,
    caption: i.caption,
    credit: i.credit,
  }));
  if (heroImages.length === 0) {
    heroImages.push({ url: coverUrl([], activity.slug, 1200, 800), alt: activity.name });
  }

  const spotItems: ActivitySpotItem[] = activity.spotLinks.map(({ spot: s, ...link }) => ({
    slug: s.slug,
    name: s.name,
    category: label(SPOT_CATEGORY_LABELS, s.category),
    body: link.blurb || s.tagline,
    image: link.imageUrl || s.images[0]?.url || null,
    imageAlt: link.imageAlt || s.images[0]?.alt || null,
  }));

  const visitRows: VisitRow[] = activity.operatorName
    ? [{ glyph: "people", label: "Đơn vị tổ chức", value: activity.operatorName }]
    : [];

  const navItems = buildActivityNavItems(activity.place.slug, {
    hasIntro: !!contentHtml,
    hasSpots: spotItems.length > 0,
  });
  // A section nav with a single entry is just a second title bar.
  const showNav = navItems.filter((it) => !it.icon).length >= 2;

  return (
    <div className="flex flex-1 flex-col">
      <ListingViewTracker
        type="activity"
        id={activity.id}
        name={activity.name}
        placeId={activity.placeId}
      />

      <main className="flex-1">
        <ActivityHero
          id={activity.id}
          slug={activity.slug}
          name={activity.name}
          summary={activity.description}
          trail={[
            { href: "/diem-den", label: "Điểm đến" },
            ...(activity.place.parent
              ? [{ href: `/diem-den/${activity.place.parent.slug}`, label: activity.place.parent.name }]
              : []),
            { href: `/diem-den/${activity.place.slug}`, label: activity.place.name },
            { href: `/diem-den/${activity.place.slug}/hoat-dong`, label: "Trải nghiệm" },
          ]}
          heroImages={heroImages}
          duration={activity.durationText}
          season={activity.seasonText}
          price={price}
          isAuthed={isAuthed}
        />

        {showNav && <SpotSectionNav items={navItems} />}

        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_288px] lg:gap-12">
            <div className="min-w-0 space-y-14">
              {contentHtml && (
                <section id="gioi-thieu" className="max-w-3xl scroll-mt-32">
                  <h2 className="mb-4 text-xl font-bold tracking-tight sm:text-2xl">
                    Giới thiệu
                  </h2>
                  <div
                    className={proseClass}
                    dangerouslySetInnerHTML={{ __html: contentHtml }}
                  />
                </section>
              )}

              {spotItems.length > 0 && (
                <section id="o-dau" className="max-w-3xl scroll-mt-32">
                  <h2 className="mb-5 text-xl font-bold tracking-tight sm:text-2xl">
                    Diễn ra ở đâu
                  </h2>
                  <ActivitySpots items={spotItems} />
                </section>
              )}
            </div>

            <aside
              className={cn(
                "space-y-6 lg:sticky lg:self-start",
                showNav ? "lg:top-30" : "lg:top-26",
              )}
            >
              <VisitCard
                rows={visitRows}
                ticketFree={activity.ticketFree}
                tiers={tiers}
                bookingUrl={activity.bookingUrl}
                phone={activity.phone}
                website={activity.website}
              />
              <ExtraFeesCard fees={extraFees} />
            </aside>
          </div>
        </div>

        <RelatedPosts type="activity" id={activity.id} />
      </main>

      <PeerBar
        groups={[{ items: peers }]}
        currentSlug={activity.slug}
        prefix="hoat-dong"
        title="Trải nghiệm khác"
      />
    </div>
  );
}
