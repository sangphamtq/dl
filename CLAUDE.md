# CLAUDE.md

Website **hỗ trợ thông tin du lịch Việt Nam**: tỉnh → điểm đến lớn → mọi thứ cần để đi (ăn
gì, chơi gì, ở đâu, đi lại thế nào). Giao tiếp & nội dung **tiếng Việt**; code, tên biến,
comment kỹ thuật tiếng Anh.

> **Luật của tài liệu này:** chỉ ghi thứ **code không nói được** — mô hình khái niệm, quyết
> định đã chốt, và bẫy. Trường/kiểu cụ thể đọc thẳng `prisma/schema.prisma` (nguồn chân lý).
> Lịch sử quyết định chi tiết nằm trong git.

---

# 1. Mô hình dữ liệu

**Tỉnh** và **Điểm đến lớn** cùng là entity **`Place`** tự tham chiếu cha–con (`kind` ∈
`province` | `destination`). Tỉnh là một `Place` gốc.

Mọi **`Listing`** — tên chung cho `Activity` · `Spot` · `Specialty` · `Eatery` ·
`Accommodation` · `Transport`, **không phải một bảng** — gắn vào **một** `Place` qua
`placeId`. Biên tập gắn vào `Place` **cụ thể nhất** đang tồn tại. Truy vấn "mọi Listing của
một tỉnh" = `placeId` của tỉnh **và** mọi `Place` con.

- **Ràng buộc cây (validate ở tầng app):** `province` ⇒ `parentId = null`; `destination` ⇒
  `parentId` trỏ tới một `province`. **Đúng 2 mức**, không lồng destination.
- **`treatAsDestination`** (chỉ có nghĩa với tỉnh) — bật khi TỈNH tự nó là một điểm đến ("đi
  Ninh Bình", "đi Huế"); khi đó tỉnh xếp ngang hàng `destination` ở dải `/diem-den`.
  · **KHÔNG mượn `isFeatured`**: `isFeatured` = "có đề cử lên trước không";
    `treatAsDestination` = "nơi này có tự đứng thành một chuyến không". Quảng Ninh nổi bật vì
    nó CHỨA Hạ Long, chứ bản thân không phải nơi người ta đặt vé.
  · Tỉnh bật cờ mà vẫn còn điểm đến con thì **cả hai cùng nằm trong dải** — đã chốt, đừng
    thêm luật ẩn/hiện. Cờ này không quyết định thứ tự.
- ⚠️ **Coi chừng nhóm mô hình hoá sai**: tỉnh có ĐÚNG một điểm đến con kiểu "tỉnh mới là điểm
  đến, con chỉ là một thắng cảnh" (Ninh Bình→Tràng An, Đà Nẵng→Bà Nà, Hà Nội→Ba Vì,
  TP.HCM→Cần Giờ, Gia Lai→Biển Hồ). Cách đúng: gắn listing thẳng vào tỉnh, hạ "điểm đến con"
  xuống thành `Spot`. Khác hẳn nhóm Lào Cai→Sa Pa, Khánh Hòa→Nha Trang — nhóm đó đúng.

## Địa lý hành chính — HAI LỚP, đừng trộn

Từ **1/7/2025**: **63 → 34 tỉnh**, **bãi bỏ cấp huyện** (còn 2 cấp: tỉnh → xã/phường/đặc khu).

| | Lớp **HÀNH CHÍNH** | Lớp **DU LỊCH** |
|---|---|---|
| Là gì | `provinceCode/Name`, `wardCode/Name`, địa chỉ, bộ lọc | `Place.name` / `slug` / SEO |
| Nguồn | `provinces.open-api.vn` **v2** (`lib/locations.ts`) + `lib/provinces.ts` | Biên tập tự đặt |
| Luật | **Luôn theo đơn vị mới** | **Theo tên dân gian.** Slug đã xuất bản KHÔNG đổi |

- ⚠️ **KHÔNG quay lại API v1** — v1 là bộ 63 tỉnh kèm **cấp huyện**, một cấp chính quyền đã bị
  bãi bỏ; v2 không có khoá `districts`.
- **29 tên tỉnh cũ đã mất** nhưng nhiều tên là thương hiệu du lịch mạnh (Hà Giang, Mũi Né,
  Hội An…) → sống tiếp thành `Place` kind=`destination`, **giữ nguyên slug/URL**.
- Sau sáp nhập **tỉnh là trục duyệt kém** (Lâm Đồng ôm cả Đà Lạt lẫn Mũi Né) → `Place` là trục
  chính, tỉnh chỉ là metadata; `lib/regions.ts` (3 miền) bền hơn tỉnh.
- **`wardName` mất sức phân biệt** (Phan Thiết ~14 phường nay còn 2) → dùng `areaOf(address)`.
  Tên xã/phường lưu **không kèm tiền tố** (`stripPrefix` cắt sẵn; seed phải theo).
- **`vietnam-map-paths.ts` (34 đường viền) dựng bằng DISSOLVE** từ bộ 63 cũ. ⚠️ **Đừng nối
  chuỗi `d` suông** — `share-map-button.tsx` có `stroke` nên ranh giới tỉnh cũ hiện thành vệt.

## Spot vs Activity — ĐỌC KỸ

> Hai thứ này KHÔNG đối xứng, và `Activity` KHÔNG phải "một việc cho một chỗ".

- **`Spot` = một CHỖ** (chấm được lên bản đồ). Mọi địa điểm thực địa đều là `Spot`, **kể cả
  khi điểm hấp dẫn của nó là một việc** (leo Bài Thơ ngắm cảnh vẫn là `Spot` "Núi Bài Thơ").
