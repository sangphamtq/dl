import {
  SkeletonPage,
  ListingHeroSkeleton,
  ListingBarSkeleton,
  Bar,
  Block,
  Ctrl,
} from "@/components/site/skeletons";
import { H_SECTION } from "@/lib/type";
import { cn } from "@/lib/utils";

// Mirrors DestinationFilter: pt-6 → sticky bar (h-12) → mt-10 → region h2 → mb-5 → rail of
// 3:2 cards (same basis as the real Rail) → mt-8 province chips. Change one, change both.
export default function Loading() {
  return (
    <SkeletonPage
      hero={
        <ListingHeroSkeleton
          title="Việt Nam"
          subtitle="Mỗi vùng đất, một hành trình để nhớ."
          actions={["Xem 00 địa điểm", "Mở bản đồ"]}
        />
      }
    >
      <div className="mx-auto w-full max-w-7xl overflow-hidden px-4 pb-16 pt-6 sm:px-6 sm:pb-24">
        <ListingBarSkeleton tabs={[32, 44, 36]} />

        <div className="mt-10">
          <div className="mb-5 flex items-end justify-between gap-6">
            <p className={cn(H_SECTION, "text-transparent")}>
              <span className="rounded-[3px] bg-muted">Miền Bắc</span>
            </p>
            <div className="hidden items-center gap-5 sm:flex">
              <Bar className="h-2.5 w-16" />
              <Bar className="h-[2px] w-20" />
              <Ctrl className="h-9 w-[4.5rem]" />
            </div>
          </div>
          <div className="overflow-hidden">
          <div className="-ml-4 flex">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="shrink-0 basis-[86%] pl-4 sm:basis-[60%] lg:basis-[44%] xl:basis-[27rem]"
              >
                <Block className="aspect-[3/2]" />
              </div>
            ))}
          </div>
          </div>
          <div className="mt-8">
            <Bar className="h-2.5 w-16" />
            <div className="mt-3 flex gap-2">
              <Ctrl className="h-9 w-24" />
              <Ctrl className="h-9 w-28" />
              <Ctrl className="h-9 w-20" />
            </div>
          </div>
        </div>
      </div>
    </SkeletonPage>
  );
}
