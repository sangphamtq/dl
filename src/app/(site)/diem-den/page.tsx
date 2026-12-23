import { prisma } from "@/lib/prisma";
import { Ic } from "@/components/icon";
import {
  DestinationFilter,
  type DestItem,
  type ProvinceItem,
} from "@/components/site/destination-filter";
import { ListingHero } from "@/components/site/listing-hero";
import { REGION_LABELS, regionOf } from "@/lib/regions";

export const revalidate = 86400;

export const metadata = {
  title: "Điểm đến",
  description: "Khám phá các điểm đến nổi bật và tỉnh thành khắp Việt Nam.",
};

const pub = { status: "published" as const };

const cover = {
  where: { isCover: true },
  take: 1,
  select: { url: true, isCover: true },
} as const;

export default async function DiemDenPage() {
  const [destinations, provinces, provinceCards, spotCount] =
    await Promise.all([
    prisma.place.findMany({
      where: { kind: "destination", ...pub },
      orderBy: [{ isFeatured: "desc" }, { popularity: "desc" }, { name: "asc" }],
      select: {
        slug: true,
        name: true,
        tagline: true,
        isFeatured: true,
        viewCount: true,
        images: cover,
        parent: { select: { name: true, slug: true } },
        _count: {
          select: {
            spots: { where: pub },
            eateries: { where: pub },
            accommodations: { where: pub },
            activities: { where: pub },
          },
        },
      },
    }),
    prisma.place.findMany({
      where: { kind: "province", ...pub },
      orderBy: [{ name: "asc" }],
      select: {
        slug: true,
        name: true,
        isFeatured: true,
        treatAsDestination: true,
        _count: {
          select: {
            children: { where: pub },
            spots: { where: pub },
            activities: { where: pub },
            eateries: { where: pub },
            accommodations: { where: pub },
          },
        },
      },
    }),
    prisma.place.findMany({
      where: { kind: "province", treatAsDestination: true, ...pub },
      select: {
        slug: true,
        tagline: true,
        viewCount: true,
        images: cover,
        children: {
          where: pub,
          orderBy: [
            { isFeatured: "desc" },
            { popularity: "desc" },
            { name: "asc" },
          ],
          select: { name: true },
          take: 5,
        },
        spots: {
          where: pub,
          orderBy: [
            { isFeatured: "desc" },
            { popularity: "desc" },
            { name: "asc" },
          ],
          select: { name: true },
          take: 5,
        },
      },
    }),
    prisma.spot.count({ where: pub }),
  ]);

  const isEmpty = provinces.length === 0 && destinations.length === 0;

  const destItems: DestItem[] = destinations.map((d) => ({
    slug: d.slug,
    name: d.name,
    tagline: d.tagline,
    isFeatured: d.isFeatured,
    viewCount: d.viewCount,
    images: d.images,
    parentName: d.parent?.name ?? null,
    region: regionOf(d.parent?.slug),
    counts: {
      spot: d._count.spots,
      eatery: d._count.eateries,
      stay: d._count.accommodations,
      activity: d._count.activities,
    },
  }));
  const cardBySlug = new Map(provinceCards.map((p) => [p.slug, p] as const));

  const provinceItems: ProvinceItem[] = provinces.map((p) => {
    const c = p._count;
    const card = cardBySlug.get(p.slug);
    return {
      slug: p.slug,
      name: p.name,
      region: regionOf(p.slug),
      isFeatured: p.isFeatured,
      treatAsDestination: p.treatAsDestination,
      childCount: c.children,
      childNames: card
        ? [...card.children.map((k) => k.name), ...card.spots.map((k) => k.name)]
        : [],
      childTotal: c.children + c.spots,
      tagline: card?.tagline ?? null,
      viewCount: card?.viewCount ?? 0,
      images: card?.images ?? [],
      counts: {
        spot: c.spots,
        eatery: c.eateries,
        stay: c.accommodations,
        activity: c.activities,
      },
      hasContent:
        c.children +
          c.spots +
          c.activities +
          c.eateries +
          c.accommodations >
        0,
    };
  });
  const allRegions = REGION_LABELS.filter(
    (label) =>
      destItems.some((d) => d.region === label) ||
      provinceItems.some((p) => p.region === label),
  );

  return (
    <div className="flex flex-1 flex-col">

      <main className="flex-1 overflow-x-clip">
        {isEmpty ? (
          <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6">
            <Ic
              icon="map-pin"
              className="mx-auto size-12 text-muted-foreground"
              aria-hidden
            />
            <p className="mt-4 text-muted-foreground">
              Chưa có điểm đến nào được xuất bản.
            </p>
          </div>
        ) : (
          <>
            <ListingHero
              title="Việt Nam"
              subtitle="Mỗi vùng đất, một hành trình để nhớ."
              crumb="Điểm đến"
              image="/ta_xua_2.jpg"
              imagePosition="object-[50%_70%]"
              actions={[
                { href: "/dia-diem", label: `Xem ${spotCount} địa điểm` },
                { href: "/ban-do", label: "Mở bản đồ" },
              ]}
            />

            <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pb-24">
              <DestinationFilter
                items={destItems}
                provinces={provinceItems}
                regions={allRegions}
              />
            </div>
          </>
        )}
      </main>

    </div>
  );
}

