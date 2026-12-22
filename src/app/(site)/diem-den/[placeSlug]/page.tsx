import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { coverUrl } from "@/lib/place-image";
import { cn } from "@/lib/utils";
import { ACTIVITY_CATEGORY_LABELS, label } from "@/lib/listing-labels";
import { RelatedPosts } from "@/components/site/related-posts";
import { isStaffViewer } from "@/lib/preview";
import { PlaceCard } from "@/components/site/place-card";
import { SectionHeading } from "@/components/site/section-heading";
import { SpotPreview } from "@/components/site/spot-preview";
import { ExperiencePreview } from "@/components/site/experience-preview";
import { FoodMenu } from "@/components/site/food-menu";
import { StayDirectory } from "@/components/site/stay-directory";
import { TransportBrief } from "@/components/site/transport-brief";
import { TransportPreview } from "@/components/site/transport-preview";
import { TripTemplatePreview } from "@/components/site/trip-template-preview";
import { CommunityPreview } from "@/components/site/community-preview";
import { getPlaceCommunityDigest } from "@/lib/community-feed";
import { getSettings } from "@/lib/settings";
import { PlaceViewTracker } from "@/components/site/place-view-tracker";
import { PlaceHero } from "@/components/site/place-hero";
import { PlaceHeroCenter } from "@/components/site/place-hero-center";
import { PlaceHeroCover } from "@/components/site/place-hero-cover";
import { PlaceTabs } from "@/components/site/place-tabs";
import { ReviewsSection, type ReviewListItem } from "@/components/site/place-reviews";
import { summarizeReviews } from "@/lib/review-meta";
import { Glyph } from "@/components/site/glyphs";
import { WeatherForecast } from "@/components/site/weather-forecast";
import { getWeather, placeCoords } from "@/lib/weather";
import { R_CARD } from "@/lib/radius";

import { ticketPriceLabel } from "@/lib/tickets";
import {
  getPlaceCounts,
  buildPlaceTabs,
  buildPlaceStats,
  buildHeroImages,
  getVisitors,
  getTransportArticle,
  TRANSPORT_ENABLED,
  TRANSPORT_POST_CATEGORY,
} from "@/lib/place-meta";
import { notFoundMetadata } from "@/lib/metadata";

const pub = { status: "published" as const };

function Band({
  tint,
  children,
}: {
  tint?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={tint ? "bg-band" : undefined}>
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:space-y-20 sm:px-6 sm:py-20">
        {children}
      </div>
    </div>
  );
}

const listingImages = {
  where: { isCover: true },
  take: 1,
  select: { url: true, isCover: true },
};

/* Lấy cả gallery (KHÔNG lọc `isCover`) để biết mục nào THẬT SỰ có ảnh: `coverUrl`
   rơi về ảnh stock ngẫu nhiên theo slug nên không phân biệt được. Dùng cho các
   mục xem trước chịu được chuyện thiếu ảnh (trải nghiệm, ăn uống). */
const galleryCover = {
  where: { kind: "gallery" as const },
  orderBy: [{ isCover: "desc" as const }, { order: "asc" as const }],
  take: 1,
  select: { url: true },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ placeSlug: string }>;
}) {
  const { placeSlug } = await params;
  const place = await prisma.place.findUnique({
    where: { slug: placeSlug },
    select: { name: true, description: true, status: true },
  });
  if (!place || place.status !== "published") return notFoundMetadata;
  return {
    title: `${place.name}`,
    description: place.description ?? undefined,
  };
}

// Cờ TẠM ẨN phần Cộng đồng trên trang điểm đến (cùng đợt gỡ khỏi header và
// thanh tab). Khai báo kiểu `boolean` chứ KHÔNG để TS suy ra literal `false`:
// literal khiến TS coi nhánh JSX bên trong là không chạm tới được, và mọi thu
// hẹp kiểu (vd `place` đã qua `notFound()`) không còn hiệu lực trong đó.
const COMMUNITY_ENABLED: boolean = false;

