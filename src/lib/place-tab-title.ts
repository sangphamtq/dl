// Shared by the hero (client, reads the URL) and tab metadata — keep it out of "use client".
const TITLES: Record<string, (name: string) => string> = {
  "dia-diem": (n) => `Đi đâu ở ${n}`,
  "hoat-dong": (n) => `Chơi gì ở ${n}`,
  "am-thuc": (n) => `Ăn uống ở ${n}`,
  "luu-tru": (n) => `Ở đâu tại ${n}`,
};

/** The tab's "task + place" heading, shown as the hero's h1 on that tab. `null` ⇒ use the place
 *  name (overview; `di-chuyen` is an article with its own title). */
export function placeTabTitle(pathname: string, placeName: string): string | null {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length < 3) return null;
  return TITLES[parts[2]]?.(placeName) ?? null;
}