- **`Activity` = một LOẠI TRẢI NGHIỆM dùng lại** trong một điểm đến, M:N tới nhiều `Spot`. Đặt
  tên ở mức trải nghiệm ("Tắm biển", "Chèo kayak"), **KHÔNG nhúng tên spot** (❌ "Leo núi Bài
  Thơ"). *Đúng:* "Tắm biển" ←M:N→ [Ti Tốp, Bãi Cháy, Tuần Châu] — Ti Tốp là **1 Spot** được 2
  Activity trỏ tới, khỏi tạo trang trùng.
- **Chỉ tạo `Activity` riêng khi thoả ≥1**: ① trải nhiều spot · ② có đơn vị/đặt chỗ/giá · ③ là
  nhu cầu tìm kiếm độc lập ("săn mây Sa Pa"). Không thoả → **để nguyên là `Spot`**.
- Quan hệ M:N này là **xương sống** của phần này. **Quản lý một chiều từ `Activity`**; trang
  `Spot` hiển thị ngược (read-only).
- **Tỉ trọng đổi theo điểm đến** (Hạ Long *activity-led*, Hội An *spot-led*) → UI phải co
  giãn, không ép hai lưới cân nhau.
- **Đơn vị cung cấp/đặt chỗ không tách entity** — lưu thẳng trên `Activity`. Cần trang riêng
  mới tách `Provider`.

### Tiền: `ticketTiers` = VÉ VÀO CỬA · `extraFees` = CHI PHÍ TẠI CHỖ

Cả `Spot` lẫn `Activity` đều có hai trường (`Json`, helper ở `lib/tickets.ts`).

- `ticketTiers` = khoản **bắt buộc để vào/tham gia**; `ticketPriceLabel()` lấy giá nhỏ nhất →
  chip "Từ …đ". `extraFees` = gửi xe, xe ôm bản địa, thuê phao… → card "Chi phí khác tại chỗ",
  **không** đụng chip hero.
- ⚠️ **ĐỪNG nhét dịch vụ vào `ticketTiers`** — một dòng "Gửi xe 10.000đ" biến giá vào cổng của
  cả địa điểm thành "Từ 10.000đ" ở 5–6 chỗ gọi hàm đó. Seed Tà Xùa từng mắc.
- Ba trường **không có** ở `TicketTier` là lý do phải tách kiểu: **`unit`** (vé luôn theo đầu
  người, dịch vụ thì không), **`priceTo`** (giá thoả thuận gần như luôn là một KHOẢNG),
  **`required`** ("cầm tối thiểu bao nhiêu tiền mặt").
- `price = null` ⇒ **"Thoả thuận"**, đừng bịa số. **CỐ Ý KHÔNG cộng tổng "tối thiểu cần
  mang"** — đơn vị lệch nhau (10.000đ/xe + 50.000đ/người) nên mọi phép cộng đều sai vô hình.
- Giữ **đúng thứ tự biên tập nhập** (đó là thứ tự gặp trên thực địa).
- **KHÔNG dựng "xe ôm bản địa" thành `Activity`** — không thoả cả ba tiêu chí trên.

### Trang `/hoat-dong/[slug]` — cùng khung với `/dia-diem/[slug]`

`ActivityHero` (khung của `SpotHero`) → `SpotSectionNav` (chỉ khi ≥ 2 mục) → hai cột → bài viết →
`PeerBar`. Activity **không có check-in/đánh giá**, nên dòng số liệu của hero là ba thứ chốt một
VIỆC: **bao lâu · mùa nào (xanh) · giá từ** (`ticketPriceLabel`).
- `description` lên hero làm câu dẫn; mục "Giới thiệu" chỉ render `content` (qua **`cleanHtml`**)
  — không lặp `description` ở thân trang.
- **"Diễn ra ở đâu" ở CỘT CHÍNH** (`ActivitySpots`, soi gương `SpotActivities`): ưu tiên
  `SpotActivity.blurb`/`imageUrl` rồi mới tới tagline/ảnh bìa của spot; **không ảnh stock**.
- Cột phải dùng **`VisitCard`** (`components/site/visit-card.tsx`, chung với trang địa điểm — thẻ
  "cuống vé": hàng dữ kiện → đường đục lỗ → giá → nút **Đặt chỗ** cam → liên hệ) + `ExtraFeesCard`.
  Hàng dữ kiện của Activity chỉ có **đơn vị tổ chức**; thời lượng/mùa đã ở hero, đừng lặp.
- `tags` cố ý không hiện (nhãn lọc nội bộ).

### `Spot.tips` · `Spot.notice` — cùng một khuôn, khác icon

`notice` (lưu ý / cảnh báo) nhập **giống hệt `tips`**: ô nhiều dòng ngay dưới ô Kinh nghiệm trong CMS,
**mỗi dòng một mục**, cắt bằng **`splitLines()`** (`lib/lines.ts`) cả lúc lưu lẫn lúc đọc. Trang công khai
gộp hai danh sách vào mục **"Kinh nghiệm & lưu ý"**: kinh nghiệm dùng glyph `check` (xanh), lưu ý dùng
`warn` (cam). Cột vẫn là `String?` (các dòng nối bằng `\n`) — không migration. ⚠️ Đừng quay lại hộp cảnh
báo một khối: dữ liệu thật là cả đoạn văn dài, nhét vào một hộp viền cam thì không ai đọc.

## Đặc sản vs Quán ăn

> ⚠️ **`Specialty` ĐANG TẮT**: hiển thị công khai đã gỡ, `/cms/specialties` khoá bằng cờ
> `DISABLED`. **Bảng, quan hệ M:N, seed, ảnh vẫn còn NGUYÊN** — không xoá gì, không migration.
> Dựng lại UI thì lấy trong git (`food-menu.tsx`, `specialty-detail.tsx`, `food-cross-link.tsx`,
> `food-layout.ts`). Lý do tắt: phần lớn điểm đến chỉ có vài món thật sự là đặc sản, còn lại là
> "món ngon của một quán" — thứ `Specialty` không mô tả đúng. **Chốt hướng đi trước khi bật.**

- `Eatery` = một CHỖ ăn (giống `Spot`); `Specialty` = một MÓN dùng lại (giống `Activity`), gắn
  **2–4 quán tiêu biểu**, quản lý một chiều. Món signature chỉ-một-quán → để trong mô tả `Eatery`.
- **KHÔNG làm phần "quà / sản vật mua về"** — dự án chỉ nói chuyện ĂN TẠI CHỖ.
- **`Eatery.meals[]`** là **trục lọc chính của phần ĂN**, vuông góc với `category` (kiểu món).
  KHÔNG suy từ `openingHours`; biên tập gắn trực tiếp.
- **KHÔNG có `priceRange`** ở `Specialty` lẫn `Eatery` — cố tình bỏ, thang $/$$/$$$ không nói
  được gì hữu ích cho quán ăn. (Vẫn có ở `Spot`/`Accommodation`.)
- Quán view: **`venueKind`** (`eat`|`drink`|`both`, vuông góc với `category`) · **`viewType`**
  (trục lọc, thay cho tag chữ tự do kiểu "view đẹp") · **`bestTime`** (khác `openingHours`).
- ⚠️ **Ranh giới `Spot` ↔ `Eatery`**: chỗ **bán đồ ăn/uống và giá trị chính là ngồi lại** →
  `Eatery` (dù view đẹp); điểm ngắm **công cộng, không bán gì** → `Spot(viewpoint)`. **Không
  tạo cả hai cho cùng một chỗ.**

## Nơi lưu trú — định vị

> **Danh bạ chỗ ở ĐÃ XÁC MINH CHÍNH CHỦ, KHÔNG phải OTA.** Giá trị độc nhất so với group
> Facebook là **niềm tin có cấu trúc** — đúng kênh liên hệ, đúng người, tránh page nhái & lừa
> cọc. OTA đã lo phần đặt phòng cho khách sạn lớn; khoảng trống thật là **homestay nhỏ + lừa cọc**.

- ✅ TRONG: thông tin cơ sở · kênh liên hệ chính chủ đã xác minh (`zalo` là kênh chốt phòng ở
  VN, `facebookUrl` để đối chiếu page nhái) · huy hiệu xác minh · cảnh báo cọc · URL ổn định
  `/luu-tru/[slug]`.
  ❌ NGOÀI: lịch phòng, thanh toán/giữ cọc qua web, booking engine, review người dùng.
- ⚠️ **KHÔNG lưu số tài khoản (STK)** — STK dễ đổi → dữ liệu cũ thành sai = vô tình tiếp tay
  lừa đảo. `verifiedNote` **chỉ nội bộ**, không hiện public.
- ⚠️ **KHÔNG có `priceRange`** trong schema → hiện không có trục ngân sách. Cần lọc theo giá
  thì phải thêm trường trước.
- **Trang chi tiết `/luu-tru/[slug]` = canonical, ĐÍCH ĐỂ CHIA SẺ** (chủ homestay in link gửi
  khách) — ngoại lệ của nhóm "drawer-only" vì cần link ổn định chống nhái.
  · Hero = **`StayHero`**, cùng khung `SpotHero`/`ActivityHero`; dòng số liệu là *loại hình · đã
    xác minh (xanh) · điểm đến*. Nút chia sẻ giữ **`StayShare`** (có mã QR cho chủ nhà in ra),
    đừng đổi sang `ShareButton`.

## `Transport`

> Nội dung **hướng dẫn**, có màn hình riêng `/diem-den/[placeSlug]/di-chuyen` (token trong
> route `[loai]`, **không tạo file route mới**). **KHÔNG trang chi tiết per-item, không slug,
> KHÔNG dùng ảnh** — nhận diện bằng icon theo `mode`.

> ⚠️ **`Transport` ĐANG TẮT** (cờ `TRANSPORT_ENABLED` trong `lib/place-meta.ts`): dữ liệu tuyến
> khó thu thập cho đủ. **Bảng, CMS, dữ liệu, `transport-brief.tsx`/`transport-section.tsx` giữ
> NGUYÊN.** Khi tắt, mục "Di chuyển" của điểm đến là **MỘT BÀI BLOG**: `Post.category =
> "di-chuyen"` + `PostRef` tới `Place` (`getTransportPost`). Tab `/di-chuyen` **render nguyên bài**
> (`transport-article.tsx`, canonical trỏ về `/blog/[slug]`; không có bài → 404 và tab không
> hiện); tab tổng quan hiện `TransportPreview` — bản xem trước của CHÍNH bài: tóm tắt + chỉ mục các phần H2 (link `#id` vào tab) + ảnh bìa thật (không có thì bỏ cột ảnh, không rơi về ảnh stock). Mọi nơi render bài phải qua `prepareArticle()` để id tiêu đề khớp nhau. **Thích/bình luận chỉ ở trang
> blog** — tab chỉ để link sang, đừng dựng lại lần hai. Thân bài dùng chung `articleProseClass`
> (`lib/prose.ts`) với trang blog. Bài này bị **loại khỏi mục bài viết cuối trang** (`excludeCategory`).

- `direction` = `getTo` (đến nơi từ bên ngoài, có `fromName`) | `getAround` (phương tiện tại chỗ).
- `glyphs.tsx` có **7 hình vẽ theo HỌ** chứ không theo từng `mode`: `car` (ô tô·taxi·xe
  ghép·đưa đón) · `bus` · `train` · `plane` · `boat` · `two-wheel` (xe máy·xe đạp·xích lô) ·
  `walk`; `other` → `navigation`. Ở 16–20px taxi và ô tô chỉ khác cái mào đèn, mà **nhãn chữ
  ngay cạnh đã nói chính xác là gì**.

## Quy ước bảng

- **`category`** — enum, **tên field thống nhất là `category` ở mọi entity** (nhãn UI có thể
  khác); tập giá trị riêng theo loại, xem schema.
- **`tags[]`** — nhãn tự do dùng chung mọi `Listing`, cắt ngang để lọc. Cần quản lý tập trung
  mới nâng thành entity `Tag` + M:N.
- **`AdminFields`** — trang công khai luôn lọc `status = 'published'`; sắp xếp `isFeatured` →
  `order` → `popularity` → `createdAt`.
- **`Image`** và **`PostRef`** dùng **exclusive arc** (nhiều FK nullable, đúng MỘT được set;
  ràng buộc kiểm ở tầng app). `PostRef` **không gồm `transport`** (không có trang chi tiết).
- `Post.content` lưu **chuỗi HTML** từ TipTap; đọc lại **phải qua `lib/sanitize.ts`**.
- **Ảnh của điểm nhấn (`SpotHighlight.imageId`) CHỌN TỪ KHO ẢNH của chính địa điểm**, không chèn trong
  rich text: một kho ảnh nuôi cả hero, trình xem ảnh lẫn điểm nhấn (bấm ảnh điểm nhấn mở đúng tấm đó
  trong trình xem của hero). `body` đi qua **`cleanTextHtml()`** (bỏ `img`/`figure`) cả lúc lưu lẫn lúc
  render; trình soạn thảo của điểm nhấn tắt nút chèn ảnh (`media={false}`). Ảnh phải thuộc
  `Image.spotId` của địa điểm, `kind: "gallery"` — kiểm ở action. ⚠️ **Đừng làm ngược bằng
  `Image.highlightId`**: `Image` là exclusive arc, ảnh thuộc điểm nhấn sẽ rời khỏi địa điểm và biến
  khỏi hero.

> ⚠️ **BẤT BIẾN — ảnh `kind: "menu"` KHÔNG BAO GIỜ `isCover = true`.** Nhờ vậy mọi truy vấn
> `where: { isCover: true }` rải khắp dự án tự loại ảnh menu ra. Giữ ở ba nơi: route upload ·
> `setCoverImage` (từ chối ảnh menu) · `deleteImage` (chọn bìa thay thế chỉ trong `gallery`).
> **Chỗ nào lấy cả gallery mà KHÔNG lọc `isCover` thì phải tự lọc `kind: "gallery"`.**
>
> Prisma **không cho select cùng một quan hệ hai lần dưới hai tên** → `fetchEateryDetails` lấy
> `images` kèm `kind` rồi tách trong JS (vẫn một truy vấn).

---

# 2. URL & điều hướng

**URL ngắn & phẳng** — phân cấp thể hiện qua breadcrumb + nội dung trang, không qua path.

```
/diem-den/[placeSlug]          ·  /diem-den/[placeSlug]/[loai]
   [loai] = hoat-dong | dia-diem | am-thuc | luu-tru | di-chuyen
/hoat-dong/[slug]  /dia-diem/[slug]  /luu-tru/[slug]  /dac-san/[slug]  /quan-an/[slug]
```

- Trang chi tiết **không phụ thuộc Place trong URL** → ổn định kể cả khi đổi `placeId`.
  `am-thuc` và `di-chuyen` **không có trang chi tiết per-item**.
- **Slug** không dấu nối bằng `-`, **duy nhất trong từng loại**; trùng tên thì gắn địa danh.
  ⚠️ **Tiền tố là từ khoá dành riêng** — `RESERVED_SLUGS` / `RESERVED_TRIP_SLUGS` trong
  `src/lib/slug.ts`.
- **`/lich-trinh` chia theo CÔNG KHAI vs RIÊNG TƯ**: mẫu ở tầng một (có index, đích SEO), trang
  soạn / tạo chuyến dưới **một** tiền tố `/lich-trinh/cua-toi` (noindex, `sw.js` chặn cache).
  ⚠️ **Danh sách "chuyến của tôi" GỘP vào chính `/lich-trinh`** (khối đầu, khi đã đăng nhập);
  `/lich-trinh/cua-toi` redirect 308 về đó, `sw.js` chặn cache đúng đường dẫn `/lich-trinh`.

## Trang điểm đến — layout chung của các tab con

```
diem-den/[placeSlug]/
├─ ban-do/       ← NGOÀI group (bản đồ 100dvh)
└─ (tabs)/ layout.tsx (HERO + PlaceTabs, dựng MỘT lần; `PeerBar` ĐÃ GỠ khỏi trang điểm đến) · loading.tsx · page.tsx (Tổng quan) · [loai]/ · cong-dong/
```

- Đổi tab (kể cả Tổng quan ↔ tab con) thì Next chỉ tải lại `page`, **layout không dựng lại** —
  hero (cùng một phần tử DOM, ảnh không tải lại) và thanh tab đứng yên. `getPlaceHero`,
  `getPlaceCounts` bọc **`cache()`** vì layout và page cùng cần trong một request.
- **HERO GIỮ NGUYÊN Ở MỌI TAB** (biên tập yêu cầu): đầy đủ ở Tổng quan, **THU GỌN ở tab con**
  (bỏ chỉ mục ảnh/ô ảnh, tagline, thẻ thời tiết; tên nhỏ lại; ngừng tự chuyển ảnh vì không còn
  nút dừng) — cover 484 → 293px ở 1440, 386 → 188px ở 375. Layout không dựng lại nên "đang ở tab
  nào" phải đọc ở client: `PlaceHeroShell` (`usePathname`) phát `data-compact` cho phần server của
  hero (`group-data-[compact]/place:*`) và context `usePlaceHeroCompact()` cho `PlaceHeroCanvas`.
  Hành động cấp điểm đến (lên lịch trình · đã đến · chia sẻ) theo hero lên mọi tab ⇒ layout đọc
  phiên + check-in. `chromeFor` coi cả tab con là trang có hero ảnh (header trong suốt).
  **Thanh tab KHÔNG hiện tên/ảnh điểm đến**, dải tab **giữ mục "Tổng quan"**.
  · **Đổi kiểu hero thì CO GIÃN, không nhảy**: `PlaceHeroShell` nhớ chiều cao cũ (ResizeObserver) rồi
    chạy `height` của CHÍNH phần tử hero bằng Web Animations (420ms) + thân hero mờ dần vào — đừng
    animate một khung bọc: khung cao hơn hero là lộ nền trắng (ảnh `inset-0` theo hero). Hero đã
    khuất (thanh tab đang dính) hoặc `prefers-reduced-motion` ⇒ bỏ hiệu ứng.
- ⚠️ **Giữ nguyên `h-12` cho `PlaceTabs`** và **`h-14` cho header site** (chỉ hiện từ `lg`):
  `FoodSection` (`top-12 lg:top-26`), `TransportSection`, `PlaceReviews` (`lg:top-26` = 3.5rem
  header + 3rem tab) đều neo theo hai con số đó và cái sai sẽ im lặng. Đổi chiều cao header thì
  grep cả `lg:top-14`, `lg:pt-[6.5rem]`, `100dvh-3.5rem`, `calc(3.5rem+…)`.
- ⚠️ **Đổi tab: thanh tab ĐANG DÍNH thì vẫn DÍNH** (cuộn về đúng thanh, tab mới bắt đầu ngay
  dưới nó); hero còn trong tầm nhìn thì đứng yên. Link tab `scroll={false}`, `PlaceTabs` tự cuộn
  (rAF, nên sửa cả cú cuộn của Next cho link ở thân trang — Next không biết thanh dính). Xét theo
  trạng thái **TRƯỚC** khi đổi (hero đổi chiều cao cùng lúc) và đo bằng mốc 0px ĐẶT TRƯỚC thanh
  dính (thanh dính tự báo vị trí đang dính). Màn chờ `(tabs)/loading.tsx` phải `min-h-svh`, không
  thì trang ngắn kẹp cú cuộn lại.
- **`SiteSetting.heroLayout` có BA kiểu** (chọn ở CMS → Cài đặt): `center` (`PlaceHeroCenter`, tên giữa) ·
  `cover` (`PlaceHeroCover`, tên góc dưới–trái; góc dưới–phải là **chỉ mục ảnh** `CoverIndex` — số · ảnh nhỏ · chú thích, vạch chạy dưới tấm đang hiện; dưới `lg` thu thành dải vạch. Ảnh không chú thích lấy TÊN ĐIỂM ĐẾN, đừng rơi về `alt` — `alt` thường là tên file) — hai kiểu này CHUNG `PlaceHeroCanvas`,
  khác nhau ở bảng `V[variant]`, và header đè lên ảnh ở cả hai (`chromeFor`) · `classic` (`PlaceHero`, cùng
  khung với `SpotHero`). Skeleton đọc kiểu qua `useHeroLayout()` (context dựng ở `(site)/layout.tsx`) —
  thêm kiểu mới thì thêm nhánh ở `[placeSlug]/loading.tsx`.
- ⚠️ Còn treo: `ban-do` chưa vào group nên vào đó là mất hero lẫn thanh tab.

## Header · BottomNav · TripDock

- Nav header ở `site-header.tsx` (mảng `NAV`); mobile là `mobile-menu-sheet.tsx` với danh sách
  **riêng** — **phải sửa cả hai chỗ** mới đồng bộ.
- ⚠️ **ĐANG TẠM ẨN** (route vẫn vào được bằng URL, chỉ gỡ lối vào): nhóm "Uy tín"
  (`/kiem-tra`, `/sale`) · "Cộng đồng" · bốn trang "Sắp có" · tab Cộng đồng trong
  `buildPlaceTabs` · khối "Hỏi đáp cộng đồng" (cờ `COMMUNITY_ENABLED`) · mục `cong-dong` trong
  `bottom-nav.tsx` và `lib/spot-nav.ts`. Lối vào Cộng đồng duy nhất còn lại là link ở
  `site-footer.tsx` — **cố ý giữ**.
  · `COMMUNITY_ENABLED` khai kiểu **`boolean`**, không để TS suy ra literal `false` — literal
    khiến TS coi nhánh JSX bên trong là không chạm tới được và mọi thu hẹp kiểu mất hiệu lực.
- **`BottomNav`** theo khuôn **UITabBar của iOS**, chỉ dưới `lg`: tràn hết bề ngang, dán đáy,
  không bo góc/đổ bóng, hairline 1px mép trên, cao **49pt**; mục đang mở chỉ đổi **icon viền →
  icon đặc** + màu tint. **Đừng "cải tiến" thành Material.**
  · Icon vẽ riêng ở **`nav-icons.tsx`** (viền/đặc), **KHÔNG dùng `Ic`/Material Symbols**; bộ
    này **dùng chung với cụm icon bên phải header**.
  · **Né thanh công cụ trình duyệt**: đo bằng `visualViewport` → `--browser-bottom-chrome`,
    cộng vào **PADDING** chứ không phải `bottom`; che > 160px thì coi là bàn phím ảo, bỏ qua.
  · ⚠️ **Thêm phần tử `fixed` bám đáy mới thì cộng `var(--bottom-nav-h)` vào `bottom`.** Nút nổi góc
    đáy–PHẢI thì KHÔNG tự `fixed`: gắn vào **cụm nút nổi** (`FabStack` ở root layout, `<FabSlot order>` +
    khuôn `FAB_BTN` trong `lib/fab-ui.ts`) — cụm tự xếp cột, tự nâng lên trên `PeerBar` (`--peer-bar-h`).
  · **Ẩn ở** `/cms` `/sale` `/login` `/offline` (`HIDDEN_ON` — giữ đồng bộ với
    `install-prompt.tsx` và `NEVER_CACHE` trong `sw.js`).
  · ⚠️ Không đọc session: **root layout không được gọi `auth()`** (sẽ phá `force-static` của
    `/offline`).
- **`TripDock`** — nút nổi ở mọi trang công khai, viên tròn 44px trong **cụm nút nổi góc dưới–phải**
  (`FabStack`: Lịch trình `order 10` ở trên, Lên đầu trang `order 100` sát đáy; nút ẩn thì thu chiều cao
  về 0 nên nút trên trượt xuống). Ẩn ở `/lich-trinh` `/ban-do` `/cms`
  `/sale` `/login` `/offline`.
  · ⚠️ `DndContext`/`DragOverlay` phải nằm **ngoài** `DrawerContent` (vaul đặt `transform` lên
    panel ⇒ `position: fixed` bên trong lệch gốc toạ độ); vùng danh sách cần `data-vaul-no-drag`.

---

# 3. Quy ước giao diện

Trước khi dựng/chỉnh giao diện: theo **skill `design`** (`.claude/skills/design/SKILL.md`).

- **Bo góc — bộ số nhỏ dùng chung toàn site**: `R_CARD` 10px · `R_CTRL` 6px · `R_BADGE` 4px (chi tiết rất nhỏ 3px)
  (`lib/radius.ts`; CSS ghi số trực tiếp). KHÔNG `rounded-full`/`xl`/`2xl`/`3xl`.
- **MỘT giọng chữ — `lib/type.ts`**: `H_PAGE` (h1 trên nền sáng) · `H_SECTION` (h2 mục lớn, cũng là `SectionHeading size="lead"`)
  · `H_MINOR` · `CTRL_TEXT` (chip lọc, phân trang, nút, link "Xem tất cả") — đều **chữ thường theo câu, nửa đậm 600,
  tracking âm**. Chỉ **`MICRO`** (nhãn 0.6rem: "4 ĐIỂM ĐẾN", huy hiệu góc ảnh) còn in hoa giãn rộng — đó là tầng NHÃN,
  không phải tiêu đề. ⚠️ Đừng quay lại tiêu đề in hoa mảnh giãn rộng, và đừng dùng `MICRO` cho thứ bấm được. Tiêu đề
  hero danh sách giữ ở `LH_TITLE` (to hơn, cùng giọng).
- **KHÔNG dùng `·` làm dải phân cách** — ngăn bằng khoảng trắng rộng, mốc mỗi mẩu là số/từ
  khoá in đậm.
- **MỌI trang công khai có đường dẫn — một component duy nhất `BreadcrumbTrail`**
  (`components/site/breadcrumb-trail.tsx`). Tự thêm gốc "Trang chủ"; `trail` = các cấp cha,
  `current` = tên trang (chữ, không link). Dưới `sm` chỉ còn "‹ cấp cha" (để chung hàng với nút
  hành động ở hero). Trên ảnh/nền đặc dùng `tone="onDark"`. **Thêm trang mới thì gắn nó** —
  đừng tự viết `<nav>` riêng hay link "‹ quay lại" cụt. Ngoại lệ có chủ ý: trang chủ (là gốc),
  `/login`, `/offline`. Trang `ComingSoon` tự có sẵn.
  · Hero ba trang danh sách `/diem-den` `/dia-diem` `/lich-trinh` = **`ListingHero`** (dải ảnh thấp,
    căn trái, nút bên phải từ `lg`; skeleton `ListingHeroSkeleton` dựng CHÍNH chữ của trang bằng mực trong suốt,
    cùng bộ class ở `lib/listing-hero-ui.ts` ⇒ cao bằng hero thật ở mọi khổ — đổi cỡ thì đổi ở file đó). Nhãn nút giữ NGẮN để hai nút
    chung một hàng tới 320px. Tiêu đề hero, tên miền ("Miền Bắc") và nút hero viết **chữ thường theo câu, nửa đậm (600; tên trên thẻ ảnh 500), tracking âm** — cùng giọng với tên ở hero trang chi tiết; kiểu in hoa mảnh giãn rộng đã bỏ (đọc ra yếu, lệch hẳn với "Phan Thiết" đậm). ⚠️ `Curtain` cắt phần tràn theo em của KHUNG BỌC (16px) chứ không theo
    em của tiêu đề ⇒ `h1` cần `pb-[0.12em]` riêng, không thì dấu nặng (Ị, Ệ) mất ở khổ hẹp.
    Tên/câu phụ/nút chỉ TRƯỢT LÊN ở trang hạ cánh (`Curtain once` / `Rise once`, `reveal.tsx`): nhận ra
    bằng `useSyncExternalStore` (snapshot server ⇔ đang hydrate) rồi CHỐT bằng `useState` — đừng đổi sang
    `sessionStorage` (server không đọc được ⇒ lệch hydration).
  · Thanh dính của `/diem-den` VÀ `/dia-diem` là **MỘT component `ListingBar`** (`listing-bar.tsx`; tab loại của `/dia-diem` dùng `BarTab`): trái là tab gạch chân, phải là ô tìm + nút sắp xếp CÓ VIỀN; skeleton chung `ListingBarSkeleton`. Đừng tách lại thành hai thanh riêng. Ngữ pháp theo `PlaceTabs`: MỘT hàng `h-12` ở mọi khổ, tràn bề ngang, nền ĐẶC,
    tab miền gạch chân; dưới `sm` ô tìm thu thành icon và mở ra PHỦ cả hàng (không thêm hàng thứ hai).
    `scroll-mt` của từng miền tính theo chiều cao đó (`scroll-mt-16 lg:scroll-mt-[7.5rem]`).
  · Nút hành động ở hero chi tiết dùng chung khuôn `HERO_ACTION` / `HERO_ACTION_ON_DARK`
    (`lib/hero-actions.ts`): cao `h-10`, `R_CARD`, có viền.
  · **Hero ẢNH (`cover`/`center`): MỌI khối bấm được trên nền tối dùng MỘT lớp da `HERO_SURFACE_ON_DARK`**
    (nút trên cùng · thẻ `HeroWeather onDark` · "Xem tất cả ảnh" của `CoverIndex`), focus vòng TRẮNG
    `HERO_FOCUS_ON_DARK`. Chữ trắng chỉ có **ba mức** `INK_BODY` /85 · `INK_MUTED` /70 · `INK_FAINT` /50 — đừng
    thêm /45 /55 /60 /75 lẻ. Cột trái giữ một nhịp: tagline `mt-4 sm:mt-5`, dòng số liệu `mt-6 sm:mt-7`. Chiều cao hero `cover` do CỘT CHỈ MỤC ẢNH quyết định (cao hơn cột chữ từ `lg`) — đệm riêng ở `V.cover.row`/`V.cover.pad`; đã thu từ 620 → 484px ở 1440 để mục đầu tiên ló lên trong màn đầu, đừng nới lại. Dưới `sm` dòng số liệu giữ MỘT hàng: số lượt xem đổi chữ thành icon `PlaceStat.icon`, "Vivu-er đã đến" → "đã đến", chữ trạng thái thời tiết ẩn.
- ⚠️ **Lớp phủ TOÀN MÀN HÌNH của popup KHÔNG `backdrop-blur`** — dùng `SHEET_OVERLAY` (`lib/sheet-ui.ts`, nền
  `black/45` trơn). Mỗi khung của hiệu ứng mờ dần, trình duyệt phải làm mờ lại cả trang bên dưới ⇒ máy Windows GPU yếu /
  tắt tăng tốc phần cứng (máy quán net) giật thấy rõ. Blur chỉ được dùng cho mảng NHỎ (header, nhãn trên ảnh).
  · Popup đăng nhập (`login-drawer.tsx`) hỏi ảnh + giải mã sẵn lúc rảnh (`requestIdleCallback`, một lần cho cả trang) và
    **không đổi ảnh khi đang mở** — bản cũ đổi ảnh ngay giữa hiệu ứng trượt vào.
- **Icon thân trang lấy từ `components/site/glyphs.tsx`** (SVG tự vẽ: khung 24, nét 1.8, chỉ
  đường thẳng + cung tròn), KHÔNG phải `@/components/icons`. Hình mới giữ **chiều cao quang
  học ~60–70% khung**. ⚠️ `AddToTripButton` vẫn dùng icon Material (component dùng chung).
- **MÀU MANG NGHĨA**: **xanh = "đi lúc nào cho đúng"** (`bestTime`, `seasonText`) · **cam =
  cảnh báo** (`notice`) · xám = còn lại. **Giá KHÔNG dùng màu xanh.**
- **Chỉ thứ BẤM ĐƯỢC mới có viền**; tin phụ dùng nền. Mỗi khối khai độ nổi **một lần** — viền
  HOẶC bóng.
- ⚠️ **Chữ trên nền sáng dùng bản `-ink`** (`--warm-ink`, `--primary-ink`); `--warm`/`--primary`
  chỉ cho MẢNG nền đặc — dùng chúng làm chữ trên nền sáng chỉ đạt 1,7–2,8:1.
- ⚠️ **Ô nhập trên màn cảm ứng ≥ 16px** — Safari iOS tự phóng to cả trang khi chạm vào ô < 16px và không thu lại.
  Ô nào đặt cỡ chữ nhỏ hơn (`text-sm`, `text-xs`, `text-[0.9375rem]`…) thì thêm **`TOUCH_INPUT`** (`lib/touch.ts`,
  theo `pointer: coarse` nên iPad cũng được, máy có chuột giữ cỡ thiết kế). `Input`/`Textarea` của shadcn đã 16px dưới
  `md` — chỉ hỏng khi ghi đè cỡ chữ. KHÔNG chặn bằng `maximum-scale=1` (tắt luôn véo-phóng-to).
- **Khổ nhỏ nhất phải chạy được là 320px.** Hàng số liệu hero giữ MỘT HÀNG tới 320px bằng cách
  **bỏ CHỮ chứ không bỏ SỐ**; bong bóng "+N" phải **render hai bản** rồi để `display` chọn.
- ⚠️ **Kiểm layout hẹp KHÔNG chụp bằng `--window-size`** — Chrome headless trên macOS có bề
  rộng cửa sổ tối thiểu (~500px) nên nó chỉ **cắt** ảnh chứ không đặt viewport. Cách đúng: file
  HTML tạm nhúng `<iframe src="…" width="320">` rồi chụp file đó.

## Năm tab con + tab tổng quan của trang điểm đến

Mỗi tab **một component riêng**, dùng chung khung lọc ở **`listing-filter.tsx`**. Tab tổng quan
là **bản xem trước** của năm tab đó, dùng chung vật liệu ở **`preview-tile.tsx`**.

### Khối ngay dưới hero — ĐÃ GỠ (8/10/2026, biên tập yêu cầu)

Trang tổng quan đi thẳng từ dải tab vào mục đầu tiên (Địa điểm, hoặc "Điểm đến ở …" với tỉnh).
`place-intro.tsx` và `plain-prose.tsx` đã xoá, truy vấn `introPost` và `splitLede()` gỡ theo.
**`Place.description` vẫn còn và vẫn nhập ở CMS** — chỉ không còn chỗ nào công khai đọc ở trang này.
Dựng lại thì lấy trong git; lý do cũ vẫn đúng: **10/94** nơi có mô tả và **8/10** trong số đó chỉ
hai câu nhắc lại tagline của hero — muốn khối này đáng đọc thì sửa NỘI DUNG, đừng sửa CSS.
Cột *Trước khi đi* (`place-decision.tsx`) cũng đã gỡ trước đó — đừng tự dựng lại.

- ⚠️ **VIDEO TIKTOK Ở TRANG ĐIỂM ĐẾN ĐÃ GỠ — đừng dựng lại.** Và gỡ luôn **cả cột media bên
  phải** (`AboutMedia` cũng đã xoá). Bỏ mỗi video thì cột phải rơi về ảnh, mà ảnh đó lấy cùng
  kho `heroImages` với lưới mosaic ngay dưới ⇒ lặp đúng tấm vừa hiện, lại cao hơn cột trái
  ~300px thành khoảng trống chết. Lý do gỡ video: caption là của mình còn nội dung là của người khác,
  không gì giữ hai thứ khớp nhau (seed từng gán CÙNG một videoId cho 6 điểm đến với 9 caption
  khác nhau); clip hay là của bên bán tour nên hoá ra quảng bá miễn phí một đơn vị chưa xác
  minh — ngược hẳn định vị "chống lừa cọc"; và iframe bên thứ ba nạp trên mọi lượt xem.
  · **Bảng `PlaceVideo`, CMS và dữ liệu giữ NGUYÊN** — không xoá, không migration. Muốn dựng
    lại giao diện thì lấy `place-about-video.tsx` trong git.
  · **`SpotVideo` ở trang `/dia-diem/[slug]` thì VẪN chạy** — đây không phải quyết định bỏ
    TikTok toàn site.

- ⚠️ **Nền xám/trắng của tab tổng quan đổi theo NHÓM NGHĨA, không theo từng mục** (`groups` +
  `tintOf()` trong `page.tsx`): *xem & chơi* (điểm đến con · địa điểm · trải nghiệm) · *ăn & ở* ·
  *lên kế hoạch* (đi lại · lịch trình) · *khách nói* (đánh giá) · *đọc thêm* (blog). Các mục cùng
  nhóm nằm CHUNG một `Band`. Màu xen kẽ tính trên các nhóm CÓ MẶT ⇒ hai mảng cùng màu không bao giờ
  dính nhau. Bản cũ xen kẽ theo từng mục ra 8 vạch ngựa vằn và tách Ẩm thực với Lưu trú ra hai màu
  — **thêm mục mới thì xếp vào một nhóm, đừng cho nó một `Band` riêng.**
  · **Màu dải xám là token `--band`** (`bg-band`, sáng `#f7f6f2`), KHÔNG phải `bg-muted/60`: bản
    cũ ra ≈ `#f4f2ef`, xám ngả vàng nâu, cạnh ảnh màu tươi đọc ra như phủ bụi. Đã so trên trang
    thật với `#f2f6f1` (ánh xanh — đọc ra "mảng màu") và `#f3f5f7` (lạnh, lạc tông site ấm).
- ⚠️ **`ListingView` đã XOÁ — đừng dựng lại component "danh sách chung chung"**: mỗi loại có bộ
  trường và bộ câu hỏi khác nhau; cái chung duy nhất là khung lọc, và nó đã tách ra rồi.
  Cũng đừng dựng thẻ riêng cho từng mục xem trước — đó là thứ vừa phải dọn.
- **Khối mở đầu mọi tab con — MỘT KHUÔN**: tiêu đề giọng **"việc + nơi"** ("Ăn uống ở Tà Xùa") là
  **`h1` CỦA HERO thu gọn** (`placeTabTitle()` ở `lib/place-tab-title.ts`, render qua `PlaceHeroTitle`)
  — thân tab KHÔNG có `h2` lặp lại, **đi thẳng vào hàng chip lọc** (`mt-6 sm:mt-7`, khung `pt-2 sm:pt-3`).
  Tab Di chuyển là bài viết nên giữ tiêu đề bài trong thân, hero vẫn là tên điểm đến. Thêm tab mới
  thì thêm câu vào `TITLES`. **Không dải dữ kiện ở bất kỳ tab con nào** (Địa điểm · Trải nghiệm · Ẩm
  thực · Lưu trú — đã gỡ cả bốn, `lib/listing-summary.ts`/`compositionLine()` xoá theo).
  · Chip lọc loại = **`CatChipRow`** (kèm số đếm + "Tất cả"); có nút đổi kiểu xem thì chung một
    hàng, chip mang `CHIP_ROW_IN_BAR` (mờ mép phải dưới `sm` để không chui dưới nút).
  · Ẩm thực giữ **bộ lọc DÍNH** riêng (bữa · kiểu · có view · đang mở) — `mt-3 sm:mt-4` vì `py-3`
    trong thanh đã bù phần còn lại.
- ⚠️ **TAB TỔNG QUAN KHÔNG CÒN DẢI DỮ KIỆN DƯỚI TIÊU ĐỀ** (dòng *Nhiều nhất là…*  *N chỗ ngồi có
  view*  *N đã xác minh chính chủ*) — **đã gỡ ở CẢ BỐN mục, đừng thêm lại.** Mỗi mục giờ đi thẳng
  từ tiêu đề vào nội dung. Gỡ theo luôn: prop `facts` của ba component, ba truy vấn
  `activityFacts` · `foodFacts` · `stayFacts`, và `StatRow`/`Stat`/`N` trong `preview-tile.tsx`.
  · Các tab con cũng đã gỡ dải này (xem *Khối mở đầu mọi tab con* ở trên). Thẻ tab Địa điểm
    không còn `bestTime`/`notice` (biên tập yêu cầu) — đừng thêm lại.
  · Đi cùng lần gỡ này: **số chỗ ở đã xác minh** biến khỏi tab tổng quan. Câu giải thích *"Đã xác
    minh = …"* và huy hiệu trên từng thẻ vẫn còn, nên thông điệp không mất.
  · **Thẻ địa điểm CHỈ CÒN TÊN** (ô lớn thêm một câu mô tả) — `bestTime`, loại địa điểm, huy
    hiệu giá và huy hiệu "Lưu ý" đều đã gỡ. Lưới này giờ là ẢNH THUẦN, đừng dán gì lên nữa.
- **`Review.stance` = 5 CÂU CẢM NHẬN, mỗi câu = đúng một số sao** (`REVIEW_STANCES` trong
  `lib/review-meta.ts`): love 5★ *Tuyệt vời, muốn quay lại* · worth 4★ *Đáng đi* · okay 3★ *Bình
  thường* · letdown 2★ *Hơi thất vọng* · bad 1★ *Không nên đi*. Người viết chọn CÂU, điểm tổng hợp
  là **trung bình số sao**. "Đáng đi" = love + worth (`isWorthGoing`). Migration
  `review_stance_5` đổi dữ liệu cũ theo nghĩa: worthOnce → worth, meh → okay.
  · ⚠️ Bản 4 mức cũ quy về sao bằng tỉ lệ cộng/trừ nên Bàu Trắng có đúng một đánh giá "meh" mà
    thẻ hiện **"0,0"** — lý do **thẻ KHÔNG in số sao**, chỉ "3/4 khách thấy đáng đi" và **chỉ khi
    ≥ 3 lượt** (`MIN_REVIEWS`). Luật này giữ nguyên.
- **Mục đánh giá — `place-reviews.tsx` (dùng chung trang điểm đến và `/dia-diem/[slug]`)**: hai cột
  (tổng hợp bên trái dính khi cuộn · danh sách bên phải) ngăn bằng **MỘT vạch dọc, không đóng hộp**.
  Nền trang khác nhau (xám ở điểm đến, trắng ở địa điểm) nên tấm nền riêng chìm ở một trong hai
  nơi; viền thì sai quy ước vì không phần nào là khối bấm được. Cột trái **lấy KẾT LUẬN làm tâm
  điểm**: số lớn là **% thấy đáng đi** ("Vivu-er thấy đáng đi"), điểm sao lùi xuống dòng phụ "★ 3,7
  từ N đánh giá" · **MỘT thanh chia 5 đoạn** theo cảm nhận + chú giải 5 dòng (chấm màu · câu · số
  lượt; bấm để lọc) · nút **Viết đánh giá** (ở đây, không ở góc tiêu đề) · *Điểm cộng* / *Cần lưu ý*
  mỗi nhóm một dòng (nhãn màu xanh / cam bên trái, các mục nối ngang).
  · ⚠️ **Dưới `MIN_REVIEWS` (3, `lib/review-meta.ts`) thì số lớn là ĐIỂM SAO**, không phải phần
    trăm — "100% thấy đáng đi" tính từ một người là con số đánh lừa. Cùng ngưỡng với thẻ địa điểm.
  · Đã thử và BỎ (biên tập chọn quay lại khung hai cột): dải tổng hợp ngang ba cột + lưới đánh giá
    hai cột; và bản "hiện đại" (12/2026): thẻ nền cho từng đánh giá, phân bố mỗi mức một dòng, viên
    nền cho điểm cộng / lưu ý, bỏ vạch dọc.
  · **Mỗi thứ nói MỘT lần**: nhãn điểm cộng / lưu ý CHỈ ở cột tổng hợp (3 + 2 nổi nhất), **không
    lặp dưới từng đánh giá**; dòng phân bố chỉ in SỐ LƯỢT, không in thêm % (thanh màu đã cho tỉ lệ);
    mở sẵn **5** đánh giá.
  · **Lúc CHƯA có đánh giá: GIỮ NGUYÊN khung hai cột** (đánh giá đầu tiên không làm mục đổi
    hình). Trái: "Chưa có đánh giá" + một câu mời + nút **Viết đánh giá** (cùng nút với lúc có
    đánh giá). Phải: **chính thang 5 câu cảm nhận** (chấm màu · câu · số sao), bấm câu nào là mở
    form với câu đó CHỌN SẴN (`presetStance` của `ReviewForm` — KHÁC `initial`: `initial` chuyển
    form sang chế độ "Sửa"). Tiêu đề mục giữ cỡ `lead` như lúc có đánh giá. ⚠️ Đừng quay lại hộp
    viền + nút xanh: hộp viền mà không bấm được là sai quy ước §3.
