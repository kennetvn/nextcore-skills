# Làm style giao diện với HABI · EmberGlow, từng bước

[English](GUIDE.md) · [Ca đã sửa](CASES.md) · [Token](tokens/tokens.css) · [Thành phần](components/components.css) · [Demo](../../../../showcase/emberglow/demo/index.html)

EmberGlow là ngôn ngữ thiết kế của **HABI**, chuỗi tiệm cháo sườn ở Sài Gòn: ấm, mộc, một nồi cháo đỏ lửa từ 4 giờ sáng. Trang công khai
nói bằng món và giờ mở; quản trị nói bằng số, gọn và dày. **Một bảng màu, hai nhịp.** Tài liệu này là thứ tự làm việc; bỏ một bước thì màn bị trôi.

Năm lớp: **1 nền tảng** (token) · **2 thành phần** · **3 mẫu màn** · **4 lời văn** · **5 ca đã sửa**.
Dựng từ dưới lên; không chỉnh ở lớp trên thứ mà lớp dưới đã quyết.

> Trước mọi lớp: [liêm chính giao diện](../../skills/nextcore-design/references/interface-integrity.vi.md), gồm logo hãng, số thật, riêng tư, lời nhắc trung thực. Nó đứng trên mọi luật phong cách bên dưới.

## 0. Màn này để làm gì, nhịp nào

Viết một câu: *ai* mở, *quyết gì*. «Khách trên điện thoại chọn món rồi đặt mang đi.» «Chủ chuỗi xem tiệm nào lỗ tháng này và vì sao.» Rồi chọn nhịp:

| | Công khai (khách) | Quản trị (chủ, quản lý) |
|---|---|---|
| gốc | `.eg-root` | `.eg-root.eg-dense` |
| chữ thân | 14–16 px | 13 px |
| điều khiển | 44 px, nút viên thuốc | 40 px (44 khi chạm), bo 10 |
| tiêu đề | Lora 28–56 | Lora 20–28, một tiêu đề mỗi màn |
| khoảng giữa khối | 56 px | 12–16 px |
| một thẻ là | một món: ảnh, tên, giá | một ô số: con số và nó đến từ đâu |

## 1. Dữ liệu thật, kê trạng thái

Màn công khai dùng thực đơn và giá thật của quán. Số quản trị là số minh hoạ nhưng phải cộng trừ khớp (doanh thu − chi phí = dòng lãi).
Không bao giờ đưa tên, số điện thoại, địa chỉ của khách vào demo. Kê trạng thái: **rỗng · đang tải · lỗi · một phần · đầy · chữ dài · một mục**.
Trạng thái không thể xảy ra ghi «không áp dụng», không vẽ. Số quán chưa có (lương khi chưa có bảng lương) hiện **«chưa có dữ liệu»**, không ước tính.
Xem [states](patterns/states.html).

## 2. Chọn token, không chọn giá trị

| Cần | Token | Luật |
|---|---|---|
| nền trang / khối lõm / thẻ | `--eg-bg` / `--eg-bg-sunk` / `--eg-paper` | kem ấm, không xám trơn |
| chữ | `--eg-ink` · `--eg-ink2` · `--eg-ink3` | ink3 là mức thấp nhất cho chữ phụ (5,65:1 trên nền) |
| than hồng (cam thương hiệu) | `--eg-ember` | **chỉ làm mảng**: tô, cột biểu đồ, thanh đo. Không làm chữ, không đặt chữ trắng lên (2,83:1) |
| nút chính, chữ nhấn, viền focus | `--eg-ember-ink` | chữ trắng trên nó 6,58:1; hover `--eg-ember-deep` |
| trạng thái | `--eg-ok · bad · warn` + `-ink` + `-tint` | chỉ cho trạng thái; chữ trên nền nhạt luôn là `-ink` (≥ 5,4:1) |
| chữ | `--eg-serif` (Lora) tiêu đề · `--eg-sans` (Be Vietnam Pro) còn lại | thang 12 · 13 · 14 · 16 · 20 · 28 · 40 · 56, không cỡ giữa |
| khoảng cách | `--eg-sp-1…14` (4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 56) | |
| bo góc | `--eg-r-sm 6 · md 10 · lg 16 · pill` | nút công khai viên thuốc, ô nhập md, thẻ lg |
| độ sâu | `--eg-z-raise · float · modal` | bóng nâu ấm, không kính mờ |
| chuyển động | `--eg-t-fast .15 · base .2`, `--eg-ease` | chỉ màu/độ mờ; tôn trọng giảm chuyển động |

Không có trong bảng? Bạn chưa cần. Mã hex, chữ `15px` hay bo `8px` trong tệp màn là lỗi.

## 3. Ráp thành phần, đừng vẽ

Dùng nguyên [components.css](components/components.css): `eg-btn` (+ `--secondary · --ghost · --danger · --sm · --block`), `eg-field` /
`eg-input`, `eg-tabs`, `eg-seg`, `eg-dish`, `eg-panel` + `eg-kpi`, `eg-badge`, `eg-delta`, `eg-meter`, `eg-table`, `eg-dialog`, `eg-menu`,
`eg-toast`, `eg-state` / `eg-skel`. Mỗi cái có một trang đủ trạng thái trong [components/](components/button.html). Luật chốt phần lớn tranh cãi:

