// One item per non-empty line — shared by the CMS (on save) and the public page
// (on read) so `Spot.notice` and `Spot.tips` split the same way.
export function splitLines(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split("\n")
    .map((t) => t.trim())
    .filter(Boolean);
}
