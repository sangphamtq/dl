import {
  SkeletonPage,
  Bar,
  Block,
  Ctrl,
} from "@/components/site/skeletons";

// Map pages: list panel on the left (below the map on mobile), map filling the rest.
export default function Loading() {
  return (
    <SkeletonPage className="h-dvh lg:h-[calc(100dvh-3.5rem)] lg:flex-row">
      <div className="order-2 flex flex-col gap-4 border-t border-border/60 p-4 lg:order-1 lg:w-[26rem] lg:border-r lg:border-t-0 lg:p-5">
        <Bar className="h-4 w-40" />
        <Bar className="hidden h-8 w-48 lg:block" />
        <Ctrl className="h-10 w-full" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <Block className="aspect-[4/3] w-28 shrink-0" />
            <div className="flex-1 space-y-2 pt-1">
              <Bar className="h-3 w-1/3" />
              <Bar className="h-5 w-3/4" />
            </div>
          </div>
        ))}
      </div>
      <div className="order-1 min-h-[45vh] flex-1 bg-muted/70 lg:order-2" />
    </SkeletonPage>
  );
}
