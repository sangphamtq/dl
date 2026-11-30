export function sourceLabel(credit: string | null | undefined): string {
  return `Nguồn: ${credit?.trim() || "Sưu tầm"}`;
}
