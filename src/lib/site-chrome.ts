import type { HeroLayout } from "@/generated/prisma/enums";

const MAP_ROUTES = /^\/ban-do$|^\/diem-den\/[^/]+\/ban-do$/;

/** Trang điểm đến + các tab con (cùng mở đầu bằng hero ảnh); KHÔNG gồm `ban-do`. */
const PLACE_DETAIL = /^\/diem-den\/[^/]+(\/(hoat-dong|dia-diem|am-thuc|luu-tru|di-chuyen|cong-dong))?$/;

export function isMapRoute(pathname: string): boolean {
  return MAP_ROUTES.test(pathname);
}

/**
 * Header site: `overlay` = trong suốt đè lên hero ảnh (đậm lại khi cuộn); còn lại = thanh TRẮNG dính trên đầu.
 * Trang lịch trình (soạn · mẫu · chia sẻ) cũng là thanh trắng dính như mọi trang — bản "chìm vào đầu trang" đã bỏ (biên
 * tập: "header đang chìm"). Mọi thứ dính bên dưới ở trang đó lùi đúng `h-14` của header (`lg:top-14`).
 */
export function chromeFor(pathname: string, heroLayout: HeroLayout): { overlay: boolean } {
  const overlay =
    pathname === "/" ||
    pathname === "/diem-den" ||
    pathname === "/dia-diem" ||
    pathname === "/lich-trinh" ||
    (PLACE_DETAIL.test(pathname) && heroLayout !== "classic");
  return { overlay };
}