export default async function PlaceDetailPage({
  params,
}: {
  params: Promise<{ placeSlug: string }>;
}) {
  const { placeSlug } = await params;

  const place = await prisma.place.findUnique({
    where: { slug: placeSlug },
    select: {
      id: true,
      slug: true,
      name: true,
      kind: true,
      status: true,
      tagline: true,
      description: true,
      tags: true,
      isFeatured: true,
      viewCount: true,
      provinceName: true,
      lat: true,
      lng: true,
      parentId: true,
      parent: { select: { slug: true, name: true } },
      images: {
        orderBy: [{ isCover: "desc" }, { order: "asc" }],
        select: { id: true, url: true, alt: true, caption: true, isCover: true },
      },
      children: {
        where: pub,
        orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
        select: {
          slug: true,
          name: true,
          kind: true,
          description: true,
          images: listingImages,
        },
      },
      activities: {
        where: { ...pub, kind: { not: "spot" } },
        orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { name: "asc" }],
        take: 6,
        select: {
          slug: true,
          name: true,
          description: true,
          category: true,
          durationText: true,
          seasonText: true,
          ticketFree: true,
          ticketTiers: true,
          images: galleryCover,
        },
      },
      spots: {
        where: pub,
        orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { name: "asc" }],
        take: 5,
        select: {
          slug: true,
          name: true,
          tagline: true,
          description: true,
          images: listingImages,
        },
      },
      // Đặc sản (Specialty) KHÔNG còn được lấy: phần món ăn đã tắt hiển thị
      // công khai. Dữ liệu vẫn nguyên trong DB, chỉ là không render ở đâu.
      // CHỈ quán ĂN. Quán nước lấy bằng truy vấn riêng bên dưới: nhét chung một
      // `take: 3` thì quán nước gần như không bao giờ lọt (chúng đứng cuối theo
      // `order`), mà đó lại là thứ đáng xem nhất ở những nơi đi vì cảnh.
      eateries: {
        where: { ...pub, venueKind: { in: ["eat", "both"] as const } },
        orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { name: "asc" }],
        take: 6,
        select: {
          slug: true,
          name: true,
          meals: true,
          images: galleryCover,
        },
      },
      accommodations: {
        where: pub,
        orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { name: "asc" }],
        take: 4,
        select: {
          slug: true,
          name: true,
          address: true,
          isVerified: true,
          images: galleryCover,
        },
      },
      // Di chuyển — mục này trước đây KHÔNG được truy vấn ở trang tổng quan, dù
      // thanh tab vẫn đếm và quảng cáo "Di chuyển N". Chỉ lấy đúng các trường mà
      // bảng tuyến cần; phần hướng dẫn bằng lời (nhà xe, hotline, cảnh báo) để
      // dành cho màn hình /di-chuyen.
      transports: {
        where: pub,
        orderBy: [{ order: "asc" }, { name: "asc" }],
        take: TRANSPORT_ENABLED ? undefined : 0,
        select: {
          id: true,
          name: true,
          direction: true,
          mode: true,
          fromName: true,
          duration: true,
          distanceKm: true,
          priceFrom: true,
          priceTo: true,
          isRecommended: true,
        },
      },
    },
  });

  const staff = await isStaffViewer();
  const settings = await getSettings();
  if (!place || (place.status !== "published" && !staff)) notFound();

  const session = await auth();
  const userId = session?.user?.id;
  const coords = placeCoords(place);
  const [checkInRow, visitors, tripTemplates, weather] = await Promise.all([
    userId
      ? prisma.checkIn.findUnique({
          where: { userId_placeId: { userId, placeId: place.id } },
          select: { id: true },
        })
      : Promise.resolve(null),
    getVisitors("place", place.id),
    prisma.trip.findMany({
      where: { isTemplate: true, status: "published", placeId: place.id },
      orderBy: [{ isFeatured: "desc" }, { order: "asc" }],
      take: 3,
      select: {
        id: true,
        slug: true,
        title: true,
        _count: { select: { items: { where: { dayId: { not: null } } } } },
        days: {
          orderBy: { index: "asc" },
          select: {
            title: true,
            items: {
              where: { accommodationId: null },
              orderBy: { order: "asc" },
              select: {
                spot: { select: { images: galleryCover } },
                eatery: { select: { images: galleryCover } },
                activity: { select: { images: galleryCover } },
              },
            },
          },
        },
      },
    }),
    coords ? getWeather(coords[0], coords[1]) : Promise.resolve(null),
  ]);
  const checkIn = { checked: !!checkInRow, isAuthed: !!userId };

  const isDestination = place.kind === "destination";
  const [reviewRows, myReviewRow] = isDestination
    ? await Promise.all([
        prisma.review.findMany({
          where: {
            placeId: place.id,
            isHidden: false,
            author: { checkIns: { some: { placeId: place.id } } },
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
              where: {
                placeId_authorId: { placeId: place.id, authorId: userId },
              },
              select: {
                stance: true,
                highlights: true,
                caveats: true,
                content: true,
              },
            })
          : Promise.resolve(null),
      ])
    : [[], null];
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

  const counts = await getPlaceCounts(place.id);

  // Ảnh cho ô "Xem tất cả": các địa điểm KẾ TIẾP sau 5 cái đã có ô, cùng thứ tự.
  const moreSpotCovers =
    counts.spot > place.spots.length
      ? await prisma.spot.findMany({
          where: { placeId: place.id, ...pub },
          orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { name: "asc" }],
          skip: place.spots.length,
          take: 3,
          select: { slug: true, images: listingImages },
        })
      : [];
  // Ảnh cho dòng "Xem tất cả" của mục Trải nghiệm: các việc KẾ TIẾP sau những
  // việc đã hiện. Chỉ lấy việc CÓ ảnh thật — xấp ảnh mà lẫn ô xám thì thà ít tấm.
  const moreActivityCovers =
    counts.activity > place.activities.length
      ? (
          await prisma.activity.findMany({
            where: {
              placeId: place.id,
              ...pub,
              kind: { not: "spot" },
              slug: { notIn: place.activities.map((a) => a.slug) },
              images: { some: { kind: "gallery" } },
            },
            orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { name: "asc" }],
            take: 3,
            select: {
              images: {
                where: { kind: "gallery" },
                orderBy: [{ isCover: "desc" }, { order: "asc" }],
                take: 1,
                select: { url: true },
              },
            },
          })
        ).flatMap((a) => (a.images[0] ? [a.images[0].url] : []))
      : [];

  // Ảnh cho dải "Xem tất cả" của mục Ăn uống — chỉ quán CÓ ảnh thật.
  const moreEateryCovers =
    counts.eatery > 0
      ? (
          await prisma.eatery.findMany({
            where: {
              placeId: place.id,
              ...pub,
              images: { some: { kind: "gallery" } },
            },
            orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { name: "asc" }],
            take: 8,
            select: { slug: true, images: galleryCover },
          })
        ).flatMap((e) => (e.images[0] ? [{ slug: e.slug, url: e.images[0].url }] : []))
      : [];

  // Ảnh cho dòng "Xem tất cả" của mục Lưu trú: các chỗ KẾ TIẾP sau 4 cái đã có
  // ô, cùng thứ tự — mục này không xếp lại nên `skip` là đúng chỗ đã hiện.
  const moreStayCovers =
    counts.accommodation > place.accommodations.length
      ? (
          await prisma.accommodation.findMany({
            where: {
              placeId: place.id,
              ...pub,
              images: { some: { kind: "gallery" } },
            },
            orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { name: "asc" }],
            skip: place.accommodations.length,
            take: 3,
            select: { images: galleryCover },
          })
        ).flatMap((a) => (a.images[0] ? [a.images[0].url] : []))
      : [];

  const drinkVenues =
    counts.eatery > 0
      ? await prisma.eatery.findMany({
          where: {
            placeId: place.id,
            ...pub,
            venueKind: { in: ["drink", "both"] },
          },
          orderBy: [
            { isFeatured: "desc" },
            { order: "asc" },
            { name: "asc" },
          ],
          take: 6,
          select: {
            slug: true,
            name: true,
            meals: true,
            images: galleryCover,
          },
        })
      : [];

  const stats = buildPlaceStats(place.viewCount);
  const tabs = buildPlaceTabs(place.slug, counts);
  const heroReviews =
    isDestination && reviewSummary.total > 0
      ? { stars: reviewSummary.stars, total: reviewSummary.total }
      : undefined;

  const community = { total: 0 } as Awaited<
    ReturnType<typeof getPlaceCommunityDigest>
  >;

  const transportPost = TRANSPORT_ENABLED ? null : await getTransportArticle(place.id);

  const isProvince = place.kind === "province";
  const heroImages = buildHeroImages(
    place.images,
    place.children,
    place.spots,
    place.slug,
    place.name,
  );

  const showChildren = isProvince && place.children.length > 0;

  const hasAnyContent =
    place.children.length > 0 ||
    place.spots.length > 0 ||
    place.activities.length > 0 ||
    place.eateries.length > 0 ||
    drinkVenues.length > 0 ||
    place.accommodations.length > 0 ||
    counts.transport > 0 ||
    counts.transportPost;

  // Nền đổi theo NHÓM NGHĨA, không theo từng mục: xen kẽ mỗi mục ra 8 vạch
  // ngựa vằn, Ẩm thực và Lưu trú (cùng chuyện sinh hoạt) bị tách hai màu. Màu
  // xen kẽ tính trên các nhóm CÓ MẶT nên hai mảng cùng màu không bao giờ dính.
  const groups = {
    see: showChildren || place.spots.length > 0 || place.activities.length > 0,
    needs:
      place.eateries.length > 0 || drinkVenues.length > 0 || place.accommodations.length > 0,
    plan:
      !!weather || !!transportPost || place.transports.length > 0 || tripTemplates.length > 0,
    empty: !hasAnyContent,
    voice: (COMMUNITY_ENABLED && community.total > 0) || isDestination,
    read: true,
  };
  type BandGroup = keyof typeof groups;
  const present = (Object.keys(groups) as BandGroup[]).filter((k) => groups[k]);
  const tintOf = (k: BandGroup) => present.indexOf(k) % 2 === 1;

  return (
    <div className="flex flex-1 flex-col">
      <PlaceViewTracker
        placeId={place.id}
        name={place.name}
        provinceName={place.provinceName}
      />

      <main className="flex-1">
        {settings.heroLayout === "classic" ? (
          <PlaceHero
            place={place}
            heroImages={heroImages}
            stats={stats}
            back={{ href: "/diem-den", label: "Điểm đến" }}
            checkIn={checkIn}
            visitors={visitors}
            reviews={heroReviews}
            weather={weather}
          />
        ) : settings.heroLayout === "cover" ? (
          <PlaceHeroCover
            place={place}
            heroImages={heroImages}
            stats={stats}
            back={{ href: "/diem-den", label: "Điểm đến" }}
            checkIn={checkIn}
            visitors={visitors}
            reviews={heroReviews}
            weather={weather}
          />
        ) : (
          <PlaceHeroCenter
            place={place}
            heroImages={heroImages}
            stats={stats}
            back={{ href: "/diem-den", label: "Điểm đến" }}
            checkIn={checkIn}
            visitors={visitors}
            reviews={heroReviews}
            weather={weather}
          />
        )}

        <PlaceTabs items={tabs} />

        {groups.see && (
          <Band tint={tintOf("see")}>
        {showChildren && (
            <section id="diem-den-con" className="scroll-mt-32">
              <SectionHeading serif title={`Điểm đến ở ${place.name}`} />
              <div
                className={cn(
                  "mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2",
                  place.children.length === 1
                    ? "max-w-sm"
                    : place.children.length === 2
                      ? "lg:max-w-2xl"
                      : place.children.length === 3
                        ? "lg:grid-cols-3"
                        : "lg:grid-cols-4",
                )}
              >
                {place.children.map((c) => (
                  <PlaceCard key={c.slug} place={c} />
                ))}
              </div>
            </section>
        )}

        {place.spots.length > 0 && (
          <section id="tham-quan" className="scroll-mt-32">
            <SpotPreview
              title="Địa điểm đáng ghé"
              count={counts.spot}
              allHref={`/diem-den/${place.slug}/dia-diem`}
              moreImages={moreSpotCovers.map((s) => coverUrl(s.images, s.slug))}
              spots={place.spots.map((s) => ({
                slug: s.slug,
                name: s.name,
                tagline: s.tagline,
                description: s.description,
                image: coverUrl(s.images, s.slug),
              }))}
            />
          </section>
        )}

        {place.activities.length > 0 && (
            <section id="trai-nghiem" className="scroll-mt-32">
              <ExperiencePreview
                title="Trải nghiệm nổi bật"
                href={`/diem-den/${place.slug}/hoat-dong`}
                count={counts.activity}
                unit="trải nghiệm"
                moreImages={moreActivityCovers}
                items={place.activities.map((a) => ({
                  slug: a.slug,
                  name: a.name,
                  category: a.category
                    ? label(ACTIVITY_CATEGORY_LABELS, a.category)
                    : null,
                  image: a.images[0]?.url ?? null,
                  description: a.description,
                  duration: shortFact(a.durationText),
                  season: shortFact(a.seasonText),
                  price: ticketPriceLabel(a.ticketFree, a.ticketTiers),
                  free: a.ticketFree,
                }))}
              />
            </section>
        )}
          </Band>
        )}

        {groups.needs && (
          <Band tint={tintOf("needs")}>
        {(place.eateries.length > 0 || drinkVenues.length > 0) && (
            <section id="am-thuc" className="scroll-mt-32">
              <FoodMenu
                placeName={place.name}
                href={`/diem-den/${place.slug}/am-thuc`}
                count={counts.eatery}
                eateries={place.eateries.map(toVenue)}
                drinks={drinkVenues.map(toVenue)}
                moreImages={moreEateryCovers}
              />
            </section>
        )}

        {place.accommodations.length > 0 && (
            <section id="luu-tru" className="scroll-mt-32">
              <StayDirectory
                placeName={place.name}
                href={`/diem-den/${place.slug}/luu-tru`}
                total={counts.accommodation}
                moreImages={moreStayCovers}
                stays={place.accommodations.map((a) => ({
                  ...a,
                  image: a.images[0]?.url ?? null,
                }))}
              />
            </section>
        )}
          </Band>
        )}

        {groups.plan && (
          <Band tint={tintOf("plan")}>
        {weather && (
            <section id="thoi-tiet" className="scroll-mt-32">
              <SectionHeading serif title={`Thời tiết ở ${place.name}`} />
              <div className="mt-7">
                <WeatherForecast weather={weather} />
              </div>
            </section>
        )}

        {transportPost && (
            <section id="di-chuyen" className="scroll-mt-32">
              <SectionHeading serif title={`Đi lại ở ${place.name}`} />
              <div className="mt-7">
                <TransportPreview
                  href={`/diem-den/${place.slug}/di-chuyen`}
                  title={transportPost.title}
                  excerpt={transportPost.excerpt}
                  content={transportPost.content}
                  cover={transportPost.images[0]?.url ?? null}
                />
              </div>
            </section>
        )}

        {place.transports.length > 0 && (
            <section id="di-chuyen" className="scroll-mt-32">
              <SectionHeading
                serif
                title={`Đi lại ở ${place.name}`}
                href={`/diem-den/${place.slug}/di-chuyen`}
                linkLabel="Xem hướng dẫn đầy đủ"
              />
              <div className="mt-7">
                <TransportBrief items={place.transports} placeName={place.name} />
              </div>
            </section>
        )}

        {tripTemplates.length > 0 && (
            <section id="lich-trinh" className="scroll-mt-32">
              <SectionHeading
                serif
                title={`Gợi ý lịch trình ở ${place.name}`}
                href="/lich-trinh"
                size="minor"
              />
              <div className="mt-6">
                <TripTemplatePreview
                  trips={tripTemplates.map((t) => ({
                    slug: t.slug!,
                    title: t.title,
                    stopCount: t._count.items,
                    days: t.days.map((d) => ({
                      title: d.title,
                      images: [
                        ...new Set(
                          d.items.flatMap(
                            (it) =>
                              (it.spot ?? it.activity ?? it.eatery)?.images.map((im) => im.url) ??
                              [],
                          ),
                        ),
                      ],
                    })),
                  }))}
                />
              </div>
            </section>
        )}
          </Band>
        )}

        {groups.empty && (
          <Band tint={tintOf("empty")}>
        {!hasAnyContent && (
            <div className={cn(R_CARD, "border border-dashed border-border px-6 py-16 text-center")}>
              <Glyph
                name="navigation"
                className="mx-auto size-10 text-muted-foreground/60"
              />
              <p className="mt-3 font-medium">Nội dung đang được cập nhật</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Điểm đến này chưa có địa điểm, trải nghiệm hay nơi lưu trú nào — quay
                lại sau nhé.
              </p>
            </div>
        )}
          </Band>
        )}

        {groups.voice && (
          <Band tint={tintOf("voice")}>
        {COMMUNITY_ENABLED && community.total > 0 && (
            <section id="hoi-dap" className="scroll-mt-32">
              <SectionHeading
                serif
                title="Hỏi đáp cộng đồng"
                href={`/diem-den/${place.slug}/cong-dong`}
                count={community.total}
                unit="thảo luận"
              />
              <CommunityPreview
                digest={community}
                href={`/diem-den/${place.slug}/cong-dong`}
                placeName={place.name}
              />
            </section>
        )}

        {isDestination && (
            <ReviewsSection
              serif
              target={{
                kind: "place",
                id: place.id,
                slug: place.slug,
                name: place.name,
                image: coverUrl(place.images, place.slug, 96, 96),
              }}
              summary={reviewSummary}
              reviews={reviewItems}
              myReview={myReviewRow}
              isAuthed={checkIn.isAuthed}
            />
        )}
          </Band>
        )}

        <div className={tintOf("read") ? "bg-band" : undefined}>
        <RelatedPosts
          serif
          type="place"
          id={place.id}
          title={`Đọc thêm về ${place.name}`}
          excludeCategory={TRANSPORT_ENABLED ? undefined : TRANSPORT_POST_CATEGORY}
        />
        </div>
      </main>
    </div>
  );
}


function toVenue(v: {
  slug: string;
  name: string;
  meals: string[];
  images: { url: string }[];
}) {
  return { ...v, image: v.images[0]?.url ?? null };
}

function shortFact(text: string | null): string | null {
  if (!text) return null;
  const head = text.split(/[;(]/)[0].trim().replace(/[,.]$/, "");
  return head || null;
}


