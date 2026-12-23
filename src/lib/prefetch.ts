// Dynamic list pages (searchParams / session) only prefetch up to their loading.tsx by
// default, so every hop between them flashes the skeleton. Prefetching the full payload
// makes the hop instant. Keep this to light pages — never /ban-do (heavy map payload).
const FULL_PREFETCH = new Set(["/diem-den", "/dia-diem", "/lich-trinh"]);

export function prefetchFor(href: string): true | undefined {
  return FULL_PREFETCH.has(href) ? true : undefined;
}
