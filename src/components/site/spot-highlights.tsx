"use client";

import Image from "next/image";
import { useState } from "react";
import { HeroLightbox } from "@/components/site/hero-lightbox";
import type { HeroImage } from "@/components/site/place-hero-stack";
import { sourceLabel } from "@/lib/image-credit";
import { cn } from "@/lib/utils";
import { R_BADGE, R_CARD } from "@/lib/radius";

export type HighlightItem = {
  id: string;
  title: string;
  html: string | null;
  // Index into `images` (the same list the hero gallery opens), or null.
  imageIndex: number | null;
};

export function SpotHighlights({
  items,
  images,
  proseClass,
}: {
  items: HighlightItem[];
  images: HeroImage[];
  proseClass: string;
}) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <div className="space-y-12 sm:space-y-14">
        {items.map((h) => {
          const img = h.imageIndex != null ? images[h.imageIndex] : undefined;
          return (
            <article
              key={h.id}
              className={cn(
                img && "grid gap-5 sm:grid-cols-[minmax(0,1fr)_15rem] sm:gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]",
              )}
            >
              <div className="min-w-0">
                <h3 className="text-lg font-semibold leading-snug tracking-tight">
                  {h.title}
                </h3>
                {h.html && (
                  <div
                    className={cn(proseClass, "mt-2")}
                    dangerouslySetInnerHTML={{ __html: h.html }}
                  />
                )}
              </div>

              {img && (
                <figure className="sm:pt-1">
                  <button
                    type="button"
                    onClick={() => setOpen(h.imageIndex)}
                    aria-label={`Xem ảnh: ${h.title}`}
                    className={cn(
                      R_CARD,
                      "group relative block aspect-[16/9] w-full overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:aspect-[4/3]",
                    )}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt ?? h.title}
                      fill
                      sizes="(min-width: 1024px) 272px, (min-width: 640px) 240px, 100vw"
                      className="object-cover transition-[filter] duration-300 group-hover:brightness-[0.92]"
                    />
                    <span
                      className={cn(
                        R_BADGE,
                        "absolute bottom-2 right-2 max-w-[80%] truncate bg-black/45 px-1.5 py-0.5 text-[0.6875rem] font-medium text-white/90 backdrop-blur-sm",
                      )}
                    >
                      {sourceLabel(img.credit)}
                    </span>
                  </button>
                  {img.caption && (
                    <figcaption className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              )}
            </article>
          );
        })}
      </div>

      {open != null && (
        <HeroLightbox images={images} index={open} onClose={() => setOpen(null)} />
      )}
    </>
  );
}
