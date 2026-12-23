import Link from "next/link";
import { ListingHero } from "@/components/site/listing-hero";
import { prisma } from "@/lib/prisma";
import { Ic } from "@/components/icon";
import { cn } from "@/lib/utils";
import { R_CARD, R_CTRL } from "@/lib/radius";
import { SPOT_CATEGORY_LABELS } from "@/lib/listing-labels";
import { RiseInView } from "@/components/site/reveal";
import { SpotControls } from "@/components/site/spot-controls";
import { SORTS, type SortKey } from "@/lib/spot-sort";
import { SpotCard, type SpotItem } from "@/components/site/spot-card";
import type { Prisma } from "@/generated/prisma/client";
import { CTRL_TEXT, MICRO } from "@/lib/type";
import { SpotCategory } from "@/generated/prisma/enums";

const pub = { status: "published" as const };

const PAGE_SIZE = 24;

export const metadata = {
  title: "Địa điểm",
  description:
    "Duyệt mọi địa điểm tham quan trên khắp Việt Nam theo loại hình — biển, núi, thác, hang động, đền chùa…",
};

const ORDER: Record<SortKey, Prisma.SpotOrderByWithRelationInput[]> = {
  "noi-bat": [{ isFeatured: "desc" }, { popularity: "desc" }, { name: "asc" }],
  "pho-bien": [{ popularity: "desc" }, { name: "asc" }],
  "a-z": [{ name: "asc" }],
};

