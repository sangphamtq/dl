import {
  SkeletonPage,
  PhotoBannerSkeleton,
  Chips,
  CardGrid,
} from "@/components/site/skeletons";

export default function Loading() {
  return (
    <SkeletonPage>
      <PhotoBannerSkeleton />
      <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pb-24">
        <Chips widths={[72, 96, 88, 104]} className="mt-4" />
        <CardGrid count={6} aspect="aspect-[4/5]" cols="grid-cols-2 lg:grid-cols-3" className="mt-8" />
      </div>
    </SkeletonPage>
  );
}
