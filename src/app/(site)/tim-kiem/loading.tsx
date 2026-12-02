import {
  SkeletonPage,
  Bar,
  Ctrl,
  CardGrid,
} from "@/components/site/skeletons";

export default function Loading() {
  return (
    <SkeletonPage>
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <Bar className="h-4 w-32" />
        <Bar className="mt-5 h-8 w-40 sm:h-9" />
        <Ctrl className="mt-5 h-12 w-full" />
        <Bar className="mt-8 h-3 w-36" />
        <CardGrid count={4} aspect="aspect-[4/3]" cols="grid-cols-2 sm:grid-cols-4" className="mt-4" />
      </div>
    </SkeletonPage>
  );
}
