import {
  SkeletonPage,
  Bar,
  Block,
  Lines,
} from "@/components/site/skeletons";

// Trip view (template and shared link): dark cover card, then the day column.
export default function Loading() {
  return (
    <SkeletonPage>
      <div className="mx-auto w-full max-w-[90rem] px-4 pt-5 sm:px-6 sm:pt-8">
        <Bar className="mb-4 h-4 w-52" />
        <div className="rounded-[10px] bg-[#1d2420] px-4 pb-9 pt-12 sm:px-6 sm:pb-11 sm:pt-16 lg:px-8">
          <Bar dark className="h-3 w-32" />
          <Bar dark className="mt-3 h-12 w-[min(32rem,85%)] sm:h-16" />
          <Bar dark className="mt-5 h-5 w-[min(36rem,90%)]" />
        </div>
      </div>
      <div className="mx-auto grid w-full max-w-[90rem] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {Array.from({ length: 2 }).map((_, d) => (
            <div key={d}>
              <Bar className="h-6 w-40" />
              <div className="mt-4 space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <Block className="size-16 shrink-0" />
                    <Lines widths={["w-1/2", "w-1/3"]} className="flex-1 pt-2" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <Block className="hidden min-h-[28rem] lg:block" />
      </div>
    </SkeletonPage>
  );
}
