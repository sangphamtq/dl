"use client";

import { usePathname } from "next/navigation";
import TabContentLoading from "./(tabs)/loading";
import { useHeroLayout } from "@/components/site/hero-layout-context";
import {
  SkeletonPage,
  Bar,
  Block,
  Ctrl,
  DetailHeroSkeleton,
  NavBarSkeleton,
  CardGrid,
} from "@/components/site/skeletons";

// The async (tabs) layout suspends ABOVE (tabs)/loading.tsx, so entering a tab from outside
// lands here: draw the tab shape (breadcrumb, tab bar, tab body), not the overview hero.
export default function Loading() {
  const depth = usePathname().split("/").filter(Boolean).length;
  const layout = useHeroLayout();
  if (depth > 2) {
    return (
      <SkeletonPage>
        <div className="mx-auto w-full max-w-7xl px-4 pb-3 pt-5 sm:px-6">
          <Bar className="h-4 w-28 sm:w-72" />
        </div>
        <NavBarSkeleton items={[84, 80, 92, 76, 84]} />
        <TabContentLoading />
      </SkeletonPage>
    );
  }

  // Photo heroes (center/cover) are dark and the header overlays them ⇒ `hero` keeps it
  // transparent. `classic` is a light hero under a solid header.
  const photo = layout !== "classic";
  return (
    <SkeletonPage hero={photo ? <PhotoHeroSkeleton cover={layout === "cover"} /> : undefined}>
      {!photo && <DetailHeroSkeleton weather />}
      <NavBarSkeleton items={[84, 80, 92, 76, 84]} />
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <Bar className="h-8 w-64" />
        <CardGrid count={3} className="mt-7" />
      </div>
    </SkeletonPage>
  );
}

// Mirrors PlaceHeroCanvas: `center` = name centred, tiles below; `cover` = name bottom-left, photo index bottom-right.
// Both carry the HeroWeather card slot (most destinations have coordinates).
function PhotoHeroSkeleton({ cover }: { cover: boolean }) {
  return (
    <section className="bg-[#1d2420]">
      <div className="mx-auto flex max-w-7xl flex-col px-4 pb-12 pt-4 sm:px-6 sm:pb-16 lg:pb-20 lg:pt-[4.75rem]">
        <div className="flex items-center justify-between gap-3">
          <Bar dark className="h-4 w-28 sm:w-56" />
          <div className="flex gap-1.5 sm:gap-2">
            <Block dark className="h-10 w-28 sm:w-36" />
            <Block dark className="h-10 w-10 sm:w-40" />
            <Block dark className="h-10 w-10" />
          </div>
        </div>
        {cover ? (
          <div className="flex flex-col gap-8 pt-20 sm:pt-28 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:pt-28">
            <div className="lg:w-[38rem]">
              <Bar dark className="h-14 w-[min(26rem,80%)] sm:h-20" />
              <Bar dark className="mt-5 h-5 w-[min(30rem,90%)]" />
              <div className="mt-7 flex gap-6">
                <Bar dark className="h-5 w-24" />
                <Bar dark className="h-5 w-20" />
                <Bar dark className="h-5 w-32" />
              </div>
            </div>
            <div className="w-full lg:w-[21rem]">
              <div className="hidden lg:block">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 py-2">
                    <Block dark className="h-9 w-12" />
                    <Bar dark className="h-4 w-36" />
                  </div>
                ))}
              </div>
              <Bar dark className="h-[3px] w-full lg:hidden" />
              <div className="mt-3 flex justify-end">
                <Ctrl dark className="h-9 w-32" />
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center pb-8 pt-10 sm:pt-14">
              <Bar dark className="h-16 w-[min(34rem,80%)] sm:h-24" />
              <Bar dark className="mt-8 h-6 w-[min(30rem,70%)]" />
              <div className="mt-10 flex gap-10">
                <Ctrl dark className="h-12 w-20" />
                <Ctrl dark className="h-12 w-20" />
              </div>
              <Block dark className="mt-6 h-12 w-[min(16rem,100%)] sm:mt-8" />
            </div>
            <div className="flex justify-center gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Block key={i} dark className="aspect-[3/4] w-14 sm:w-24" />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
