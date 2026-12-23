import {
  SkeletonPage,
  ListingHeroSkeleton,
  ListingBarSkeleton,
  Bar,
  Block,
} from "@/components/site/skeletons";

// Mirrors /dia-diem: pt-6 → ListingBar → mt-8 count line → mt-4 grid of 3:2 SpotCards
// (1 / sm:2 / lg:3 columns, gap-4). Change the page, change this.
export default function Loading() {
  return (
    <SkeletonPage
      hero={
        <ListingHeroSkeleton
          title="Địa điểm"
          subtitle="Những chỗ đáng dừng chân trên đường đi."
          actions={["Xem 0 điểm đến", "Mở bản đồ"]}
        />
      }
    >
      <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pb-24">
        <ListingBarSkeleton tabs={[44, 36, 104, 28, 32, 20, 72, 28, 72, 72, 32]} />
        <div className="mt-8 flex h-3.5 items-center gap-5">
          <Bar className="h-2.5 w-20" />
          <Bar className="h-2.5 w-14" />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Block key={i} className="aspect-[3/2]" />
          ))}
        </div>
      </div>
    </SkeletonPage>
  );
}
