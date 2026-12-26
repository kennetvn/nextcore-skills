# Làm style giao diện với MoonSilver, từng bước

[English](GUIDE.md) · [Ca đã sửa](CASES.md) · [Token](tokens/tokens.css) · [Thành phần](components/components.css) · [Demo](../../../../showcase/moonsilver/demo/index.html) · **[Điện thoại](MOBILE.vi.md)**

MoonSilver là ngôn ngữ thiết kế của **NextCore Browser**: một trạm điều khiển bình tĩnh cho một người làm nhiều việc cùng lúc.
Tối, sâu, vài điểm sáng có nghĩa. Tài liệu này là thứ tự làm việc; bỏ một bước thì màn bị trôi.

Trước mọi lớp: [liêm chính giao diện](../../skills/nextcore-design/references/interface-integrity.vi.md), gồm logo hãng, số thật, riêng tư, lời nhắc trung thực. Nó đứng trên mọi luật phong cách bên dưới.

Năm lớp: **1 nền tảng** (token) · **2 thành phần** · **3 mẫu màn** · **4 lời văn** · **5 ca đã sửa**.
Dựng từ dưới lên; không chỉnh ở lớp trên thứ mà lớp dưới đã quyết.

## 0. Màn này để làm gì

Viết một câu: *ai* mở nó, *quyết gì* ở đây. «Người dùng xem việc nào hỏng đêm qua và chạy lại một việc.»
Cần hai câu thì là hai màn. Câu đó quyết định nút chính duy nhất.

## 1. Đọc đề, liệt kê trạng thái

Viết dữ liệu trước, đúng hình dạng thật, giá trị bịa: 4 dòng, một hỏng, một đang chờ. Rồi liệt kê trạng thái của màn:
**rỗng · đang tải · lỗi · một phần · đầy · chữ dài · một mục**. Trạng thái không thể xảy ra ghi «không áp dụng», không vẽ cho đủ.
[Mẫu trạng thái](patterns/states.html) cho ba trạng thái hay bị quên.

## 2. Chọn token, không chọn giá trị

| Cần | Token | Luật |
|---|---|---|
| nền trang / khối / thẻ | `--ms-void` / `--ms-deep` / `--ms-s1` | ~70 / 20 / 10 % màn |
| chữ | `--ms-ink` · `--ms-ink2` · `--ms-ink3` | thân từ ink2 trở lên; ink3 chỉ cho gợi ý (≥ 4,5:1 trên void) |
| hành động chính duy nhất | `--ms-btn` | ≤ 3 % màn, **một nút mỗi màn** |
| nhấn (một chữ trong tiêu đề, tab đang chọn) | `--ms-acc*` | ≤ 5 % |
| trạng thái | `--ms-ok · bad · wait · skip` | chỉ trạng thái, không trang trí |
| khoảng cách | `--ms-sp-1…7` (4 · 8 · 12 · 16 · 24 · 32 · 48) | không có giá trị giữa các bậc |
| bo góc | `--ms-r-sm 6 · md 10 · lg 14 · pill` | nút/ô nhập md, thẻ/làn/hộp thoại lg |
| cao điều khiển | `--ms-h-sm 32 · md 36 · lg 44` | cảm ứng (≤ 720 px) luôn 44 |
| độ sâu | `--ms-z-flat · raise · float` | mờ nền chỉ cho thanh và lớp nổi |
| chuyển động | `--ms-t-fast .15 · base .25`, `--ms-ease` | chỉ transform / opacity; tôn trọng reduced-motion |

Không có trong bảng nghĩa là chưa cần. Mã màu hex, khoảng cách `13px` hay bo `7px` trong tệp màn là lỗi.

## 3. Dựng bằng thành phần, không vẽ tay

Dùng nguyên [components.css](components/components.css): `ms-btn`, `ms-field`/`ms-input`/`ms-select`, `ms-tabs`, `ms-pill`/`ms-chip`,
`ms-card`, `ms-table`, `ms-lane`, `ms-menu`, `ms-dialog`, `ms-toast`, `ms-state`/`ms-skel`. Mỗi thành phần có một trang đủ trạng thái ở
[components/](components/button.html). Mấy luật giải quyết đa số tranh cãi:

- **Pill** là trạng thái; **chip** là giá trị. Không dùng cả hai cho cùng một sự kiện.
- **Thẻ** là vùng bấm, không có nút trong thẻ. **Làn** là một dòng việc: số thứ tự · tên + mô tả · số liệu · trạng thái.
- Hộp thoại tối đa hai hành động, hành động chính bên phải. Toast là một dòng sự thật; lỗi nằm tới khi đóng.
- Icon: 16 px (20 px ở trạng thái rỗng), nét 1,75, `currentColor`, viền. Không dùng emoji làm icon.
- Cần biến thể chưa có? Thêm vào tệp thành phần cho mọi màn, không thêm riêng ở màn.

