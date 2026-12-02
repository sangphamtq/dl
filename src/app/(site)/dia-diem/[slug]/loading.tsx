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
      <NavBarSkeleton items={[72, 80, 96, 88, 84]} />
      <DetailBodySkeleton />
    </SkeletonPage>
  );
}
