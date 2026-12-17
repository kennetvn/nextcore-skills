# Dựng một màn bằng NextCore Ops, từng bước

[English](GUIDE.md) · [Ca đã sửa](CASES.md) · [Token](tokens/tokens.css) · [Thành phần](components/components.css) · [Demo](../../../../showcase/ops/demo/index.html)

NextCore Ops là ngôn ngữ thiết kế của một bảng điều khiển vận hành: thẳng, gọn, sáng sủa. **Bảng là nhân vật chính.** Hai khung dùng chung một bộ thành phần:
**dashboard** (quản trị, thiết bị, bảng; tám bộ màu, mặc định Jetblack + Candy Blue) và **khung trang chủ** (công khai, đăng nhập, kết nối: đen ấm và một điểm cam).
Chọn khung trước; không trộn hai khung trên một màn.

Năm lớp: **1 nền tảng** · **2 thành phần** · **3 mẫu màn** · **4 lời văn** · **5 ca đã sửa**.

> Trước mọi lớp: [liêm chính giao diện](../../skills/nextcore-design/references/interface-integrity.vi.md), gồm logo hãng, số thật, riêng tư, lời nhắc trung thực. Nó đứng trên mọi luật phong cách bên dưới.

## 0. Màn này để làm gì

Một câu: *ai* mở, *quyết định gì*. «Người vận hành thấy thiết bị nào cần người và vì sao.» Rồi chọn khung:

| | Dashboard | Khung trang chủ |
|---|---|---|
| gốc | `<html data-theme="jetblack">` | `<html data-theme="jetblack" data-frame="home">` |
| chữ thân | Inter 14 | Be Vietnam Pro 14 |
| tiêu đề | Inter 600, 20 | Space Grotesk 600, 24 |
| điều khiển | 32 px (44 trên cảm ứng) | 32 px (44 trên cảm ứng) |
| nhấn | nền Candy Blue, chữ mực trên nó | nền cam, chữ mực trên nó; chữ cam chỉ dùng `accent-fg` sáng hơn |

## 1. Dữ liệu thật, liệt kê trạng thái

Dòng là thiết bị, việc, tài khoản thật; số cộng khớp; không đưa dữ liệu khách vào bản mẫu. Liệt kê: **rỗng · đang tải · lỗi · một phần · đầy · chữ dài · một dòng · offline · dòng lỗi**.
Trạng thái không thể xảy ra ghi «không áp dụng». Số chưa có hiện «—», không ước lượng.

## 2. Chọn token, không gõ giá trị

| Cần | Token | Luật |
|---|---|---|
| thang nền | `--ops-bg` < `--ops-bg-sunken` · `--ops-surface` < `--ops-surface-2` | trang, thanh bên, thẻ, nổi (hộp thoại, thông báo) |
| rê · nhấn | `--ops-hover` · `--ops-press` | là một màu nền, không dùng opacity |
| đường kẻ | `--ops-border` (thẻ) · `--ops-divider` (dòng bảng) · `--ops-border-strong` (điều khiển, ≥ 3:1) | |
| chữ bốn tầng | `--ops-text-hi` (tên, KPI) · `--ops-text` (dữ liệu) · `--ops-text-2` · `--ops-text-3` (≥ 4,6:1 trên mọi nền) | mỗi tầng ≥ 1,33 lần tầng kế |
| nhấn | `--ops-accent` nền, `--ops-accent-ink` chữ trên nó, `--ops-accent-fg` làm chữ/icon, `--ops-accent-soft` dòng đang chọn | nền nhấn không làm chữ |
| trạng thái | `--ops-ok · warn · bad · info` + `-soft` | chữ trên nền soft dùng màu trạng thái cùng bộ; luôn có chữ bên cạnh màu |
| chữ | `--ops-sans` · `--ops-mono` (mã, phiên bản, số đếm, giờ) · `--ops-display` (khung trang chủ) | thang 12 · 13 · 14 · 16 · 20 · 24 |
| khoảng cách · bo góc | `--ops-sp-1…10` (bước 4) · `--ops-r-xs 4 · sm 8 · lg 12` | |
| bộ màu | `data-theme` = jetblack · graphite · warm · forest · plum · contrast · paper · sand | đổi thuộc tính, không đổi gì khác |

