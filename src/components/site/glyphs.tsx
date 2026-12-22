export type GlyphName =
  | "photos"
  | "pin"
  | "gate"
  | "ticket"
  | "sunrise"
  | "warn"
  | "check"
  | "tick"
  | "search"
  | "grid"
  | "rows"
  | "back"
  | "sparkle"
  | "route"
  | "clock"
  | "refresh"
  | "pencil"
  | "pushpin"
  | "panel-left"
  | "panel-right"
  | "calendar"
  | "eye"
  | "bowl"
  | "bed"
  | "forward"
  | "close"
  | "plus"
  | "phone"
  | "globe"
  | "navigation"
  | "external"
  | "expand"
  | "chevron-down"
  | "shield"
  | "wallet"
  | "message"
  | "link"
  | "chef"
  | "sliders"
  | "download"
  | "car"
  | "bus"
  | "train"
  | "plane"
  | "boat"
  | "two-wheel"
  | "walk"
  | "note"
  | "bag"
  | "people"
  | "person"
  | "mountain"
  | "compass"
  | "more"
  | "info"
  | "grip"
  | "trash"
  | "heart"
  | "sun"
  | "cloud-sun"
  | "cloud"
  | "fog"
  | "rain"
  | "storm"
  | "moon"
  | "cloud-moon";

