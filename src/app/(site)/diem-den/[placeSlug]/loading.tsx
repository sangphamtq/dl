"use client";

import { usePathname } from "next/navigation";
import TabContentLoading from "./(tabs)/loading";
import {
  SkeletonPage,
  Bar,
  Ctrl,
  Block,
  NavBarSkeleton,
  CardGrid,
} from "@/components/site/skeletons";

// The async (tabs) layout suspends ABOVE (tabs)/loading.tsx, so entering a tab from outside
// lands here: draw the tab shape (breadcrumb, tab bar, tab body), not the overview hero.
export default function Loading() {
  const depth = usePathname().split("/").filter(Boolean).length;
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

  // Overview: full-bleed photo hero with the name centred, then the tab bar.
  return (
    <SkeletonPage>
      <section className="bg-[#1d2420]">
        <div className="mx-auto flex min-h-[32rem] max-w-7xl flex-col px-4 pb-12 pt-4 sm:px-6 lg:min-h-[38rem] lg:pt-[5.25rem]">
          <div className="flex items-center justify-between gap-3">
            <Bar dark className="h-4 w-28 sm:w-56" />
            <div className="flex gap-1.5 sm:gap-2">
              <Block dark className="h-10 w-28 sm:w-36" />
              <Block dark className="h-10 w-10 sm:w-40" />
              <Block dark className="h-10 w-10" />
            </div>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center py-10">
            <Bar dark className="h-16 w-[min(34rem,80%)] sm:h-24" />
            <Bar dark className="mt-8 h-6 w-[min(30rem,70%)]" />
            <div className="mt-10 flex gap-10">
              <Ctrl dark className="h-12 w-20" />
              <Ctrl dark className="h-12 w-20" />
            </div>
          </div>
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Block key={i} dark className="aspect-[3/4] w-14 sm:w-24" />
            ))}
          </div>
        </div>
      </section>
      <NavBarSkeleton items={[84, 80, 92, 76, 84]} />
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <Bar className="h-8 w-64" />
        <CardGrid count={3} className="mt-7" />
      </div>
    </SkeletonPage>
  );
}
