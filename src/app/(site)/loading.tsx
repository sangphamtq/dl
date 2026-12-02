import {
  SkeletonPage,
  Bar,
  Ctrl,
  Block,
} from "@/components/site/skeletons";

// Home only: (site) is a route group, so this boundary never covers nested routes.
export default function Loading() {
  return (
    <SkeletonPage>
      <section className="flex min-h-[min(86svh,52rem)] flex-col items-center justify-center bg-neutral-900 px-4">
        <Bar dark className="h-14 w-[min(36rem,85%)] sm:h-20" />
        <Bar dark className="mt-6 h-5 w-[min(28rem,70%)]" />
        <Ctrl dark className="mt-10 h-14 w-[min(40rem,92%)]" />
      </section>
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <Bar className="mx-auto h-7 w-[min(24rem,80%)]" />
        <div className="mt-12 grid gap-5 lg:grid-cols-2 lg:gap-6">
          <Block className="aspect-[16/10]" />
          <Block className="aspect-[16/10]" />
        </div>
      </section>
    </SkeletonPage>
  );
}
