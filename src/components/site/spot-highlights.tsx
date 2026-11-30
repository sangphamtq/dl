"use client";

import Image from "next/image";
import { useState } from "react";
import { HeroLightbox } from "@/components/site/hero-lightbox";
import type { HeroImage } from "@/components/site/place-hero-stack";
import { sourceLabel } from "@/lib/image-credit";
import { cn } from "@/lib/utils";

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
            <article key={h.id}>
              <h3 className="text-lg font-semibold leading-snug tracking-tight">
                {h.title}
              </h3>

              {img && (
                <figure className="mt-5">
                  <button
                    type="button"
                    onClick={() => setOpen(h.imageIndex)}
                    aria-label={`Xem ảnh: ${h.title}`}
                    className="group relative block aspect-[3/2] w-full overflow-hidden rounded-[12px] bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Image
                      src={img.url}
                      alt={img.alt ?? h.title}
                      fill
                      sizes="(min-width: 832px) 768px, 100vw"
                      className="object-cover transition-[filter] duration-300 group-hover:brightness-[0.92]"
                    />
                    <span className="absolute bottom-2.5 right-2.5 max-w-[70%] truncate rounded-[6px] bg-black/45 px-2 py-0.5 text-[0.6875rem] font-medium text-white/90 backdrop-blur-sm">
                      {sourceLabel(img.credit)}
                    </span>
                  </button>
                  {img.caption && (
                    <figcaption className="mt-3 border-l-2 border-border pl-3 text-sm leading-relaxed text-muted-foreground">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              )}

              {h.html && (
                <div
                  className={cn(proseClass, img ? "mt-5" : "mt-2")}
                  dangerouslySetInnerHTML={{ __html: h.html }}
                />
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
