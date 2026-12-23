"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SORTS, type SortKey } from "@/lib/spot-sort";
import { BarTab, ListingBar } from "@/components/site/listing-bar";

export function SpotControls({
  categories,
  cat,
  q,
  sort,
}: {
  categories: { value: string; label: string; count: number }[];
  cat: string | null;
  q: string;
  sort: SortKey;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [draft, setDraft] = useState(q);

  const draftRef = useRef(draft);
  draftRef.current = draft;
  useEffect(() => {
    if (draft === q) return;
    const id = setTimeout(() => {
      push({ q: draftRef.current || null, trang: null });
    }, 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, q]);

  function push(next: Record<string, string | null>) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v === null || v === "") sp.delete(k);
      else sp.set(k, v);
    }
    const qs = sp.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <ListingBar
      tabs={
        <nav aria-label="Lọc theo loại" className="flex shrink-0 items-center">
          <BarTab active={cat === null} onClick={() => push({ loai: null, trang: null })}>
            Tất cả
          </BarTab>
          {categories.map((c) => (
            <BarTab
              key={c.value}
              active={cat === c.value}
              onClick={() => push({ loai: c.value, trang: null })}
            >
              {c.label}
            </BarTab>
          ))}
        </nav>
      }
      query={draft}
      onQuery={setDraft}
      onClear={() => {
        setDraft("");
        push({ q: null, trang: null });
      }}
      placeholder="Tìm địa điểm…"
      sort={sort}
      sorts={SORTS}
      onSort={(v) => push({ "sap-xep": v === "noi-bat" ? null : v, trang: null })}
    />
  );
}