- **Giá chỉ nói khi CÓ BÁN VÉ** — 6/8 địa điểm Phan Thiết vào tự do nên "Miễn phí" lặp sáu lần
  không phân biệt được gì. Huy hiệu dựng từ `ticketTiers`, cố ý **không rơi về `ticketInfo`**
  (trường đó là câu văn, nhét vào huy hiệu góc ảnh thì vỡ). *Luật này còn hiệu lực cho các mục
  dùng `PhotoBadge` (trải nghiệm · ăn uống · lưu trú); riêng lưới địa điểm đã bỏ hết huy hiệu.*
- ⚠️ **Ở TRANG ĐIỂM ĐẾN: không hover zoom ảnh, không gạch chân tên** (đã gỡ ở `preview-tile.tsx`,
  `experience-preview.tsx`, `place-card.tsx`, `spot-section.tsx` (tab Địa điểm) và thẻ lịch trình mẫu trong `page.tsx`). Dấu hiệu
  bấm được duy nhất của các mục xem trước là **TÊN ĐỔI MÀU** (`group-hover:text-primary`); thẻ nào
  có viền thì viền đổi màu.
  · **Hai trang danh sách `/diem-den` và `/dia-diem` cũng ĐÃ GỠ** zoom ảnh + gạch chân tên
    (`destination-filter.tsx`, `spot-card.tsx`). Thẻ ở đó là ảnh phủ chữ trắng nên không đổi màu tên
    được; dấu hiệu bấm được còn lại là **lớp phủ tối đậm lên** khi rê (`opacity` 80% → 92%) — giữ nó.