## 4. Ghép mẫu màn

Chọn mẫu gần nhất: [khung app](patterns/app-frame.html) · [danh sách](patterns/list.html) · [chi tiết](patterns/detail.html) ·
[cài đặt](patterns/settings.html) · [trạng thái](patterns/states.html). Đầu màn: trái = tiêu đề một dòng + một câu + số liệu + tối đa 2 nút;
tâm điểm thị giác của trang ở bên phải. Lưới thẻ: `repeat(auto-fill, minmax(min(100%, 272px), 1fr))`, gap 12.

## 5. Nhìn rồi sửa (bước hay bị bỏ)

Mở trang ở **1440** và **390** trên trình duyệt thật, nhìn một phút trước khi chạy bất kỳ công cụ nào. Rồi ghi cái bạn thấy, không phải cái bạn định làm.
Ví dụ thật, lần dựng đầu của khung app:

| Trước | Sau |
|---|---|
| ![trước 1440](../../../../showcase/moonsilver/screenshots/before/app-frame-1440.png) | ![sau 1440](../../../../showcase/moonsilver/screenshots/app-frame-1440.png) |
| ![trước 390](../../../../showcase/moonsilver/screenshots/before/app-frame-390.png) | ![sau 390](../../../../showcase/moonsilver/screenshots/app-frame-390.png) |

Nhìn ra ba lỗi: (1) cột «07:30 · 3 steps» lệch trái phải theo từng dòng — mỗi làn là một lưới riêng với cột cuối `auto`, viên trạng thái rộng hơn
thì đẩy cả hàng. Sửa: cột trạng thái cố định `148px`. (2) ở 390 ô tìm kiếm co thành icon và đè lên thanh điều hướng. Sửa: dưới 720 px thanh thành
hai hàng. (3) ở 390 viên trạng thái kéo dài hết thẻ; sửa `justify-self: start`. Không lỗi nào hiện ra trong bảng token; cả ba hiện ra sau một phút nhìn.

## 6. Chạy cổng đo

Đo trên trang, không đo trong đầu (mỗi con số từng bắt lỗi gì: [CASES.md](CASES.md)):

```js
// dán vào console của trang; chạy khi quét bề rộng 320 → 2560 bước 8 px, không chỉ ở 390 và 1440
const bad = [...document.querySelectorAll('button,a,input,select,textarea')].filter(e => e.getBoundingClientRect().height < 32)
const radii = [...new Set([...document.querySelectorAll('*')].map(e => getComputedStyle(e).borderTopLeftRadius))]
console.log({ overflowX: document.documentElement.scrollWidth > innerWidth, smallTargets: bad.length, radii })
```

Nhìn ở 1440 và 390 là để mắt thấy. Đo thì phải quét: thiết bị có đủ mọi bề rộng, đo ở 2 hay 4 khổ cố định sẽ lọt chỗ gãy nằm giữa các khổ. Quét bề rộng 320 → 2560 px bước 8 px, rồi mỗi mốc `@media`/`@container` −1 / 0 / +1 px, rồi thu phóng 125 % và 150 %, cỡ chữ hệ điều hành 200 %, cửa sổ thấp (cao 600 px). Báo lỗi theo dải («vỡ 1088–1136 px»), không theo điểm. So độ giống ảnh với bản mẫu chỉ áp ở khổ có bản mẫu.

Đạt khi: không hộp chữ nào tràn khỏi hộp cha trên cả trang (mọi phần tử scrollWidth ≤ clientWidth) · không tràn ngang · 0 vùng bấm dưới 32 px (0 dưới 44 ở ≤ 720) · bo góc ⊆ {0, 6, 10, 14, 999} · chữ ≥ 4,5:1 ·
`prefers-reduced-motion` tắt hết hoạt ảnh · mỗi trạng thái ở bước 1 đã dựng một lần.

## 7. Lời văn

Nói việc, không khẩu hiệu: «4 việc, 1 việc hỏng đêm qua.» Số thật kèm ngày. Tính năng chưa có thì ghi «Sắp có» hoặc không hiện.
Chữ thường đầu câu, không chấm than, không gạch ngang trang trí, không IN HOA giãn cách. Dữ liệu demo là bịa và ẩn danh.