const SHAPES: Record<GlyphName, React.ReactNode> = {
  moon: <path d="M19.2 14.4A7.6 7.6 0 1 1 9.6 4.8a6 6 0 0 0 9.6 9.6Z" />,
  "cloud-moon": (
    <>
      <path d="M4.9 11.3A4.4 4.4 0 0 1 8.4 3.4a3.4 3.4 0 0 0 4.2 4.4" />
      <path d="M8.4 20.2h9.4a3.4 3.4 0 0 0 .5-6.77 5 5 0 0 0-9.7 1.1 2.85 2.85 0 0 0-.2 5.67Z" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v1.8" />
      <path d="M12 19.2V21" />
      <path d="M3 12h1.8" />
      <path d="M19.2 12H21" />
      <path d="m5.6 5.6 1.3 1.3" />
      <path d="m17.1 17.1 1.3 1.3" />
      <path d="m5.6 18.4 1.3-1.3" />
      <path d="m17.1 6.9 1.3-1.3" />
    </>
  ),
  "cloud-sun": (
    <>
      <path d="M5.5 11.4a3.6 3.6 0 1 1 6.2-3.6" />
      <path d="M8.6 2.6v1.4" />
      <path d="M2.6 8.6H4" />
      <path d="m4.4 4.4 1 1" />
      <path d="m12.8 4.4-1 1" />
      <path d="M8.4 20.2h9.4a3.4 3.4 0 0 0 .5-6.77 5 5 0 0 0-9.7 1.1 2.85 2.85 0 0 0-.2 5.67Z" />
    </>
  ),
  cloud: <path d="M7 17.6h10.4a3.8 3.8 0 0 0 .5-7.57 5.8 5.8 0 0 0-11.1 1.3A3.15 3.15 0 0 0 7 17.6Z" />,
  fog: (
    <>
      <path d="M7.4 14.6h9.8a3.6 3.6 0 0 0 .5-7.17A5.4 5.4 0 0 0 7.3 8.6a3 3 0 0 0 .1 6Z" />
      <path d="M4.6 17.8h14.8" />
      <path d="M7.4 20.8h9.2" />
    </>
  ),
  rain: (
    <>
      <path d="M7.4 14.6h9.8a3.6 3.6 0 0 0 .5-7.17A5.4 5.4 0 0 0 7.3 8.6a3 3 0 0 0 .1 6Z" />
      <path d="m8.6 17.4-.9 2.6" />
      <path d="m12.4 17.4-.9 2.6" />
      <path d="m16.2 17.4-.9 2.6" />
    </>
  ),
  storm: (
    <>
      <path d="M7.4 14.6h9.8a3.6 3.6 0 0 0 .5-7.17A5.4 5.4 0 0 0 7.3 8.6a3 3 0 0 0 .1 6Z" />
      <path d="m12.6 16.2-2 3.2h3l-2 3.2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 20.6 6.6 14.2a6.6 6.6 0 1 1 10.8 0L12 20.6Z" />
      <circle cx="12" cy="10.3" r="2.6" />
    </>
  ),
  gate: (
    <>
      <path d="M3.6 6.2h16.8" />
      <path d="M7.2 9.8h9.6" />
      <path d="M6.2 20.4V6.2" />
      <path d="M17.8 20.4V6.2" />
    </>
  ),
  ticket: (
    <path d="M3.8 9.6V7.8a1.8 1.8 0 0 1 1.8-1.8h12.8a1.8 1.8 0 0 1 1.8 1.8v1.8a2.4 2.4 0 0 0 0 4.8v1.8a1.8 1.8 0 0 1-1.8 1.8H5.6a1.8 1.8 0 0 1-1.8-1.8v-1.8a2.4 2.4 0 0 0 0-4.8Z" />
  ),
  sunrise: (
    <>
      <path d="M2.8 20h18.4" />
      <path d="M5.4 20a6.6 6.6 0 0 1 13.2 0" />
      <path d="M12 3.6v3" />
      <path d="m5.4 8 1.9 1.9" />
      <path d="m18.6 8-1.9 1.9" />
    </>
  ),
  warn: (
    <>
      <path d="M12 4.4 21.2 19.6H2.8L12 4.4Z" />
      <path d="M12 10.4v3.4" />
      <path d="M12 16.5h.01" />
    </>
  ),
  // Dấu tick trong vòng tròn = "khách xác nhận". Cố ý KHÔNG dùng ngón cái giơ
  // lên (vẽ bằng đường thẳng + cung thì ra một nắm tay không đọc được ở 14px)
  // và cũng không dùng trái tim — chỉ số này là "đáng đi", gồm cả những người
  // chấm "đáng đi một lần", trái tim sẽ nói quá.
  check: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="m8.2 12.2 2.6 2.6 5-5.4" />
    </>
  ),
  tick: <path d="M5.4 12.6 9.9 17.1 18.6 7.4" />,
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.6" />
      <path d="m15.6 15.6 4.8 4.8" />
    </>
  ),
  grid: (
    <>
      <rect x="3.8" y="3.8" width="7.2" height="7.2" rx="1.8" />
      <rect x="13" y="3.8" width="7.2" height="7.2" rx="1.8" />
      <rect x="3.8" y="13" width="7.2" height="7.2" rx="1.8" />
      <rect x="13" y="13" width="7.2" height="7.2" rx="1.8" />
    </>
  ),
  photos: (
    <>
      <rect x="3.6" y="7.2" width="13.2" height="13.2" rx="2" />
      <path d="M7.2 3.6h11.2a2 2 0 0 1 2 2v11.2" />
      <path d="m3.6 17.4 4.2-4.2 3 3 2-2 4 4" />
      <circle cx="12.6" cy="11" r="1.2" />
    </>
  ),
  back: <path d="M14.8 5.2 8 12l6.8 6.8" />,
  sparkle: (
    <>
      <path d="M10.6 5.2A9.2 9.2 0 0 0 18.6 13.2 9.2 9.2 0 0 0 10.6 21.2 9.2 9.2 0 0 0 2.6 13.2 9.2 9.2 0 0 0 10.6 5.2Z" />
      <path d="M18.6 2.8A3.3 3.3 0 0 0 21.4 5.6 3.3 3.3 0 0 0 18.6 8.4 3.3 3.3 0 0 0 15.8 5.6 3.3 3.3 0 0 0 18.6 2.8Z" />
    </>
  ),
  route: (
    <>
      <circle cx="6.4" cy="6.5" r="2.3" />
      <circle cx="17.6" cy="17.5" r="2.3" />
      <path d="M8.7 6.5h3.1a2.75 2.75 0 0 1 0 5.5h-1.7a2.75 2.75 0 0 0 0 5.5h5.2" />
    </>
  ),
  pencil: (
    <>
      <path d="M5 19l.9-3.8 9.6-9.6a1.9 1.9 0 0 1 2.7 0l.2.2a1.9 1.9 0 0 1 0 2.7l-9.6 9.6L5 19Z" />
      <path d="M13.8 7.3l2.9 2.9" />
    </>
  ),
  // Ghim (đinh ghim), KHÁC `pin` — `pin` là chấm bản đồ, nghĩa là một NƠI.
  pushpin: (
    <>
      <path d="M9 4h6" />
      <path d="M10 4v5.5L7 13h10l-3-3.5V4" />
      <path d="M12 13v7" />
    </>
  ),
  refresh: (
    <>
      <path d="M19.6 12a7.6 7.6 0 1 1-2.2-5.4" />
      <path d="M17.8 3v3.8H14" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M12 7.2V12l3.4 2" />
    </>
  ),
  calendar: (
    <>
      <path d="M5.8 6h12.4a1.8 1.8 0 0 1 1.8 1.8v11a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 18.8v-11A1.8 1.8 0 0 1 5.8 6Z" />
      <path d="M4 10.2h16" />
      <path d="M8.4 3.6v3.2" />
      <path d="M15.6 3.6v3.2" />
    </>
  ),
  eye: (
    <>
      <path d="M2.6 12S6.2 5.8 12 5.8 21.4 12 21.4 12 17.8 18.2 12 18.2 2.6 12 2.6 12Z" />
      <circle cx="12" cy="12" r="2.9" />
    </>
  ),
  bowl: (
    <>
      <path d="M3.4 12.2h17.2a8.6 8.6 0 0 1-17.2 0Z" />
      <path d="m9.1 9.8 7.9-5.4" />
      <path d="m12 10.9 7.9-5.4" />
    </>
  ),
  bed: (
    <>
      <path d="M3.4 4.6v15.4" />
      <path d="M3.4 9.4h14.9a2.3 2.3 0 0 1 2.3 2.3V20" />
      <path d="M3.4 16.3h17.2" />
      <path d="M7.6 9.4v6.9" />
    </>
  ),
  forward: <path d="M9.2 5.2 16 12l-6.8 6.8" />,
  close: (
    <>
      <path d="M6.2 6.2 17.8 17.8" />
      <path d="M17.8 6.2 6.2 17.8" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5.4v13.2" />
      <path d="M5.4 12h13.2" />
    </>
  ),
  phone: (
    <path d="M7.4 3.8h3l1.6 4-2 1.2a12 12 0 0 0 5 5l1.2-2 4 1.6v3a1.8 1.8 0 0 1-1.8 1.8A15.6 15.6 0 0 1 5.6 5.6 1.8 1.8 0 0 1 7.4 3.8Z" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M3.6 12h16.8" />
      <path d="M12 3.6a9.6 9.6 0 0 1 0 16.8 9.6 9.6 0 0 1 0-16.8Z" />
    </>
  ),
  navigation: <path d="M20.4 3.6 3.6 10.8l7.2 2.4 2.4 7.2Z" />,
  external: (
    <>
      <path d="M13.8 4.4h5.8v5.8" />
      <path d="M19.6 4.4 11.6 12.4" />
      <path d="M17.8 13.6v4.2a1.8 1.8 0 0 1-1.8 1.8H6.2a1.8 1.8 0 0 1-1.8-1.8V8a1.8 1.8 0 0 1 1.8-1.8h4.2" />
    </>
  ),
  expand: (
    <>
      <path d="M9.4 4.4H4.4v5" />
      <path d="M14.6 4.4h5v5" />
      <path d="M14.6 19.6h5v-5" />
      <path d="M9.4 19.6h-5v-5" />
    </>
  ),
  "chevron-down": <path d="M5.2 9.2 12 16l6.8-6.8" />,
  sliders: (
    <>
      <path d="M3.6 8.4h16.8" />
      <path d="M3.6 15.6h16.8" />
      <circle cx="9" cy="8.4" r="2.3" />
      <circle cx="15.4" cy="15.6" r="2.3" />
    </>
  ),
  download: (
    <>
      <path d="M12 4.2v10" />
      <path d="M8.2 10.6 12 14.2l3.8-3.6" />
      <path d="M4.8 16.2v2.2a1.4 1.4 0 0 0 1.4 1.4h11.6a1.4 1.4 0 0 0 1.4-1.4v-2.2" />
    </>
  ),
  shield: (
    <path d="M12 3.4 4.8 6.2v5.6c0 4.3 2.9 7.5 7.2 8.8 4.3-1.3 7.2-4.5 7.2-8.8V6.2L12 3.4Z" />
  ),
  wallet: (
    <>
      <path d="M4.2 8.4h13.6a2 2 0 0 1 2 2v7.4a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V8.4Z" />
      <path d="M4.2 8.4V6.8a1.8 1.8 0 0 1 1.8-1.8h9.4" />
      <circle cx="16" cy="14.1" r="1.1" />
    </>
  ),
  heart: (
    <path d="M12 19.4 5 12.5a4.25 4.25 0 0 1 6-6l1 1 1-1a4.25 4.25 0 0 1 6 6l-7 6.9Z" />
  ),
  message: (
    <path d="M3 12.6V8.2a3.6 3.6 0 0 1 3.6-3.6h10.8A3.6 3.6 0 0 1 21 8.2v4.4a3.6 3.6 0 0 1-3.6 3.6h-6L6.9 20.05a.6.6 0 0 1-.99-.52l.69-3.33A3.6 3.6 0 0 1 3 12.6Z" />
  ),
  link: (
    <>
      <path d="M10.4 13.6a3.6 3.6 0 0 0 5.4.4l2.4-2.4a3.6 3.6 0 0 0-5.1-5.1l-1.4 1.4" />
      <path d="M13.6 10.4a3.6 3.6 0 0 0-5.4-.4l-2.4 2.4a3.6 3.6 0 0 0 5.1 5.1l1.4-1.4" />
    </>
  ),
  chef: (
    <>
      <path d="M7.6 12.4a3.8 3.8 0 1 1 1.2-7.4 3.6 3.6 0 0 1 6.4 0 3.8 3.8 0 1 1 1.2 7.4" />
      <path d="M7.6 12.4h8.8v5.8a1.8 1.8 0 0 1-1.8 1.8H9.4a1.8 1.8 0 0 1-1.8-1.8v-5.8Z" />
    </>
  ),
  car: (
    <>
      <path d="M5.2 14.2 6.9 9.4a2.2 2.2 0 0 1 2.1-1.5h6a2.2 2.2 0 0 1 2.1 1.5l1.7 4.8" />
      <path d="M4.8 14.2h14.4a1.6 1.6 0 0 1 1.6 1.6v2.4H3.2v-2.4a1.6 1.6 0 0 1 1.6-1.6Z" />
      <circle cx="7.4" cy="18.2" r="1.6" />
      <circle cx="16.6" cy="18.2" r="1.6" />
    </>
  ),
  bus: (
    <>
      <path d="M6 3.8h12a2 2 0 0 1 2 2v9.8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5.8a2 2 0 0 1 2-2Z" />
      <path d="M4 10.4h16" />
      <circle cx="7.6" cy="19.4" r="1.5" />
      <circle cx="16.4" cy="19.4" r="1.5" />
    </>
  ),
  train: (
    <>
      <path d="M7.4 3.8h9.2a2.2 2.2 0 0 1 2.2 2.2v8.6a2.2 2.2 0 0 1-2.2 2.2H7.4a2.2 2.2 0 0 1-2.2-2.2V6a2.2 2.2 0 0 1 2.2-2.2Z" />
      <path d="M5.2 10.2h13.6" />
      <path d="m7.8 16.8-2 3.4" />
      <path d="m16.2 16.8 2 3.4" />
    </>
  ),
  plane: (
    <path d="M10.4 3.6a1.6 1.6 0 0 1 3.2 0v5.2l7.2 4v2.4l-7.2-2.2v4.2l2.4 1.8v1.6l-4-1.2-4 1.2v-1.6l2.4-1.8v-4.2L3.2 15.2v-2.4l7.2-4V3.6Z" />
  ),
  boat: (
    <>
      <path d="M3.4 15.6h17.2a8.8 8.8 0 0 1-17.2 0Z" />
      <path d="M12 14V3.4" />
      <path d="M12 5.6 18 13.2h-6V5.6Z" />
    </>
  ),
  "two-wheel": (
    <>
      <circle cx="5.8" cy="16.6" r="3.4" />
      <circle cx="18.2" cy="16.6" r="3.4" />
      <path d="M5.8 16.6h5l4-7.2" />
      <path d="M18.2 16.6 15 9.4h-2.6" />
      <path d="M9 9.4h3.4" />
    </>
  ),
  walk: (
    <>
      <circle cx="13.2" cy="4.9" r="2.1" />
      <path d="M12.6 8.2 10.9 13.4l3 2.9.6 4.9" />
      <path d="m10.9 13.4-2.6 3.3-.9 3.5" />
      <path d="m12.2 9.6 3.4 1.9" />
    </>
  ),
  // Thu gọn / mở rộng một CỘT: khung + vạch ngăn ở phía cột đó (cùng quy ước VS Code, Notion, macOS).
  // Mũi tên trần đọc ra "đi tới / quay lại", không phải "ẩn / hiện cột".
  "panel-left": (
    <>
      <rect x="3.6" y="4.6" width="16.8" height="14.8" rx="2.2" />
      <path d="M9.4 4.6v14.8" />
    </>
  ),
  "panel-right": (
    <>
      <rect x="3.6" y="4.6" width="16.8" height="14.8" rx="2.2" />
      <path d="M14.6 4.6v14.8" />
    </>
  ),
  rows: (
    <>
      <rect x="3.4" y="4.6" width="5" height="5" rx="1.4" />
      <rect x="3.4" y="14.4" width="5" height="5" rx="1.4" />
      <path d="M11.6 6.2h9" />
      <path d="M11.6 9.4h6" />
      <path d="M11.6 16h9" />
      <path d="M11.6 19.2h6" />
    </>
  ),
  note: (
    <>
      <path d="M6.6 3.8h10.8a1.8 1.8 0 0 1 1.8 1.8v12.8a1.8 1.8 0 0 1-1.8 1.8H6.6a1.8 1.8 0 0 1-1.8-1.8V5.6a1.8 1.8 0 0 1 1.8-1.8Z" />
      <path d="M8.6 9h6.8" />
      <path d="M8.6 12.4h6.8" />
      <path d="M8.6 15.8h4" />
    </>
  ),
  bag: (
    <>
      <path d="M7.4 8.2h9.2a2.6 2.6 0 0 1 2.6 2.6v6.6a2.6 2.6 0 0 1-2.6 2.6H7.4a2.6 2.6 0 0 1-2.6-2.6v-6.6a2.6 2.6 0 0 1 2.6-2.6Z" />
      <path d="M9.2 8.2V6.6a2.8 2.8 0 0 1 5.6 0v1.6" />
      <path d="M9.4 13.4h5.2" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8.2" r="3.3" />
      <path d="M5.8 19.6a6.2 6.2 0 0 1 12.4 0" />
    </>
  ),
  people: (
    <>
      <circle cx="9.2" cy="8.2" r="3.1" />
      <path d="M3.6 19.6a5.6 5.6 0 0 1 11.2 0" />
      <path d="M16.2 5.6a3.1 3.1 0 0 1 0 5.2" />
      <path d="M17.4 14.6a5.6 5.6 0 0 1 3 4.4" />
    </>
  ),
  mountain: (
    <path d="M2.6 19.4h18.8L14.4 8.2l-2.9 4.6-2.3-3.2-6.6 9.8Z" />
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="m15.4 8.6-1.9 4.9-4.9 1.9 1.9-4.9 4.9-1.9Z" />
    </>
  ),
  // Ba chấm: vẽ bằng ba đoạn dài 0.01 — `stroke-linecap: round` của <Glyph> bo
  // chúng thành chấm tròn, khỏi phải thêm ba <circle> đặc.
  more: (
    <>
      <path d="M6.2 12h.01" />
      <path d="M12 12h.01" />
      <path d="M17.8 12h.01" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M12 11.4v4.8" />
      <path d="M12 7.9h.01" />
    </>
  ),
  grip: (
    <>
      <path d="M9.4 6.4h.01" />
      <path d="M14.6 6.4h.01" />
      <path d="M9.4 12h.01" />
      <path d="M14.6 12h.01" />
      <path d="M9.4 17.6h.01" />
      <path d="M14.6 17.6h.01" />
    </>
  ),
  trash: (
    <>
      <path d="M4.6 6.9h14.8" />
      <path d="M9.6 6.9V5.4a1.4 1.4 0 0 1 1.4-1.4h2a1.4 1.4 0 0 1 1.4 1.4v1.5" />
      <path d="M6.8 6.9h10.4l-.8 12a1.4 1.4 0 0 1-1.4 1.3H9a1.4 1.4 0 0 1-1.4-1.3l-.8-12Z" />
    </>
  ),
};

export function Glyph({
  name,
  className,
}: {
  name: GlyphName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {SHAPES[name]}
    </svg>
  );
}