- ⚠️ **"Xem tất cả" của các mục xem trước KHÔNG tô nền** (`PreviewAllRow` trong `preview-tile.tsx`,
  dùng chung cho trải nghiệm & ăn uống): nó là **dòng cuối cùng của chính danh sách** — hairline,
  xấp ảnh, con số cỡ `--font-display`, mũi tên ở mép phải. Nổi bật đến từ CON SỐ, không từ màu.
  · ⚠️ Bản tô nền (`color-mix(accent, primary)`) **đã thử và BỎ**: ô "Xem tất cả" của lưới địa
    điểm tô nền được vì nó là MỘT Ô giữa các ô ảnh, còn một mảng màu trải hết bề ngang dưới một
    danh sách chữ là hình khối không có ở đâu khác trên trang — đọc ra như banner dán thêm.
- ⚠️ **`SpotSpotlight` đã gỡ hẳn, đừng dựng lại** — hero ngay trên đã là một dải ảnh tự đổi có
  play/pause, và một bản xem trước không được nặng hơn thứ nó xem trước.
- **Trải nghiệm ở tab tổng quan — `experience-preview.tsx`, CỐ Ý không phải lưới ảnh đều nhau.**
  `Spot` là một CHỖ nên ảnh chính là nội dung; `Activity` là một VIỆC, thứ chốt quyết định là
  **bao lâu · bao nhiêu tiền · mùa nào**. Nên: **một việc dẫn cỡ lớn + chỉ mục các việc còn lại
  kèm ảnh nhỏ** (96px, `R_CTRL`), giá dóng về **mép phải** để so được giữa các dòng. Cũng là cách
  tách nhịp — trước đây trải nghiệm · ăn uống · lưu trú dùng CHUNG một lưới 4 cột nên trang đọc
  ra như lặp.
  · **Mỗi mục chỉ giữ ĐÚNG BỐN thứ**: ảnh · tên · (bao lâu + mùa) · giá. Tên spot và đơn vị khai
    thác để dành cho tab `/hoat-dong` và trang chi tiết — bản xem trước không được nặng ngang thứ
    nó xem trước.
  · ⚠️ **Việc chưa có ảnh thì để Ô XÁM có ký hiệu, KHÔNG rơi về `coverUrl()`** — hàm đó trả ảnh
    stock ngẫu nhiên theo slug, mà một tấm ảnh lạ dán tên "Trải nghiệm nhà thùng nước mắm" còn sai
    hơn là không có ảnh (2/9 việc của Phan Thiết không có ảnh). Query lấy ảnh **lọc
    `kind: "gallery"`, KHÔNG lọc `isCover`** rồi tự hỏi `images[0]`.
  · **Không việc nào có ảnh thật (Tà Xùa) ⇒ bỏ cả ô dẫn lẫn cột ảnh**, chỉ mục chạy hai cột
    (`columns-2`, nhớ `break-inside-avoid` kẻo một dòng bị cắt đôi) — sáu ô xám xếp dọc thì thà
    đừng dựng cột ảnh.
  · **"Miễn phí" KHÔNG lên huy hiệu ảnh** (huy hiệu chỉ dành cho giá có số) nhưng **vẫn hiện ở
    dòng giá**: ở đây chỉ 2/9 việc miễn phí nên nó phân biệt được — khác hẳn lưới địa điểm, nơi
    6/8 nơi vào tự do nên "Miễn phí" lặp sáu lần.
  · ⚠️ **Giá render HAI BẢN, `display` chọn**: dưới `sm` nó đi cùng dòng dữ kiện, từ `sm` mới về
    cột phải. Giữ cột giá ở khổ hẹp thì tên việc bị bóp còn một hai chữ ("Mô tô nước & thể…").
  · **Dòng "xem tất cả" là DÒNG CUỐI của chính chỉ mục** (`PreviewAllRow`): cùng hairline, xấp ảnh
    nằm đúng **cột ảnh**, mũi tên nằm đúng **cột giá** của các dòng trên. Ảnh lấy từ các việc KẾ
    TIẾP (`moreActivityCovers`), **chỉ lấy việc có ảnh thật** — không có tấm nào thì dòng vẫn
    chạy, còn số + mũi tên.
  · ⚠️ `sizes` của ảnh phải ghi bằng **px** (`96px`/`320px`), đừng ghi `rem`: Next không quy ra
    được nên rơi về bề rộng lớn nhất và tải ảnh **3840px** cho một ô 320px.
