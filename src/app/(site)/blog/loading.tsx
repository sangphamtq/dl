import {
  SkeletonPage,
  Bar,
  Block,
  Chips,
  CardGrid,
} from "@/components/site/skeletons";

export default function Loading() {
  return (
    <SkeletonPage>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <Bar className="mt-6 h-4 w-36" />
        <Bar className="mt-6 h-10 w-[min(36rem,90%)] sm:h-12" />
        <Bar className="mt-3 h-10 w-[min(24rem,70%)] sm:h-12" />
        <Bar className="mt-5 h-5 w-[min(40rem,95%)]" />
      </div>
      <div className="mx-auto mt-9 w-full max-w-7xl px-4 pb-16 sm:px-6">
        <Chips widths={[112, 92, 104, 84, 84, 96]} />
        <div className="mt-12 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Block className="aspect-[16/10]" />
          <div className="space-y-5">
            <Block className="h-28" />
            <Block className="h-28" />
          </div>
        </div>
        <CardGrid count={3} className="mt-12" />
      </div>
    </SkeletonPage>
  );
}
