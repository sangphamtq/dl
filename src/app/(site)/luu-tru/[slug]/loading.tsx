import {
  SkeletonPage,
  DetailHeroSkeleton,
  DetailBodySkeleton,
} from "@/components/site/skeletons";

export default function Loading() {
  return (
    <SkeletonPage>
      <DetailHeroSkeleton facts={false} />
      <DetailBodySkeleton />
    </SkeletonPage>
  );
}
