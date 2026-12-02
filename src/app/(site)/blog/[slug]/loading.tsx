import {
  SkeletonPage,
  Bar,
  Block,
  Lines,
} from "@/components/site/skeletons";

// Article page sits on its own paper colour (#f6f5f2), so the skeleton does too.
export default function Loading() {
  return (
    <SkeletonPage className="bg-[#f6f5f2] dark:bg-neutral-950">
      <div className="mx-auto flex w-full max-w-[81.25rem] flex-col gap-10 px-4 py-8 sm:px-6 sm:py-10 lg:flex-row lg:justify-between lg:gap-16 lg:px-8 lg:py-12">
        <div className="w-full min-w-0 lg:w-[52.25rem]">
          <Bar className="h-4 w-56" />
          <Bar className="mt-6 h-10 w-full sm:h-12" />
          <Bar className="mt-3 h-10 w-2/3 sm:h-12" />
          <Bar className="mt-5 h-4 w-48" />
          <Block className="mt-8 aspect-[16/9] w-full" />
          <Lines widths={["w-full", "w-full", "w-11/12", "w-full", "w-3/4"]} className="mt-8" />
          <Bar className="mt-10 h-7 w-64" />
          <Lines widths={["w-full", "w-10/12", "w-full", "w-2/3"]} className="mt-5" />
        </div>
        <div className="hidden w-[20rem] shrink-0 lg:block">
          <Block className="h-72" />
        </div>
      </div>
    </SkeletonPage>
  );
}
