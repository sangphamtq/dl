import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  getPlaceHero,
  getPlaceCounts,
  buildPlaceTabs,
  buildPlaceStats,
  getVisitors,
  getReviewSummary,
} from "@/lib/place-meta";
import { isStaffViewer } from "@/lib/preview";
import { getSettings } from "@/lib/settings";
import { getWeather, placeCoords } from "@/lib/weather";
import { PlaceTabs } from "@/components/site/place-tabs";
import { PlaceHero } from "@/components/site/place-hero";
import { PlaceHeroCenter } from "@/components/site/place-hero-center";
import { PlaceHeroCover } from "@/components/site/place-hero-cover";
import { PlaceHeroShell } from "@/components/site/place-hero-shell";

// The hero lives HERE (not in the overview page) so it stays mounted across tab switches;
// PlaceHeroShell shrinks it on sub-tabs.
export default async function PlaceTabsLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ placeSlug: string }>;
}) {
  const { placeSlug } = await params;
  const [heroData, staff, settings, session] = await Promise.all([
    getPlaceHero(placeSlug),
    isStaffViewer(),
    getSettings(),
    auth(),
  ]);
  if (!heroData || (heroData.place.status !== "published" && !staff)) notFound();
  const { place, heroImages } = heroData;
  const userId = session?.user?.id;
  const coords = placeCoords(place);
  const isDestination = place.kind === "destination";

  const [counts, checkInRow, visitors, weather, reviewSummary] = await Promise.all([
    getPlaceCounts(place.id),
    userId
      ? prisma.checkIn.findUnique({
          where: { userId_placeId: { userId, placeId: place.id } },
          select: { id: true },
        })
      : Promise.resolve(null),
    getVisitors("place", place.id),
    coords ? getWeather(coords[0], coords[1]) : Promise.resolve(null),
    isDestination ? getReviewSummary("place", place.id) : Promise.resolve(null),
  ]);

  const heroProps = {
    place,
    heroImages,
    stats: buildPlaceStats(place.viewCount),
    back: { href: "/diem-den", label: "Điểm đến" },
    checkIn: { checked: !!checkInRow, isAuthed: !!userId },
    visitors,
    reviews:
      reviewSummary && reviewSummary.total > 0
        ? { stars: reviewSummary.stars, total: reviewSummary.total }
        : undefined,
    weather,
  };

  return (
    <div className="flex flex-1 flex-col">
      <main className="flex-1">
        <PlaceHeroShell overviewHref={`/diem-den/${place.slug}`}>
          {settings.heroLayout === "classic" ? (
            <PlaceHero {...heroProps} />
          ) : settings.heroLayout === "cover" ? (
            <PlaceHeroCover {...heroProps} />
          ) : (
            <PlaceHeroCenter {...heroProps} />
          )}
        </PlaceHeroShell>
        <PlaceTabs items={buildPlaceTabs(place.slug, counts)} />
        {children}
      </main>
    </div>
  );
}
