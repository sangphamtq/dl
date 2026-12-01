"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CatChipRow, EmptyFilter } from "@/components/site/listing-filter";
import { R_BADGE, R_CARD, R_CTRL } from "@/lib/radius";
import { cn } from "@/lib/utils";
import { coverUrl } from "@/lib/place-image";
import { ACCOMMODATION_CATEGORY_LABELS, label } from "@/lib/listing-labels";
import { Glyph } from "@/components/site/glyphs";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import {
  AccommodationDetail,
  type AccommodationDetailData,
} from "@/components/site/accommodation-detail";

type Stay = AccommodationDetailData;

function areaOf(address: string | null, placeName: string): string | null {
  if (!address) return null;
  const strip = (s: string) =>
    s
      .toLowerCase()
      .replace(/^(tp\.?|thành phố|thị xã|huyện|xã|phường)\s+/i, "")
      .trim();
  const place = strip(placeName);
  const parts = address
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .filter((p) => strip(p) !== place);
  return parts.length > 1 ? parts[parts.length - 1] : null;
}

export function AccommodationSection({
  accommodations,
  placeName,
  openSlug,
}: {
  accommodations: Stay[];
  placeName: string;
  openSlug?: string;
}) {
  const bySlug = useMemo(
    () => new Map(accommodations.map((a) => [a.slug, a])),
    [accommodations],
  );
  const [selected, setSelected] = useState<string | null>(() =>
    openSlug && bySlug.has(openSlug) ? openSlug : null,
  );
  const [cat, setCat] = useState("all");

  const active = selected ? bySlug.get(selected) : undefined;

  const cats = useMemo(() => {
    const count = new Map<string, number>();
    for (const a of accommodations)
      if (a.category) count.set(a.category, (count.get(a.category) ?? 0) + 1);
    return Object.keys(ACCOMMODATION_CATEGORY_LABELS)
      .filter((c) => count.has(c))
      .map((c) => ({
        value: c,
        label: label(ACCOMMODATION_CATEGORY_LABELS, c) ?? c,
        count: count.get(c) ?? 0,
      }));
  }, [accommodations]);

  const filtered = accommodations.filter(
    (a) => cat === "all" || a.category === cat,
  );

  return (
    <div>
      <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
        Ở đâu tại {placeName}
      </h2>

      <CatChipRow
        cats={cats}
        effective={cat}
        total={accommodations.length}
        onChoose={setCat}
        className="mt-6 sm:mt-7"
      />

      {filtered.length === 0 ? (
        <EmptyFilter
          categoryLabel={label(ACCOMMODATION_CATEGORY_LABELS, cat) ?? undefined}
          unit="chỗ ở"
          onReset={() => setCat("all")}
        />
      ) : (
        <div className="mt-8 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a) => (
            <StayCard
              key={a.slug}
              a={a}
              placeName={placeName}
              onOpen={() => setSelected(a.slug)}
            />
          ))}
        </div>
      )}

      <Dialog
        open={selected !== null}
        onOpenChange={(o) => !o && setSelected(null)}
      >
        <DialogContent
          showCloseButton={false}
          className={cn(
            "w-full max-w-none gap-0 overflow-hidden border-0 p-0 shadow-2xl",
            "top-auto bottom-0 left-0 max-h-[92dvh] translate-x-0 translate-y-0 rounded-t-[10px]",
            "data-[state=open]:slide-in-from-bottom-6 data-[state=closed]:slide-out-to-bottom-6",
            "sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:max-h-[88vh] sm:-translate-x-1/2 sm:-translate-y-1/2",
            "sm:max-w-[min(64rem,calc(100vw-3rem))] sm:rounded-b-[10px]",
            "sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=closed]:slide-out-to-bottom-0",
          )}
        >
          {active && (
            <>
              <AccommodationDetail data={active} />
              <DialogClose
                className={cn(R_CTRL, "absolute right-3 top-3 z-10 grid size-9 place-items-center bg-background/85 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background")}
                aria-label="Đóng"
              >
                <Glyph name="close" className="size-4" />
              </DialogClose>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StayCard({
  a,
  placeName,
  onOpen,
}: {
  a: Stay;
  placeName: string;
  onOpen: () => void;
}) {
  const area = areaOf(a.address, placeName);
  const category =
    (a.category ? label(ACCOMMODATION_CATEGORY_LABELS, a.category) : null) ??
    "Lưu trú";

  return (
    // Thẻ KHÔNG còn là một nút. Cả thẻ dẫn sang trang chi tiết `/luu-tru/[slug]`
    // bằng "stretched link": link thật nằm ở TÊN quán (nên trình đọc màn hình
    // đọc đúng "Sunny House Homestay" chứ không phải "link"), rồi `after:inset-0`
    // trải vùng bấm ra cả thẻ. Nút "Xem nhanh" đặt trên ẢNH, tách hẳn khỏi khối
    // chữ và nâng `z-10` để nằm trên vùng bấm đó — hai đích không giẫm nhau.
    <article className="group relative text-left">
      <div
        className={cn(R_CARD, "relative aspect-[3/2] overflow-hidden bg-muted")}
      >
        <Image
          src={coverUrl(a.images, a.slug)}
          alt={a.name}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {a.isVerified && (
          <span
            className={cn(
              R_BADGE,
              "absolute left-3 top-3 inline-flex items-center gap-1 bg-primary px-2.5 py-1 text-[0.6875rem] font-semibold text-primary-foreground shadow-sm",
            )}
          >
            <Glyph name="check" className="size-3.5 shrink-0" />
            Đã xác minh
          </span>
        )}

        <button
          type="button"
          onClick={onOpen}
          aria-label={`Xem nhanh ${a.name}`}
          className="absolute inset-0 z-10 hidden place-items-center bg-black/30 opacity-0 backdrop-blur-[1px] transition-opacity duration-200 group-hover:opacity-100 focus-visible:opacity-100 [@media(pointer:fine)]:grid"
        >
          <span className={cn(R_CTRL, "bg-white px-4 py-2 text-xs font-semibold text-neutral-900 shadow-lg")}>
            Xem nhanh
          </span>
        </button>

        <button
          type="button"
          onClick={onOpen}
          aria-label={`Xem nhanh ${a.name}`}
          className={cn(R_BADGE, "absolute bottom-3 right-3 z-10 bg-black/55 px-3 py-1.5 text-[0.6875rem] font-semibold text-white backdrop-blur-md [@media(pointer:fine)]:hidden")}
        >
          Xem nhanh
        </button>
      </div>

      <p className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="font-semibold text-primary">{category}</span>
        {area && (
          <span className="inline-flex items-center gap-1">
            <Glyph name="pin" className="size-3.5 shrink-0" />
            {area}
          </span>
        )}
      </p>

      <h4 className="mt-1 flex items-start justify-between gap-2 font-[family-name:var(--font-display)] text-lg font-semibold leading-snug tracking-tight">
        <Link
          href={`/luu-tru/${a.slug}`}
          className="underline-offset-4 after:absolute after:inset-0 after:content-[''] group-hover:underline"
        >
          {a.name}
        </Link>
        <Glyph
          name="forward"
          className="mt-1 size-4 shrink-0 -translate-x-1 text-primary opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
        />
      </h4>

      {a.description && (
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {a.description}
        </p>
      )}
    </article>
  );
}

