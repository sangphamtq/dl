import Link from "next/link";
import { HeroFrame } from "@/components/site/hero-frame";
import { BreadcrumbTrail, type Crumb } from "@/components/site/breadcrumb-trail";
import { type HeroImage } from "@/components/site/place-hero-stack";
import { SpotHeroGallery } from "@/components/site/spot-hero-gallery";
import { AddToTripButton } from "@/components/site/add-to-trip-button";
import { StayShare } from "@/components/site/stay-share";
import { Glyph } from "@/components/site/glyphs";
import { HERO_ACTION as ACTION } from "@/lib/hero-actions";
import { cn } from "@/lib/utils";

// Same frame as SpotHero. A stay has no check-ins or reviews, so the fact row
// carries what decides a stay instead: what kind, verified owner, where.
export function StayHero({
  id,
  slug,
  name,
  trail,
  heroImages,
  category,
  isVerified,
  place,
  isAuthed,
}: {
  id: string;
  slug: string;
  name: string;
  trail: Crumb[];
  heroImages: HeroImage[];
  category: string | null;
  isVerified: boolean;
  place: { slug: string; name: string };
  isAuthed: boolean;
}) {
  return (
    <HeroFrame images={heroImages.map((i) => i.url)} ambient={false}>
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 sm:pb-6 sm:pt-5">
        <div className="mb-6 flex items-center justify-between gap-3">
          <BreadcrumbTrail trail={trail} current={name} />
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <AddToTripButton
              target={{ kind: "accommodation", id }}
              name={name}
              redirectTo={`/luu-tru/${slug}`}
              isAuthed={isAuthed}
              variant="bare"
              shortLabel="Lịch trình"
              className={cn(ACTION, "px-2.5 sm:px-3.5")}
            />
            <StayShare
              title={name}
              labelFrom="sm"
              className={cn(ACTION, "w-10 justify-center px-0 sm:w-auto sm:px-3.5")}
            />
          </div>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
          <div>
            <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
              {name}
            </h1>

            <dl className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm">
              {category && (
                <Fact glyph="bed" label="Loại hình">
                  <b className="font-semibold text-foreground">{category}</b>
                </Fact>
              )}
              {isVerified && (
                <Fact glyph="check" label="Xác minh" tone="verified">
                  <b className="font-semibold">Đã xác minh chính chủ</b>
                </Fact>
              )}
              <Fact glyph="pin" label="Điểm đến">
                <Link
                  href={`/diem-den/${place.slug}`}
                  className="font-semibold text-foreground transition-colors hover:text-primary-ink"
                >
                  {place.name}
                </Link>
              </Fact>
            </dl>
          </div>

          <div className="relative z-[45]">
            <SpotHeroGallery images={heroImages} name={name} />
          </div>
        </div>
      </div>
    </HeroFrame>
  );
}

function Fact({
  glyph,
  label,
  tone,
  children,
}: {
  glyph: "bed" | "check" | "pin";
  label: string;
  tone?: "verified";
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "whitespace-nowrap",
        tone === "verified" ? "text-primary-ink" : "text-muted-foreground",
      )}
    >
      <dt className="sr-only">{label}</dt>
      <dd className="inline-flex items-center gap-2">
        <Glyph name={glyph} className="size-4 shrink-0 -translate-y-px" />
        {children}
      </dd>
    </div>
  );
}
