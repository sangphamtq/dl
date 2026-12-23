import Image from "next/image";
import { BreadcrumbTrail } from "@/components/site/breadcrumb-trail";
import { HeroLink } from "@/components/site/hero-link";
import { Curtain, Rise } from "@/components/site/reveal";
import { cn } from "@/lib/utils";
import {
  LH_ACTIONS,
  LH_BG,
  LH_BTN,
  LH_INNER,
  LH_ROW,
  LH_SUB,
  LH_SUB_GAP,
  LH_TITLE,
} from "@/lib/listing-hero-ui";

// Photo banner of the top-level list pages (/diem-den, /dia-diem, /lich-trinh).
// Skeleton twin: ListingHeroSkeleton — sizes come from lib/listing-hero-ui.
export function ListingHero({
  title,
  subtitle,
  crumb,
  image,
  imagePosition = "object-[50%_50%]",
  dense = false,
  actions,
}: {
  title: string;
  subtitle: string;
  crumb: string;
  image: string | null;
  // A literal Tailwind class (e.g. "object-[50%_70%]") so the scanner sees it.
  imagePosition?: string;
  // Busier photos (trip covers) need a darker veil to keep white text legible.
  dense?: boolean;
  // Keep labels short: both links share one row down to 320px.
  actions: { href: string; label: string }[];
}) {
  return (
    <section className={cn("relative isolate overflow-hidden", LH_BG)}>
      {image && (
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="100vw"
          className={cn("object-cover", imagePosition)}
        />
      )}
      <span
        aria-hidden
        className={cn(
          "absolute inset-0",
          dense
            ? "bg-[linear-gradient(90deg,rgba(8,22,15,0.7)_0%,rgba(8,22,15,0.52)_50%,rgba(8,22,15,0.38)_100%)]"
            : "bg-[linear-gradient(90deg,rgba(8,22,15,0.62)_0%,rgba(8,22,15,0.42)_50%,rgba(8,22,15,0.28)_100%)]",
        )}
      />

      <div className={LH_INNER}>
        <BreadcrumbTrail tone="onDark" current={crumb} className="mb-4" />
        <div className={LH_ROW}>
          <div className="min-w-0">
            <Curtain once>
              <h1 className={cn(LH_TITLE, "text-white [text-shadow:0_2px_40px_rgba(0,0,0,0.62)]")}>
                {title}
              </h1>
            </Curtain>
            <Rise once delay={0.18} className={LH_SUB_GAP}>
              <p className={cn(LH_SUB, "text-white/90 [text-shadow:0_2px_20px_rgba(0,0,0,0.72)]")}>
                {subtitle}
              </p>
            </Rise>
          </div>
          {actions.length > 0 && (
            <Rise once delay={0.32} className="shrink-0">
              <div className={LH_ACTIONS}>
                {actions.map((a) => (
                  <HeroLink
                    key={a.href}
                    href={a.href}
                    label={a.label}
                    className={LH_BTN}
                  />
                ))}
              </div>
            </Rise>
          )}
        </div>
      </div>
    </section>
  );
}