- **Ẩm thực ở tab tổng quan — `food-menu.tsx`, dựng theo NHỊP MỘT NGÀY**: `Sáng → Trưa → Cà phê →
  Tối → Ăn đêm`, **mỗi bữa đúng một quán**. Đây là trục riêng của phần ăn (các mục kia chọn theo
  thứ tự biên tập), và dữ liệu đỡ được: `meals[]` điền ĐỦ 15/15 quán Phan Thiết, 7/7 quán Tà Xùa.
  Mỗi ô chỉ còn **nhãn bữa · ảnh · tên** — giờ mở cửa và huy hiệu hướng nhìn đã gỡ, chúng sống ở
  tab (nơi có cả huy hiệu "đang mở").
  · **Quán nước tự có chỗ ở ô "Cà phê"** nên không phải tách khối riêng (luật cũ vẫn đúng: KHÔNG
    chia khối theo `venueKind`). Nhưng **vẫn phải truy vấn RIÊNG** — xếp chung rồi cắt thì quán
    nước gần như không bao giờ lọt vào `take` vì đứng cuối theo `order`.
  · **`snack` KHÔNG có ô riêng**: trên dữ liệu thật mọi quán ăn vặt đều kiêm một bữa khác (8/15
    quán Phan Thiết có `snack`), để thành ô chỉ làm loãng dải.
  · **Dòng "xem tất cả" khép lại một ngày ăn** — cùng `PreviewAllRow` với mục trải nghiệm, đặt
    dưới một hairline; riêng ở đây xấp ảnh dùng khuôn NGANG 3:2 như mọi ô trong dải.
    ⚠️ **Ảnh của dải phải lọc theo `slug`, không `skip` theo số ô**: ô nào hiện ra là do
    `pickSlots` chọn THEO BỮA (không phải 5 quán đầu theo `order`), nên trang không biết trước —
    `skip: 5` làm xấp ảnh lặp lại đúng mấy quán vừa hiện ngay bên trên. Trang đưa xuống ứng viên
    kèm `slug`, component tự lọc.
  · **Không quán nào có ảnh thật ⇒ bỏ hẳn ảnh**, dải thành bảng thực đơn bằng chữ (Tà Xùa: 0/7
    quán có ảnh) — cùng luật "ảnh thật hoặc không ảnh" với mục Trải nghiệm.
- **Lưu trú ở tab tổng quan — `stay-directory.tsx`**: 4 thẻ **DỌC 4:5** (khác 3:2 của ăn uống và
  4:3 của trải nghiệm), ảnh để TRƠN không huy hiệu, mỗi thẻ chỉ **ảnh · tên · khu vực**.
  · **Dấu xác minh nằm TRONG dòng tên** (`check` màu `primary`, đi theo chữ cuối nên không trôi ra
    mép phải khi tên xuống hai dòng) — đúng ngữ pháp "tài khoản đã xác minh" mà ai cũng đọc được.
    Cùng màu với huy hiệu ở `/luu-tru/[slug]` và `/kiem-tra`: **cùng một thứ thì cùng một màu**.
  · ⚠️ **Hai câu chữ của mục này ĐÃ GỠ KHỎI TAB TỔNG QUAN** — câu "Đã xác minh = …" dưới tiêu đề
    và câu an toàn cọc ở cuối. Dấu tick tự nói; lời cảnh báo cọc giờ CHỈ còn ở **trang chi tiết
    `/luu-tru/[slug]`** (tab Lưu trú cũng đã gỡ).
  · Khu vực lấy bằng `areaOf(address)` — mẩu cuối không trùng tên điểm đến; **không dùng
    `wardName`** (sau sáp nhập 2025 nó mất sức phân biệt).