export default async function DiaDiemPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const one = (k: string) => {
    const v = sp[k];
    return (Array.isArray(v) ? v[0] : v)?.trim() || "";
  };

  const catRaw = one("loai");
  const cat =
    catRaw && catRaw in SpotCategory ? (catRaw as SpotCategory) : null;
  const q = one("q");
  const sortRaw = one("sap-xep") as SortKey;
  const sort: SortKey = SORTS.some((s) => s.key === sortRaw)
    ? sortRaw
    : "noi-bat";
  const page = Math.max(1, Number(one("trang")) || 1);

  let slugs: string[] | null = null;
  if (q) {
    const like = `%${q}%`;
    const rows = await prisma.$queryRaw<{ slug: string }[]>`
      SELECT s.slug
      FROM "Spot" s
      LEFT JOIN "Place" p ON p.id = s."placeId"
      WHERE s.status::text = 'published'
        AND (
          unaccent(s.name) ILIKE unaccent(${like})
          OR unaccent(coalesce(s.tagline, '')) ILIKE unaccent(${like})
          OR unaccent(coalesce(p.name, '')) ILIKE unaccent(${like})
        )
    `;
    slugs = rows.map((r) => r.slug);
  }

  const where: Prisma.SpotWhereInput = {
    ...pub,
    ...(cat ? { category: cat } : {}),
    ...(slugs ? { slug: { in: slugs } } : {}),
  };

  const [spots, total, destCount, catRows] = await Promise.all([
    prisma.spot.findMany({
      where,
      orderBy: ORDER[sort],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        slug: true,
        name: true,
        tagline: true,
        category: true,
        isFeatured: true,
        images: {
          where: { isCover: true },
          take: 1,
          select: { url: true, isCover: true },
        },
        place: { select: { name: true } },
      },
    }),
    prisma.spot.count({ where }),
    prisma.place.count({ where: { kind: "destination", ...pub } }),
    prisma.spot.groupBy({
      by: ["category"],
      where: pub,
      _count: { _all: true },
    }),
  ]);

  const categories = catRows
    .filter((r) => r.category)
    .map((r) => ({
      value: r.category as string,
      label: SPOT_CATEGORY_LABELS[r.category as string] ?? (r.category as string),
      count: r._count._all,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "vi"));

  const items: SpotItem[] = spots.map((s) => ({
    slug: s.slug,
    name: s.name,
    tagline: s.tagline,
    categoryLabel: s.category
      ? (SPOT_CATEGORY_LABELS[s.category] ?? s.category)
      : null,
    placeName: s.place?.name ?? null,
    isFeatured: s.isFeatured,
    images: s.images,
  }));

  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hrefFor = (p: number) => {
    const next = new URLSearchParams();
    if (cat) next.set("loai", cat);
    if (q) next.set("q", q);
    if (sort !== "noi-bat") next.set("sap-xep", sort);
    if (p > 1) next.set("trang", String(p));
    const qs = next.toString();
    return qs ? `/dia-diem?${qs}` : "/dia-diem";
  };

  return (
    <div className="flex flex-1 flex-col">
      <main className="flex-1">
        <ListingHero
          title="Địa điểm"
          subtitle="Những chỗ đáng dừng chân trên đường đi."
          crumb="Địa điểm"
          image="/halong1.jpg"
          imagePosition="object-[50%_42%]"
          actions={[
            { href: "/diem-den", label: `Xem ${destCount} điểm đến` },
            { href: "/ban-do", label: "Mở bản đồ" },
          ]}
        />

        <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pb-24">
          <SpotControls categories={categories} cat={cat} q={q} sort={sort} />

          {total === 0 ? (
            <div className="mt-16 flex flex-col items-center text-center">
              <span className={cn(R_CARD, "grid size-12 place-items-center border border-border text-muted-foreground")}>
                <Ic icon="search" className="size-5" aria-hidden />
              </span>
              <p className="mt-4 font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
                Không tìm thấy địa điểm nào
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Thử một tên khác, hoặc tên nơi chứa địa điểm đó.
              </p>
              <Link
                href="/dia-diem"
                className={cn(R_CTRL, "mt-5 inline-flex h-9 items-center border border-border px-4 text-sm font-medium transition-colors hover:border-foreground")}
              >
                Xóa bộ lọc
              </Link>
            </div>
          ) : (
            <>
              <p className={cn(MICRO, "mt-8 text-muted-foreground")}>
                <span className="text-foreground tabular-nums">{total}</span>{" "}
                địa điểm
                {lastPage > 1 && (
                  <span className="ms-5 tabular-nums">
                    trang {page}/{lastPage}
                  </span>
                )}
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((s, i) => (
                  <RiseInView key={s.slug} delay={Math.min(i, 5) * 0.05}>
                    <SpotCard s={s} />
                  </RiseInView>
                ))}
              </div>

              {lastPage > 1 && (
                <nav
                  aria-label="Phân trang"
                  className="mt-12 flex items-center justify-center gap-2"
                >
                  <PageLink href={hrefFor(page - 1)} disabled={page === 1}>
                    Trước
                  </PageLink>
                  {Array.from({ length: lastPage }, (_, i) => i + 1).map((p) => (
                    <Link
                      key={p}
                      href={hrefFor(p)}
                      aria-current={p === page ? "page" : undefined}
                      className={cn(
                        CTRL_TEXT,
                        R_CTRL,
                        "grid h-9 min-w-9 place-items-center px-2 tabular-nums transition-colors",
                        p === page
                          ? "bg-foreground text-background"
                          : "border border-border text-muted-foreground hover:border-foreground hover:text-foreground",
                      )}
                    >
                      {p}
                    </Link>
                  ))}
                  <PageLink
                    href={hrefFor(page + 1)}
                    disabled={page === lastPage}
                  >
                    Sau
                  </PageLink>
                </nav>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function PageLink({
  href,
  disabled,
  children,
}: {
  href: string;
  disabled: boolean;
  children: React.ReactNode;
}) {
  if (disabled)
    return (
      <span
        aria-disabled
        className={cn(
          CTRL_TEXT,
          R_CTRL,
          "grid h-9 place-items-center border border-border/50 px-3 text-muted-foreground/40",
        )}
      >
        {children}
      </span>
    );
  return (
    <Link
      href={href}
      className={cn(
        CTRL_TEXT,
        R_CTRL,
        "grid h-9 place-items-center border border-border px-3 text-muted-foreground transition-colors hover:border-foreground hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}

