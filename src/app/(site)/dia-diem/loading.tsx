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
        <Chips widths={[64, 92, 84, 78, 96]} className="mt-4" />
        <CardGrid count={6} meta className="mt-8" />
      </div>
    </SkeletonPage>
  );
}