- **Đi lại ở tab tổng quan — `transport-brief.tsx`, là một BẢNG SO SÁNH.** Đây là mục duy nhất
  của trang **không được dùng ảnh** (xem §Transport) và cũng là mục duy nhất có dữ liệu so sánh
  được, nên nó dựng thành bảng: **thời gian và giá dóng thành hai cột RỘNG CỐ ĐỊNH** (`sm:w-32` ·
  `sm:w-24`, `tabular-nums`) chạy suốt mọi nhóm — đọc dọc là so được tuyến nào nhanh/rẻ hơn.
  · Nhóm theo **nơi xuất phát**, kèm `distanceKm` cạnh tên nơi đó. "Đi lại tại chỗ" là lưới 2–3
    cột bên dưới, **cùng khổ `56rem`** với bảng trên để cả mục đọc ra MỘT bảng chứ không phải hai
    danh sách rời.
  · Mô tả, nhà xe, hotline, cảnh báo của từng tuyến **để dành cho `/di-chuyen`** — bản xem trước
    chỉ trả lời *từ đâu · bằng gì · bao lâu · bao nhiêu*.
  · ⚠️ **"Phổ biến" để XÁM, không mượn màu cam**: nó là ghi chú trung tính, không phải cảnh báo
    (bản cũ dùng `text-warm-ink`, lệch quy ước màu §3).
- **Thời tiết ở tab tổng quan — `weather-forecast.tsx` + `lib/weather.ts` (MET Norway Locationforecast 2.0)**:
  mục đầu của nhóm *lên kế hoạch*. Trái: "Bây giờ" (+ gió/ẩm/mây) · dòng xanh *ngày đẹp/ít mưa nhất* (bỏ qua hôm nay
  vì chỉ còn nửa ngày) · biểu đồ 24 giờ (mỗi 3 giờ). Phải: 7 ngày, vạch nhiệt trên CÙNG một thang, mưa chỉ in khi ≥ 0,5 mm.
  Ở hero kiểu `cover`, thời tiết là **một mẩu trong dòng số liệu** (`HeroWeatherInline`: icon · **27°** · trạng thái, bấm → `#thoi-tiet`, không khung); `center`/`classic` vẫn dùng thẻ `HeroWeather` — **MỘT hàng `h-12`: icon · nhiệt độ · trạng thái · "7 ngày ›"**; cao/thấp, ẩm, gió, 3 ngày tới đã gỡ (đã có ở mục bên dưới), đừng thêm lại; skeleton cả ba kiểu hero chừa chỗ cho thẻ này. Ban đêm icon đổi sang
  trăng (`weatherGlyph(kind, night)`, `night` đọc từ hậu tố `_night` của MET).
  Toạ độ `Place.lat/lng` → `PLACE_COORDS`; không có toạ độ hoặc API hỏng/quá 4s ⇒ **mục biến mất**, không báo lỗi.
  · ⚠️ Điều khoản MET **bắt buộc** `User-Agent` định danh (thiếu là 403), cache (`revalidate` 30 phút), toạ độ ≤ 4 số lẻ, và
    **ghi nguồn "MET Norway"** (CC BY 4.0) — dòng chân của mục, đừng gỡ. Đặt `MET_USER_AGENT` (tên app + liên hệ) ở môi trường thật.
  · Ngày tính theo giờ VN (UTC+7 cố định). Hình của ngày = cái XẤU hơn trong hai khung 6 giờ ban ngày (07–13, 13–19).
- **Lịch trình mẫu ở tab tổng quan — `trip-template-preview.tsx`, HÀNH TRÌNH BẰNG ẢNH**: mỗi mẫu
  một hàng (hairline), trái là tên + số điểm dừng, phải là chuỗi NGÀY nối bằng một vạch — mỗi
  ngày một **xấp ảnh 44px** (≤3 ảnh THẬT của điểm dừng trong ngày, `kind: "gallery"`, bỏ chỗ ở)
  + "Ngày N" + tiêu đề ngày. Ngày không ảnh ⇒ ô vuông in SỐ NGÀY (và bỏ nhãn "Ngày N" lặp lại);
  nhờ vậy Tà Xùa (0 ảnh) vẫn cùng một hình.
  · ⚠️ **Cột ngày RỘNG CỐ ĐỊNH** (`--day-w` 9.5rem / 12rem), không chia đều bề ngang — để "Ngày 2"
    của mọi mẫu dóng cùng một cột. Danh sách phải **`w-max`**: giãn theo cột thì phép `calc(%)`
    điểm cuối vạch nối sai, vạch chạy quá xấp cuối.
  · **Không in số NGÀY** ở đầu hàng — tiêu đề mẫu ("3 ngày 2 đêm") đã nói.
  · Đã thử và BỎ: thẻ viền kèm trục ngày + 3 điểm dừng/ngày (cao ~1.000px) · lưới thẻ chữ đánh số
    ngày (mục duy nhất không hình) · thẻ ảnh 16:10 + tên + mô tả (đọc ra như danh sách BLOG).
- **Bài viết cuối trang — `related-posts.tsx` (dùng chung cho điểm đến · địa điểm · hoạt động · lưu
  trú), KIỂU TẠP CHÍ — BÀI NÀO CŨNG CÓ ẢNH** (biên tập yêu cầu; không có bìa thì `coverUrl`):
  bài dẫn bên trái (từ `lg` ảnh tự kéo cao theo cột phải — `lg:aspect-auto lg:flex-1`; `sm`–`lg`
  thì nằm ngang ảnh trái chữ phải) + các bài còn lại bên phải, mỗi dòng **ảnh 4:3 ở mép PHẢI**
  (chỉ mục Trải nghiệm phía trên đã để ảnh bên trái). Chỉ 1 bài ⇒ bài dẫn trải ngang.
  · Đã thử và BỎ: bài dẫn + hàng cột CHỮ không ảnh bên dưới.
  · Ở trang điểm đến: lấy cả bài gắn vào **listing của nơi đó** (bài "Bãi biển Mũi Né" gắn Spot,
    không gắn Phan Thiết), và **loại bài Di chuyển** khi `Transport` tắt — nó đã có mục riêng.
  · Không còn lượt thích/bình luận trên thẻ, không `rounded-full`/`rounded-2xl`, không nhấc thẻ khi
    hover — tên đổi màu là đủ.
- **Lưu trú Ở TAB CON — "Ở đâu tại …", MỘT LƯỚI, xác minh nói NHẸ** (biên tập yêu cầu): không
  tách nhóm theo `isVerified`, không dải cảnh báo cọc, không làm nhạt ảnh chỗ chưa xác minh. Chỉ
  còn **huy hiệu "Đã xác minh" góc trên–trái ẢNH** (nền primary); chưa xác minh thì KHÔNG nhãn gì,
  và dòng tên KHÔNG có tick (biên tập chọn nhãn trong ảnh thay cho tick — khác tab tổng quan).
  Đừng dựng lại hai nhóm / dải an toàn ở tab này.
  Thẻ giữ tối thiểu; kênh liên hệ/tag/chính sách cọc **chỉ ở popup / trang chi tiết**.
  · Thẻ có HAI đích tách bằng VỊ TRÍ: link thật ở TÊN + `after:absolute after:inset-0`
    (**đừng bọc cả thẻ trong `<a>` rồi nhét `<button>` vào** — HTML không cho lồng).
  · ⚠️ **"Xem nhanh" có HAI bản tách bằng `@media (pointer: …)`**, không phải breakpoint bề
    ngang — thứ quyết định là **có chuột hay không**. Ẩn bằng **`display`** chứ không bằng
    `opacity` (để bản bị ẩn biến khỏi cây trợ năng). **Đừng gộp lại thành một.**
  · ⚠️ Component này **KHÔNG dùng màu cứng** — theme có `primary`/`warm`, dùng token thì dark
    mode mới đúng.

### Màn hình Ẩm thực

- **Popup chi tiết** hai cột từ `lg`, thanh ghim đáy với **"Chỉ đường"** làm nút chính; khoá
  `lg:h-[min(88vh,44rem)]` — để cao tự do thì ảnh hụt lại và hở mảng trắng. Cột phải xếp theo
  THỨ TỰ QUYẾT ĐỊNH, **giờ mở cửa ở TRÊN mô tả**.
  · Cột phải (`eatery-detail.tsx`): loại · tên · **trạng thái mở cửa NGAY DƯỚI TÊN** (chấm + chữ,
    màu `-ink`) · nút lịch trình → hàng *giờ · đẹp nhất (xanh) · lưu ý (cam)* → mô tả → hàng *hợp
    bữa · nhìn ra · địa chỉ (+ bản đồ gập) · điện thoại*. Hàng kẻ hairline, **không hộp nền/viền**.
  · **Mỗi thứ nói MỘT lần**: KHÔNG huy hiệu trạng thái / hướng nhìn trên ảnh, KHÔNG dòng khu vực
    dưới tên (đã có Địa chỉ), KHÔNG thẻ "Xem thực đơn" — lối vào thực đơn DUY NHẤT là công tắc
    **"Ảnh quán N | Thực đơn N"** góc trái–trên ảnh. `tags` không hiện (nhãn lọc nội bộ).
  · ⚠️ **Góc phải–trên của ảnh để TRỐNG**: nút đóng của popup nằm đó (trên mobile ảnh ở trên
    cùng). Số đếm "2/8" cũ từng đè lên nó — dải ảnh nhỏ đã nói đang ở tấm nào, không cần số.
- **MỘT carousel cho cả ảnh quán lẫn ảnh thực đơn** (`@/components/ui/carousel` trên embla) —
  **không tự viết bộ chuyển ảnh**; khác nhau chỉ ở `cover` vs `contain`.
  · Mũi tên phải **tự dựng đè lên ảnh** (mặc định neo `-left-12`, tức NGOÀI khung); ẩn dưới `sm`.
  · Dải ảnh nhỏ cần **`-m-1 p-1`** — vòng `ring` vẽ RA NGOÀI khung, không chừa chỗ thì
    `overflow-x-auto` cắt cụt viền.
- **Thực đơn = ẢNH, không phải bảng món** (**không có bảng `MenuItem`**): giá món sẽ sai một
  cách vô hình. Ảnh menu **không bao giờ bị cắt** (`contain`) — giá trị nằm ở CHỮ.
- **"Giờ này còn mở không" là thông tin đắt nhất của trang** (`lib/opening-hours.ts`):
  · tính theo **giờ Việt Nam** (`Asia/Ho_Chi_Minh`), KHÔNG theo đồng hồ máy;
  · chỉ chạy **ở client** (`useEffect` + tick 60s) — server không biết "bây giờ" của người xem
    và trang thì được cache;
  · chuỗi giờ đọc không được → **không hiện huy hiệu**, tuyệt đối không đoán.
- **KHÔNG chia khối theo `venueKind`** — trục đó không sạch trong dữ liệu thật (quán `eat` vẫn
  có `viewType`, quán `both` bị đếm hai lần). Trục BỮA diễn đạt chính xác hơn.
