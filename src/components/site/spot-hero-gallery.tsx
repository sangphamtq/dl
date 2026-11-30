"use client";

import Image from "next/image";
import { useState } from "react";
import { Glyph } from "@/components/site/glyphs";
import { HeroLightbox } from "@/components/site/hero-lightbox";
import type { HeroImage } from "@/components/site/place-hero-stack";
import { cn } from "@/lib/utils";

export function SpotHeroGallery({
  images,
  name,
}: {
  images: HeroImage[];
  name: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const n = images.length;
  if (n === 0) return null;

  const shown = images.slice(0, n >= 3 ? 3 : n);

  return (
    <>
      <div
        className={cn(
          "relative grid aspect-[4/3] gap-1.5 overflow-hidden rounded-[16px] sm:aspect-[16/10]",
          n === 2 && "sm:grid-cols-2",
          n >= 3 && "sm:grid-cols-3 sm:grid-rows-2",
        )}
      >
        {shown.map((img, i) => (
          <button
            key={`${img.url}-${i}`}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={i === 0 ? `Xem ảnh ${name}` : `Xem ảnh ${i + 1}`}
            className={cn(
              "group relative overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              i > 0 && "hidden sm:block",
              i === 0 && n >= 3 && "sm:col-span-2 sm:row-span-2",
            )}
          >
            <Image
              src={img.url}
              alt={img.alt ?? ""}
              fill
              priority={i === 0}
              sizes={
                i === 0
                  ? "(min-width: 1024px) 50vw, 100vw"
                  : "(min-width: 1024px) 18vw, 33vw"
              }
              className="object-cover transition-[filter] duration-300 group-hover:brightness-[0.92]"
            />
          </button>
        ))}

        {n > 1 && (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-3 left-3 z-10 inline-flex h-7 items-center gap-1.5 rounded-[8px] bg-black/40 px-2.5 text-xs font-medium tabular-nums text-white backdrop-blur-sm sm:bottom-4 sm:left-4"
          >
            <Glyph name="photos" className="size-3.5" />
            {n} ảnh
          </span>
        )}
      </div>

      {open != null && (
        <HeroLightbox images={images} index={open} onClose={() => setOpen(null)} />
      )}
    </>
  );
}
