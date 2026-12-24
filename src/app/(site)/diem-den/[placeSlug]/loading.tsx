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
} from "@/components/site/skeletons";

// The async (tabs) layout suspends ABOVE (tabs)/loading.tsx, so entering the page or a tab
// from outside lands here. The hero sits in that layout: full on the overview, compact on tabs.
export default function Loading() {
  const depth = usePathname().split("/").filter(Boolean).length;
  const layout = useHeroLayout();
  const compact = depth > 2;

  // Photo heroes (center/cover) are dark and the header overlays them ⇒ `hero` keeps it
  // transparent. `classic` is a light hero under a solid header.
  const photo = layout !== "classic";
  return (
    <SkeletonPage
      hero={photo ? <PhotoHeroSkeleton cover={layout === "cover"} compact={compact} /> : undefined}
    >
      {!photo && <DetailHeroSkeleton weather={!compact} />}
      <NavBarSkeleton items={[84, 80, 92, 76, 84]} />
      <TabContentLoading />
    </SkeletonPage>
  );
}

// Mirrors PlaceHeroCanvas: `center` = name centred, tiles below; `cover` = name bottom-left, photo index bottom-right.
// Both carry the HeroWeather card slot (most destinations have coordinates).
function PhotoHeroSkeleton({ cover, compact }: { cover: boolean; compact: boolean }) {
  return (
    <section className="bg-[#1d2420]">
      <div className={`mx-auto flex max-w-7xl flex-col px-4 pt-4 sm:px-6 lg:pt-[4.75rem] ${compact ? (cover ? "pb-6 sm:pb-8" : "pb-8 sm:pb-10") : cover ? "pb-8 sm:pb-10 lg:pb-12" : "pb-12 sm:pb-16 lg:pb-20"}`}>
        <div className="flex items-center justify-between gap-3">
          <Bar dark className="h-4 w-28 sm:w-56" />
          <div className="flex gap-1.5 sm:gap-2">
            <Block dark className="h-10 w-28 sm:w-36" />
            <Block dark className="h-10 w-10 sm:w-40" />
            <Block dark className="h-10 w-10" />
          </div>
        </div>
        {compact ? (
          <div className={`flex flex-col pt-6 sm:pt-8 ${cover ? "" : "items-center"}`}>
            <Bar dark className="h-9 w-[min(26rem,85%)] sm:h-12 lg:h-14" />
            <div className="mt-6 flex gap-6 sm:mt-7">
              <Bar dark className="h-5 w-24" />
              <Bar dark className="h-5 w-20" />
              <Bar dark className="h-5 w-32" />
            </div>
          </div>
        ) : cover ? (
          <div className="flex flex-col gap-8 pt-12 sm:pt-16 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:pt-12">
            <div className="lg:w-[38rem]">
              <Bar dark className="h-11 w-[min(24rem,80%)] sm:h-16 lg:h-20" />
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
                  <div key={i} className="flex items-center gap-3 py-1.5">
                    <Block dark className="h-8 w-11" />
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