- ⚠️ **Đừng thêm lại trường văn xuôi tự do trên `Place`** (`foodIntro`/`foodTips`/`getToIntro`/
  `getAroundIntro` đã xoá khỏi schema): CMS không có ô nhập nên chỉ seed ghi được, nội dung
  đóng băng theo lần seed. Thông tin thực địa sống ở trường có cấu trúc của chính mục đó; dài
  hơn nữa thì là một bài blog.

## Trang chủ

- Hero đổi ảnh mỗi 7s, **chữ KHÔNG đổi theo ảnh**. ⚠️ **A11Y/SEO:** `<h1>` luôn chứa MỘT tên cố
  định (`sr-only`), phần chạy chữ là trang trí nên `aria-hidden`.
- ⚠️ **`hero-pan` đòi section phải `overflow-hidden`** — `<Image fill>` chỉ NEO theo section chứ
  không bị nó cắt, nên ảnh phóng 1.07 tràn xuống dưới hero thành một dải lạc lõng.
- ⚠️ **Không keyframe nào được đụng `opacity`** — hiệu ứng không được là điều kiện để chữ nhìn
  thấy được (bản hero cũ từng ra một tấm ảnh trắng trơn khi chụp kiểm).
- Chiều cao hero `min-h-[min(86svh,52rem)]`, **không phải `h-` cứng**. Bảng màu hero viết
  **thẳng mã màu, không qua token** — token lật theo theme, còn hero tối ở cả hai theme.
- **CỐ Ý KHÔNG đếm số tỉnh** ở dải số liệu ("18/34" đọc ra như thanh tiến trình dang dở). Lưới
  khai `grid-cols-2` **từ khổ nhỏ nhất** — không khai cột thì track co theo max-content và tràn.

### `CtaButton`

Ba tone: `surface` (nền brand) · `photo` (trắng, trên ảnh) · `glass` (kính mờ, nút phụ).

- `photo` dùng `text-neutral-900` **không phải `text-foreground`** (viên nút trắng không đổi
  theo theme). `surface` dùng `bg-brand` **không phải `bg-primary`** (`--primary` tự sáng lên
  trong `.dark` → nút đục ra hai sắc xanh).
- ⚠️ **`bg-brand` + `bg-gradient-to-b` triệt tiêu nhau qua `cn()`** — tailwind-merge xếp cả hai
  vào nhóm `bg-`, cái sau nuốt cái trước → nút ra nền TRẮNG với bóng xanh dưới chân. Viết
  chuyển sắc bằng thuộc tính tuỳ ý (`[background-image:linear-gradient(...)]`).

## `/ban-do`

**Trả lời câu hỏi KHÔNG GIAN, không phải bản sao của `/diem-den`.** Hai chế độ: **Quanh đây**
(chọn mốc → `getDistances()` OSRM table một lượt → xếp theo giờ lái, lọc ≤2/4/6 giờ) và **Đo
chuyến** (bấm theo thứ tự → `getRoute()` + `legs[]` → tổng km/giờ → nút tạo lịch trình).

- **Ngưỡng lọc là GIỜ LÁI, không phải bán kính km — và không có vòng tròn**: bản km nói dối
  ngay trên dữ liệu thật (lọc "200 km" đường chim bay nhưng hàng ghi "376 km · 4 giờ 31"). Nơi
  ngoài ngưỡng **mờ đi** chứ không biến mất.
- **OSRM ngoài tầm tay** (máy chủ demo, không SLA): hỏng hoặc đang chờ thì **không lọc**, chỉ
  xếp theo đường chim bay và nói thẳng ở dòng đếm.
- ⚠️ **Trạng thái pin NƯỚNG vào icon**, không `classList.toggle` sau khi dựng — markercluster
  tạo lại phần tử marker mỗi lần gom/tách cụm nên class gắn sau biến mất.
- ⚠️ **Đừng dùng `L.circle(...).getBounds()` để canh khung** — hàm đó đọc `this._map`, circle
  chưa gắn vào bản đồ sẽ ném `layerPointToLatLng` của `undefined`.
- **Khung nhìn do PANEL quyết định** (prop `focus` + `token`), bản đồ chỉ thi hành.
- Popup dựng bằng `innerHTML` → **chữ nghĩa nằm ở `.dl-pop*` trong `globals.css`, KHÔNG viết
  class Tailwind trong template string**.
- **Đã bỏ, đừng thêm lại**: ô tìm kiếm · chip lọc miền · lọc "Nổi bật" · lớp "Địa điểm chi
  tiết" · chỉ đường A→B từ GPS.
- ⚠️ **Bản đồ chỉ thấy nơi CÓ toạ độ**; số vắng mặt gần như toàn là tỉnh.
  `getDestinationMapPoints()` lấy theo thứ tự `Place.lat/lng` → `PLACE_COORDS` → trọng tâm listing.

## `/tai-khoan/da-den`

Bản đồ 34 tỉnh + checklist **chung một state**; là nơi duy nhất của site **xuất ra một tấm ảnh
để chia sẻ** (`buildShareCard`).

- **Ô đánh dấu VUÔNG** (`R_BADGE`) + glyph **`tick`** (tick TRẦN). Đừng nhét `check` vào —
  `check` là tick **trong vòng tròn**, lồng vào ô vuông đặc thì ra một đốm tròn.
