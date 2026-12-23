"use client";

import { usePathname } from "next/navigation";
import { PageLoading } from "@/components/site/page-loading";
import {
  SkeletonPage,
  ListingHeroSkeleton,
  Bar,
  Block,
} from "@/components/site/skeletons";

// This boundary also covers /lich-trinh/cua-toi/* (trip editor, create form), which have no
// loading.tsx of their own — the list banner would be the wrong shape there.
export default function Loading() {
  if (usePathname() !== "/lich-trinh") return <PageLoading />;
  return (
    <SkeletonPage
      hero={
        <ListingHeroSkeleton
          title="Lịch trình"
          subtitle="Xếp sẵn từng ngày, có giờ ước tính từng chặng."
          actions={["Chọn điểm đến", "Đo chuyến"]}
        />
      }
    >
      <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-14">
        <Bar className="h-7 w-56" />
        <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i}>
              <Block className="aspect-[16/10] w-full" />
              <Bar className="mt-4 h-6 w-2/3" />
              <Bar className="mt-2 h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </SkeletonPage>
  );
}