Gõ mã màu trong tệp màn là lỗi; cả tám bộ đã kiểm AA (chữ ≥ 4,5, viền điều khiển ≥ 3) nên token theo vai luôn an toàn ở cả tám.

## 3. Dựng thành phần, đừng vẽ

`ops-app` / `ops-side` / `ops-top` / `ops-main` (khung), `ops-btn`, `ops-field` / `ops-input`, `ops-badge`, `ops-card`, `ops-kpi`, `ops-seg`, `ops-table`, `ops-search`, `ops-dialog`,
`ops-toast`, `ops-empty`, `ops-alert`, `ops-skel`. Mỗi thứ có trang ở [components/](components/button.html).

- **Bảng:** tiêu đề 32, dòng 36, mã ở mono, số căn phải dạng tabular, tiêu đề dính. Dòng lỗi có vạch 3 px **và** chữ trạng thái.
- **Huy hiệu** là chữ trạng thái kèm chấm; màu không đứng một mình.
- **KPI:** nhãn, một số mono, một dòng ngữ cảnh. Số 0 màu xám và ghi «không có», không phải báo động.
- **Cảnh báo nêu dòng gây ra:** thiết bị, giờ, việc cần làm.
- Reset phần tử đặt trong `:where()`.

## 4. Ráp mẫu màn

| Mẫu | Dùng cho | Luật chính |
|---|---|---|
| [overview](patterns/overview.html) | màn đầu | 4 KPI, cảnh báo nêu nguyên nhân, bảng chỉ gồm thứ cần xem |
| [devices](patterns/devices.html) | danh sách đầy đủ | tìm + lọc trạng thái + đổi mật độ phía trên một bảng |
| [settings](patterns/settings.html) | biểu mẫu | một cột theo nhóm, lỗi nằm ở ô kèm cách sửa, có lưu và hoàn tác |
| [sign-in](patterns/sign-in.html) | khung trang chủ | một thẻ; lỗi nói còn mấy lần thử |
| [states](patterns/states.html) | rỗng, lỗi, tải, hộp thoại, thông báo | điều đã xảy ra và việc kế tiếp |

## 5. Nhìn, rồi sửa

Mở ở **1440** và **390**: [overview 1440](../../../../showcase/ops/screenshots/overview-1440.png) · [devices 390](../../../../showcase/ops/screenshots/devices-390.png) · [sign-in 1440](../../../../showcase/ops/screenshots/sign-in-1440.png).
Trên điện thoại thanh bên thành một hàng cuộn, bảng cuộn trong thẻ; trang không bao giờ cuộn ngang.

## 6. Chạy cổng

Dán đoạn đo ở [GUIDE.md §6](GUIDE.md#6-run-the-gates) vào console ở 390 (bật giả lập chạm) và 1440. Đạt khi: không tràn ngang · `small` rỗng · bo góc ⊆ {0, 4, 8, 12, 50 %} ·
chữ ≥ 4,5:1 ở các bộ màu bạn phát hành · giảm chuyển động tắt hết. Đã đo mọi trang demo ở 1440 và 390: 0 tràn, 0 vùng bấm nhỏ. Trong repo NextCore: `node scripts/design/kiem-hon.mjs <tệp> --he ops`.

## 7. Lời văn

Thẳng và chính xác: sự việc, nguyên nhân, bước kế tiếp. «WSL-04 mất mạng từ 13:02. 3 việc đang chờ chuyển máy. Kiểm tra mạng hoặc chuyển việc sang LV-11.»
Sentence case, không dấu than, không IN HOA giãn chữ, không khẩu hiệu.

## Cùng giá trị trong app

Dashboard thật giữ các giá trị này dưới tên `--bg`, `--surface`, `--text-hi`, `--accent`… không có tiền tố `ops-`; ánh xạ một-một ở `app.map` trong [tokens.json](tokens/tokens.json).