- ⚠️ **Lỗi hydration im lặng đã sửa — đừng dựng lại:** `<title>` trong SVG của `VietnamMap`
  từng nhận **hai** biểu thức con. Hai child liền nhau thì React SSR phải chèn dấu ngăn mà
  `<title>` của SVG không giữ được → cây lệch, React dựng lại cả nhánh (chỉ hiện thành "1
  Issue" trong overlay dev). **Ghép chuỗi trong JS để `<title>` có đúng MỘT child.**
- **Tuỳ chỉnh lưu theo người** ở `User.mapCardOptions` (Json), đọc/ghi qua
  **`parseMapCardOptions()`** — **mọi lối vào ra đều phải qua hàm đó, kể cả lúc ghi**: cột Json
  không có schema nên đây là chỗ duy nhất được phép tin dữ liệu. Không dùng `localStorage`
  (đổi máy là mất, hỏng đúng lời hứa "chỉnh một lần"). Trang đọc **ở server** rồi truyền xuống
  `initialOptions`.
- ⚠️ **`accent` chỉ tô MẢNG, không bao giờ tô CHỮ** — hex người dùng tự chọn nên không ai bảo
  đảm nó đọc được (cam mặc định `#e3852f` chỉ ~2,5:1). Tick để **trắng cứng**; tỉnh đã đến tô
  qua `style` nên hover đổi bằng **độ mờ**.
- **Ba dòng chữ của ảnh là CỐ ĐỊNH** (`MAP_CARD_TEXT`) — nhãn và tiêu đề là GIỌNG của sản phẩm,
  dòng chân phải nói đúng một việc: tấm ảnh này tạo ở đâu. Ô duy nhất còn sửa được là **TÊN**,
  điền sẵn từ tài khoản; nhưng khi bản ghi **đã có** khoá `name` — kể cả chuỗi rỗng — **thì tôn
  trọng**, nếu không người cố tình bỏ tên sẽ không bao giờ bỏ được.
  · ⚠️ **KHÔNG nhét tên miền vào dòng chân** — dự án chưa chốt domain ở bất kỳ đâu trong mã
    nguồn, viết đại một cái là in thông tin sai lên ảnh người ta đem đi chia sẻ.
- **HAI NÚT**: "Tuỳ chỉnh" (nút chính là **Lưu thay đổi**; "Đặt lại" chỉ đổi bản nháp) và
  **"Xuất ảnh"** (tải PNG ngay) — chỉnh là việc làm một lần, xuất ảnh là việc làm lại nhiều lần.
- **Tấm ảnh xuất ra phải nói cùng hình với trang** — đổi hình ở trang thì đổi luôn ở
  `checklistItem` / `mapBlock`.

---

# 4. Kỹ thuật

**Next.js 16** (App Router, RSC) + **React 19** · **TypeScript** strict (`@/*` → `src/*`) ·
**Tailwind v4** · **shadcn/ui** (`new-york`) trên **Radix** · **Prisma 7 + PostgreSQL**
(client sinh ra `src/generated/prisma`, adapter `@prisma/adapter-pg`) · **Auth.js v5** ·
**pnpm bắt buộc** — máy có sẵn npm/npx nhưng đừng dùng: lockfile của dự án là
`pnpm-lock.yaml`, chạy `npm install` là sinh lockfile thứ hai và cây phụ thuộc lệch đi.

Thư viện lớn — **đừng thêm gói trùng vai trò**: `leaflet` + `react-leaflet` +
`leaflet.markercluster` (luôn `ssr: false`, xem `components/map/*-inner.tsx`) · `uploadthing` ·
`@tiptap/*` · `ably` (không key → rơi về polling) · `posthog-js` (không key → no-op) ·
`recharts` · **`embla-carousel-react` là bộ carousel DUY NHẤT** · `sonner` · `vaul` · `cmdk` ·
`qrcode.react` · `zod`.

```bash
pnpm dev · build · start · lint · exec tsc --noEmit
pnpm add <pkg>                     # KHÔNG dùng npm install
pnpm dlx shadcn@latest add <component>
pnpm check:loading                 # kiểm màn chờ chuyển trang
pnpm exec prisma generate          # BẮT BUỘC sau khi đổi schema
pnpm exec prisma migrate dev · studio
pnpm set-role <email> [role] · pnpm seed:*
```

## Quy ước & bẫy

- ⚠️ **`proxy.ts` chứ không phải `middleware.ts`** (Next 16 đổi tên quy ước). Đặt ở
  `src/proxy.ts`, export default.
- ⚠️ **`experimental.appNewScrollHandler: true` BẮT BUỘC GIỮ** — bộ xử lý cuộn cũ của Next lấy
  `findDOMNode` của segment, mà React hoist thẻ metadata lên `<head>` nên nó bắt được một
  `<script>`/`<meta>` rỗng, đi hết anh em trong `<head>` rồi **thoát mà không cuộn gì**. Hệ quả:
  bấm từ trang danh sách (đang cuộn giữa trang) sang trang chi tiết thì trang mới mở ra ở lưng
  hoặc **rơi hẳn xuống đáy** (vị trí cuộn bị kẹp theo màn chờ thấp, rồi scroll anchoring đẩy
  xuống khi nội dung thật cao lên). Typecheck · lint · build đều sạch, không gì báo.
- **Server Components mặc định**; chỉ `"use client"` khi thật sự cần. Truy vấn dữ liệu làm ở
  Server Component.
- ⚠️ **Auth split config (BẮT BUỘC giữ):** `auth.config.ts` edge-safe (**KHÔNG import Prisma**)
  cho `proxy.ts`; `auth.ts` thêm `PrismaAdapter` + JWT strategy cho server component/route
  handler. **Đừng import `@/auth` vào `proxy.ts`** — vỡ edge runtime.
- ⚠️ **Hằng dùng chung giữa server và client PHẢI nằm trong `lib/`**, không trong module
  `"use client"`. Nhìn từ Server Component, export của module client chỉ là một *client
  reference* — gọi vào sẽ ném "is not a function" **lúc chạy**, trong khi `tsc` và `lint` đều
  xanh. Không có gì bắt được lỗi này ngoài việc mở trang lên xem.
- **Prisma**: luôn import từ `@/lib/prisma` (singleton). **Schema là nguồn chân lý.**
  · ⚠️ Singleton dev nằm trên `globalThis` nên sống qua tải nóng — `lib/prisma.ts` **so lớp
    `PrismaClient`** để tạo lại client sau `prisma generate`. Gỡ đoạn đó là quay lại cảnh cột mới
    báo `Unknown argument` cho tới khi khởi động lại server.
- **Vai trò** `user`/`editor`/`admin` nhét vào JWT khi đăng nhập; `/cms` chặn ở `proxy.ts`
  **và** kiểm lại trong page. Đặt admin: đăng nhập 1 lần → `pnpm set-role <email> admin` →
  đăng xuất/đăng nhập lại.
- ⚠️ **`NEXT_PUBLIC_*` KHÔNG phải chỗ giấu bí mật** (Next nhúng thẳng vào bundle). Đổi biến
  `NEXT_PUBLIC_*` **phải khởi động lại dev server**.
- ⚠️ **Keyframes phải được một class trong `globals.css` tham chiếu.** Đặt `animation` chỉ bằng
  inline style thì **Lightning CSS loại @keyframes khi build** — hiệu ứng chết im lặng ở prod.
- **Comment trong mã nguồn: chỉ giữ thứ NGĂN MỘT LỖI** (dự án đã quét một lượt, xoá ~7.200
  dòng còn ~400). GIỮ: directive · bất biến và bẫy mà đọc code không thấy được · lý do một
  dòng code trông vô lý lại phải viết như vậy — một đến ba dòng. XOÁ: kể lại code đang làm gì ·
  sơ đồ ASCII · lịch sử "đã thử và bỏ" · lý lẽ thiết kế dài. **Lý lẽ thiết kế sống ở tài liệu,
  không nằm trong file code.**
- Trước khi báo "đã xong": chạy **`pnpm exec tsc --noEmit`** và **`pnpm lint`**.

## Màn chờ chuyển trang

> ⚠️ **`loading.tsx` phải nằm trong một SEGMENT URL THẬT.** `(site)` là **route group** — không
> tạo segment nào trong URL nên `(site)/loading.tsx` **không chạy** cho route lồng bên dưới.
> Lỗi này **không có gì báo**: typecheck/lint/build đều sạch, trang vẫn chạy, chỉ là màn chờ im
> lặng. Vì vậy có **`pnpm check:loading`** (Chrome headless qua CDP, bóp mạng 3G, BẤM THẬT một
> link rồi xem `.page-loading` có vào DOM không). Thêm route mới → thêm một dòng vào `CASES`.

- ⚠️ **`html { overflow-anchor: none }` trong `globals.css` BẮT BUỘC GIỮ** (bạn đồng hành của cờ
  `appNewScrollHandler` ở trên, nhưng là ca KHÁC: **tải lại trang**). Trang stream theo Suspense
  nên lúc trình duyệt khôi phục vị trí cuộn, tài liệu mới chỉ cao bằng màn chờ ⇒ vị trí bị **kẹp
  xuống đáy khung ngắn đó**, neo rơi trúng chân trang, rồi nội dung thật cao lên mà neo vẫn giữ
  chân trang trong tầm nhìn ⇒ **cả trang nhảy xuống ĐÁY**. Hay gặp nhất khi dev server tự tải lại.
  · Chỉ tắt ở khung cuộn GỐC — mọi khung cuộn con vẫn giữ scroll anchoring.
  · Đổi lại: trang nào stream chậm thì F5 về gần đỉnh thay vì đúng chỗ cũ (lệch ~150–250px).
    Khôi phục đúng vị trí đòi `scrollRestoration = "manual"` + tự lưu/khôi phục, **chưa làm**.
- ⚠️ **Màn chờ hiện NGAY, đủ đậm — KHÔNG hoãn, KHÔNG mờ dần** (`.page-loading` chỉ còn là dấu cho
  `check:loading`). Bản cũ hoãn 120ms rồi mờ dần, nhưng App Router gỡ trang cũ ĐÚNG lúc màn chờ vào ⇒
  khoảng hoãn chỉ để lộ nền trắng: đo được trắng ~130ms ở MỌI lần chuyển trang có màn chờ, và tab của
  điểm đến nháy HAI lần (màn chờ `[placeSlug]` rồi `(tabs)`, mỗi cái tự mờ dần lại từ 0).
- **Trang công khai dùng SKELETON theo hình của chính trang**, ghép từ bộ khối dựng
  `components/site/skeletons.tsx` (`SkeletonPage` · `PhotoBannerSkeleton` · `DetailHeroSkeleton` ·
  `NavBarSkeleton` · `DetailBodySkeleton` · `CardGrid`…). `PageLoading` (logo quay) chỉ còn là màn
  dự phòng: gốc `app/loading.tsx` và các trang soạn chuyến.
  · **Luôn bọc trong `SkeletonPage`** — nó mang lớp `page-loading` (`check:loading`
    dò) và `<LoadingFlag/>` (đục header phủ ảnh khi chưa có hero bên dưới).
  · Mảng hero của skeleton dùng **mã màu cứng tối** (`#1d2420`, thanh `white/15`) như hero thật.
  · ⚠️ **Trang mở bằng hero ẢNH TỐI ⇒ truyền dải hero qua prop `hero` của `SkeletonPage`** (ba trang danh
    sách, tổng quan điểm đến kiểu `center`/`cover`). Prop đó bỏ `LoadingFlag`, nên header giữ TRONG SUỐT
    như trên hero thật; để trong `children` thì header đục trắng đè lên mảng tối suốt lúc chờ.
  · **Trang danh sách động tải trước TOÀN BỘ** qua `prefetchFor(href)` (`lib/prefetch.ts`, gắn ở
    header · `BottomNav` · menu mobile · `HeroLink`): mặc định Next chỉ tải trước tới `loading.tsx`
    với trang đọc `searchParams`/phiên ⇒ lần nào cũng hiện màn chờ. Chỉ chạy ở production — ở dev
    vẫn thấy màn chờ, đó là lưới an toàn ở trên. Đừng thêm `/ban-do` (payload bản đồ nặng).
  · ⚠️ **Một `loading.tsx` bọc cả route CON không có `loading.tsx` riêng** — logo quay thì vô hại,
    skeleton thì sai hình. Hai chỗ đã phải đọc `usePathname()`: `lich-trinh/loading.tsx` (chỉ vẽ
    dải hero ở đúng `/lich-trinh`, còn `cua-toi/*` về `PageLoading`) và `[placeSlug]/loading.tsx`
    (layout `(tabs)` là async nên treo Ở TRÊN `(tabs)/loading.tsx` ⇒ vào trang/tab từ ngoài rơi vào
    boundary này; sâu hơn 2 đoạn thì vẽ hero THU GỌN). **Thêm route con mới dưới một trang
    có skeleton ⇒ cho nó `loading.tsx` riêng hoặc rẽ nhánh theo pathname.**
  · Đổi bố cục trang nào thì sửa skeleton của trang đó — không gì báo khi hai bên lệch nhau.
- **Tab con của trang điểm đến có màn chờ RIÊNG** (`(tabs)/loading.tsx`): khung xám nội tuyến,
  **không** dùng `PageLoading`; tự `min-h-svh` (xem luật cuộn ở §2).
  · Chỉ vẽ THÂN (hero + `PlaceTabs` nằm ở layout, không dựng lại) — của tab, hoặc của Tổng quan
    (đúng 2 đoạn: Tổng quan cũng nằm trong group nên đổi tab về đó cũng qua boundary này). `loading.tsx` không có
    `params` nên là client component đọc **`usePathname()`** để chọn khung: Địa điểm/Trải nghiệm
    (chip + nút đổi kiểu xem) · Lưu trú (chip, thẻ có dòng loại) · Ẩm thực (thanh lọc dính 2 hàng +
    dòng đếm) · Di chuyển (bài viết + mục lục từ `lg`). ⚠️ **Đổi bố cục một tab thì sửa khung tương
    ứng ở đây** — không gì báo khi hai bên lệch nhau. Giữ lớp `page-loading` (`check:loading` dò nó).

## PWA

- ⚠️ **Đổi `sw.js` thì PHẢI tăng `VERSION`**, nếu không cache cũ không bị dọn.
- SW **chỉ chạy ở production**; ở dev `PwaRegister` chủ động gỡ mọi SW và xoá cache.
- Chiến lược: điều hướng = network-first (mất mạng → bản đã xem → `/offline`); `/_next/static`
  + `/fonts` = cache-first; ảnh = stale-while-revalidate. Chỉ chặn `mode === "navigate"` —
  prefetch RSC cố ý để nguyên cho mạng.
- **Không cache khu vực cá nhân** (`NEVER_CACHE`). Thêm route riêng tư mới thì nhớ thêm vào đây
  **và** `HIDDEN_ON` trong `install-prompt.tsx`.
- ⚠️ **Đừng khai `icons` trong `generateMetadata`** — khai MỘT khoá là đè lên cả bộ file
  convention (`src/app/icon.png`, `apple-icon.png`), HTML mất sạch `<link rel="icon">`.
- **Favicon KHÔNG dùng mascot đầy đủ** (ở 16px nó rã thành một ô xanh đặc) — `pnpm
  build:favicon` dựng bản rút gọn, ô ĐẶC không trong suốt.
- Cố ý **chưa** đặt `viewportFit: "cover"`: `BackToTop` chưa chừa `safe-area-inset`.

---

# 5. Tài liệu riêng & phạm vi

**`docs/` — đọc trước khi động vào tính năng tương ứng, đừng phân tích lại từ đầu:**

| File | Trạng thái |
|---|---|
| [`docs/lich-trinh.md`](docs/lich-trinh.md) — schema `Trip`/`TripDay`/`TripItem`, máy tính giờ + cảnh báo giờ mở cửa, lịch trình mẫu, chia sẻ | **ĐÃ DỰNG v1** — bản đồ mã nguồn §12, còn thiếu §13 |
| [`docs/lich-trinh-cong-cu-nhom.md`](docs/lich-trinh-cong-cu-nhom.md) — ghi chú · đồ mang theo · chi phí | **ĐÃ DỰNG XONG**; mục *Phân công* bỏ hẳn |
| [`docs/lich-trinh-cong-tac.md`](docs/lich-trinh-cong-tac.md) — nhiều người cùng sửa, `TripMember`, `Trip.version`, tự cập nhật | **ĐÃ DỰNG** — kéo–thả gửi ý định, hỏi `version` 15s (§3, §5) |

**Đã chạy:** trang chủ · cây điểm đến · bản đồ (`/ban-do`, `/diem-den/[slug]/ban-do`) · trang
chi tiết `/dia-diem` `/hoat-dong` `/luu-tru` · blog · tìm kiếm · cộng đồng *(lối vào tạm ẩn)* ·
uy tín `/kiem-tra` `/sale` *(tạm ẩn)* · lịch trình (mẫu + `cua-toi` + `/s/[shareId]`) ·
`/tai-khoan/da-den` · `/thong-bao` · PWA đầy đủ · `BottomNav` · đếm lượt xem · review · Ably &
PostHog (tuỳ chọn). **CMS** `/cms` (gate admin/editor): CRUD đầy đủ cho mọi entity + analytics,
community + reports, reviews, sales, scam-reports, media, users, export, settings, lich-trinh.

**Dữ liệu mẫu:** 12 script seed; hai điểm đến dày nhất để thử giao diện là **Phan Thiết**
(dish-led) và **Tà Xùa** (view-led).
> ⚠️ `trip-ta-xua` cố ý chỉ 2N1Đ / 6 mục — Tà Xùa là điểm đến view-led, cả chuyến xoay quanh
> một việc. **Đừng "làm dày" nó cho cân với Phan Thiết**: nhồi điểm cho đủ ba ngày là bịa ra
> một chuyến không ai đi.

**Chỉ `ComingSoon`:** `/dich-vu` `/thue-xe` `/trai-nghiem` `/luu-tru` (trang index —
`/luu-tru/[slug]` thì đã chạy) `/lien-he` `/cau-hoi-thuong-gap` `/dieu-khoan` `/bao-mat`.

**Bước kế tiếp:** việc treo của Lịch trình ([`docs/lich-trinh.md`](docs/lich-trinh.md) §13) —
**kéo–thả** thay nút ▲▼, **lưu offline**, và điền toạ độ cho các tỉnh còn thiếu
(`pnpm backfill:place-coords` chỉ phủ được điểm đến).
