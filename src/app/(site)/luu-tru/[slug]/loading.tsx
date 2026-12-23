import {
  SkeletonPage,
  DetailHeroSkeleton,
  NavBarSkeleton,
  DetailBodySkeleton,
} from "@/components/site/skeletons";

export default function Loading() {
  return (
    <SkeletonPage>
      <DetailHeroSkeleton />
      <NavBarSkeleton items={[72, 104, 88, 64]} />
      <DetailBodySkeleton />
    </SkeletonPage>
  );
}