- **Reset phần tử nằm trong `:where()`.** `.eg-root a { color: inherit }` đè `.eg-btn` và làm chữ nút tối (ca 1, 2).
- **Nhãn** là trạng thái; **delta** là mức thay đổi, luôn đứng cạnh con số nó so.
- **Thẻ món**: ảnh, tên, giá, một hành động. Có ảnh thật ⇒ phủ khung 4:3; chưa có ⇒ tô vẽ kèm nhãn «minh hoạ», không ảnh kho (ca 7).
  Ảnh tô tách nền giữ tròn trong khung kem cố định, không lẹm vành (ca 6).
- Bảng: số canh phải, chữ số đều; dòng tổng kẻ mực; ô vượt ngưỡng tô nền; thiếu dữ liệu chữ ink3.
- Icon: SVG nội tuyến, viewBox 24, nét 1,8 (2 cho 16 px), `currentColor`. Không emoji ở đâu cả: nút, logo.
- Cần biến thể chưa có? Thêm vào tệp thành phần cho mọi người, không thêm vào màn.

## 4. Ghép mẫu màn

| Mẫu | Dùng cho | Luật chính |
|---|---|---|
| [landing](patterns/landing.html) | trang chủ công khai | hero = một câu về nồi cháo + giờ mở + 2 nút; thực đơn theo tab; tiệm kèm «mở đến» |
| [back-office](patterns/back-office.html) | điều hành hôm nay | 4 KPI kèm delta, một biểu đồ, danh sách «cần xem» — mỗi cảnh báo chỉ ra dòng gây ra |
| [pl-month](patterns/pl-month.html) | bảng tháng dày | ô vượt ngưỡng + một dòng «vì sao» cho mỗi ô dưới bảng |
| [sign-in](patterns/sign-in.html) | đăng nhập nhân viên | thẻ giấy, logo thật, lỗi ở trường kèm chuyện gì xảy ra tiếp |
| [states](patterns/states.html) | rỗng, lỗi, tải, thông báo, hộp thoại, menu | mỗi lời nói chuyện gì đã xảy ra và làm gì tiếp |

## 5. Nhìn, rồi sửa

Mở trang ở **1440** và **390** trên trình duyệt thật, nhìn trước khi chạy công cụ. Ví dụ thật lúc dựng chính demo này:

| Trước | Sau |
|---|---|
| ![trước 1440](../../../../showcase/emberglow/screenshots/before/landing-1440.png) | ![sau 1440](../../../../showcase/emberglow/screenshots/landing-1440.png) |
| ![trước 390](../../../../showcase/emberglow/screenshots/before/landing-390.png) | ![sau 390](../../../../showcase/emberglow/screenshots/landing-390.png) |

Nhìn thấy gì: «Đặt món» trên thanh điều hướng là nâu đậm trên cam đậm (1,34:1), nút hero 2,55:1; câu dẫn dính sát tiêu đề. Cả hai từ một dòng:
reset viết `.eg-root a` / `.eg-root p` (độ ưu tiên 0,1,1) đè `.eg-btn` và lề của hero (0,1,0). Đưa mọi reset vào `:where(.eg-root)` là hết;
bảng token không thể chỉ ra lỗi này.

## 6. Chạy cổng

Dán đoạn mã ở [GUIDE.md §6](GUIDE.md#6-run-the-gates) vào console của trang, ở 390 (bật giả lập chạm) và 1440.

Đạt khi: không tràn ngang · không phần tử nhỏ hơn ngưỡng (dưới 720 px: 44; máy tính: nút/ô 40, tab/đoạn chọn/liên kết 32) ·
bo góc ⊆ {0, 6, 10, 16, 999, 50 %} · cỡ chữ nằm trên thang · chữ ≥ 4,5:1 · không chữ trắng trên `--eg-ember` · giảm chuyển động tắt mọi
chuyển tiếp · mỗi trạng thái ở bước 1 vẽ một lần. Trong repo NextCore: `node scripts/design/kiem-hon.mjs <tệp> --he chaohabi`.

## 7. Lời văn

Nói như quán: ngắn, ấm, cụ thể. «Nồi cháo sườn nấu từ 4 giờ sáng, bưng ra còn bốc khói.» Giá `40.000đ`, giờ `06:00 – 22:30`, địa chỉ thật.
Quản trị: sự việc, nguyên nhân, bước tiếp («Giá vốn Tân Bình 38 %: sườn nhập 145.000đ/kg, tháng trước 120.000đ»). Viết hoa đầu câu, không
chấm than, không IN HOA giãn chữ, không «thơm ngon», «cao cấp», «số một».

## Cùng giá trị trong app

App của quán giữ các giá trị này dưới tên `--habi-*` (tiếng Việt) và class `chaohabi-*`; gói này dùng `--eg-*` và `eg-*` để đứng cạnh hệ khác.
Ánh xạ một-một: `--eg-ember` = `--habi-cam`, `--eg-ember-ink` = `--habi-cam-dam`, `--eg-ink3` = `--habi-muc-nhat`, `--eg-bg` = `--habi-nen`…
(xem [tokens.json](tokens/tokens.json)).
