# Dựng một màn bằng PineGrid, từng bước

[English](GUIDE.md) · [Ca đã sửa](CASES.md) · [Token](tokens/tokens.css) · [Thành phần](components/components.css) · [Demo](../../../../showcase/pinegrid/demo/index.html)

PineGrid là ngôn ngữ thiết kế của một trang đặt homestay ở Đà Lạt: xanh rừng thông, nắng sớm, và dải đêm đọc như tờ lịch dán ở quầy lễ tân.
Khách cần ba câu trả lời thật nhanh: **đêm nào còn phòng, giá thật bao nhiêu, có phải chờ người xác nhận không.** Trang công khai thoáng,
trang chủ nhà dày hơn. Sáng và tối đều là chế độ chính thức.

Năm lớp: **1 nền tảng** (token) · **2 thành phần** · **3 mẫu màn** · **4 lời văn** · **5 ca đã sửa**. Dựng từ dưới lên; không vẽ lại ở lớp trên điều lớp dưới đã quyết.

> Trước mọi lớp: [liêm chính giao diện](../../skills/nextcore-design/references/interface-integrity.vi.md), gồm logo hãng, số thật, riêng tư, lời nhắc trung thực. Nó đứng trên mọi luật phong cách bên dưới.

## 0. Màn này để làm gì

Viết một câu: *ai* mở, *quyết định gì*. «Khách chọn hai đêm và biết chỗ nào còn phòng.» «Chủ nhà thấy ô sheet nào đang trống và nó nghĩa là gì với việc đặt phòng.»
Rồi chọn nhịp: màn công khai chữ thân 16 px, vùng bấm 44; màn chủ nhà 14 px, 40 trên máy tính (44 trên cảm ứng).

## 1. Dữ liệu thật, liệt kê trạng thái

Giá là số khách trả (đã gồm phí), không phải giá gốc của phòng. Ô lịch trống trong sheet của chủ nhà nghĩa là *đặt được*, vẽ đúng như vậy. Tên và số trong bản
mẫu là bịa nhưng phải cộng khớp; không đưa tên, số điện thoại, địa chỉ khách vào bản mẫu. Liệt kê trạng thái: **rỗng · đang tải · lỗi · một phần · đầy ·
chữ dài · một mục · mất mạng · lịch chưa kiểm lại**. Trạng thái không thể xảy ra ghi «không áp dụng», không vẽ.

## 2. Chọn token, không gõ giá trị

| Cần | Token | Luật |
|---|---|---|
| nền trang / thẻ / khối chìm | `--pg-paper` / `--pg-surface` / `--pg-sunk` | sáng và tối dùng chung khoá |
| chữ | `--pg-ink` · `--pg-ink2` · `--pg-ink3` | ink3 là sàn cho gợi ý (≥ 5,2:1 trên mọi nền) |
| nút, liên kết | `--pg-ridge` (+ `-hover`), chữ trên nó `--pg-on-ridge` | trắng trên ridge 9,7:1 ở sáng; cặp này lật ở tối |
| điểm ấm | `--pg-dawn` · `-soft` · `-ink` | đêm đang chọn, nhãn giá. Không làm nền nút chữ trắng |
| tình trạng phòng | `--pg-free` · `--pg-few` · `--pg-full` + `-soft` + `-ink` | chỉ để báo trạng thái; chữ trên nền soft dùng `-ink` |
| khối tối giữa trang sáng | `--pg-forest` / `--pg-forest-fg` | chân trang, nhấn mạnh |
| chữ | `--pg-serif` (Literata) tiêu đề · `--pg-sans` (IBM Plex Sans) còn lại · `--pg-mono` mã và cột tiền | thang 12 · 14 · 16 · 18 · 21 · 28 · 38; không dưới 12 |
| khoảng cách · bo góc | `--pg-sp-1…14` (bước 4 px) · `--pg-r-sm 4 · md 8 · lg 12` | ô đêm, chip 4 · nút, ô nhập 8 · thẻ 12 |
| chuyển động | `--pg-t-fast` · `--pg-t-base`, `--pg-ease` | chỉ chuyển trạng thái; cấm lặp vô hạn; giảm chuyển động thì tắt hết |

Không có trong bảng thì chưa cần. Gõ thẳng mã màu hay `15px` trong tệp màn là lỗi. Mã màu chỉ nằm ở `tokens.css`.

## 3. Dựng thành phần, đừng vẽ

Dùng nguyên [components.css](components/components.css): `pg-btn`, `pg-field` / `pg-input`, `pg-chip`, `pg-nights` + `pg-night`, `pg-stay` (cả thẻ là liên kết),
`pg-panel` + `pg-kpi`, `pg-seg`, `pg-table`, `pg-dialog`, `pg-toast`, `pg-state` / `pg-skel`. Mỗi thứ có một trang đủ trạng thái ở [components/](components/button.html).

- **Dải đêm:** mỗi đêm một ô. Còn (xanh đặc) · sắp hết (hổ phách) · kín (gạch chéo, chìm) · trống (viền xanh: ô sheet để trống, máy đặt phòng coi là còn) · đang chọn (khung dawn).
  Màu không bao giờ là tín hiệu duy nhất: kín có gạch, trống có viền.
- **Thẻ chỗ ở:** ảnh, tên, địa chỉ, dải đêm, giá khách trả kèm «mỗi đêm, phòng rẻ nhất còn trống» và tổng, một chip đếm phòng. Lịch chưa kiểm lại có dòng «Lịch chưa kiểm lại · nhân viên xác nhận đơn».
- **Cả thẻ là vùng bấm.** Liên kết nằm trong bảng dùng cỡ `pg-btn--ghost`.
- Reset phần tử đặt trong `:where()` để lớp thành phần luôn thắng.
- Thiếu biến thể? Thêm vào tệp thành phần cho mọi người, không thêm ở màn.

## 4. Ráp mẫu màn

| Mẫu | Dùng cho | Luật chính |
|---|---|---|
| [search](patterns/search.html) | tìm chỗ còn đêm trống | một câu có số thật; chú giải; gợi ý kỳ gần nhất khi kín |
| [stay-detail](patterns/stay-detail.html) | một chỗ ở | lưới phòng × đêm, giá gồm phí, giờ nhận/trả |
| [hold](patterns/hold.html) | giữ phòng | nói ai xác nhận và chưa trừ tiền; lỗi nằm ở ô |
| [host-sheet](patterns/host-sheet.html) | lịch đồng bộ của chủ nhà | ô trống = đặt được; phòng giá 0 hoặc mã sheet đã gỡ có nút sửa |
| [states](patterns/states.html) | rỗng, lỗi, mất mạng, chưa kiểm lại, thành công | mỗi câu nói điều đã xảy ra và việc nên làm |

## 5. Nhìn, rồi sửa

Mở trang ở **1440** và **390** trên trình duyệt thật, nhìn trước khi chạy công cụ: [search 1440](../../../../showcase/pinegrid/screenshots/search-1440.png) · [search 390](../../../../showcase/pinegrid/screenshots/search-390.png) ·
[host sheet 390](../../../../showcase/pinegrid/screenshots/host-sheet-390.png). Chính lúc nhìn đã thấy lỗi đầu tiên của hệ: Literata của Google vẽ «Đồ» với dấu huyền rời (ca #1). Sửa bằng phông tự host bản tiếng Việt ở `assets/fonts/`.

## 6. Chạy cổng

Dán đoạn đo trong [GUIDE.md §6](GUIDE.md#6-run-the-gates) vào console ở 390 (bật giả lập chạm) và 1440. Đạt khi: không tràn ngang · `small` rỗng · bo góc ⊆ {0, 4, 8, 12, 50 %} ·
chữ ≥ 4,5:1 cả sáng lẫn tối · không chữ dưới 12 px · giảm chuyển động tắt hết · mỗi trạng thái ở bước 1 vẽ một lần. Đã đo mọi trang demo ở 1440 và 390: 0 tràn, 0 vùng bấm nhỏ.
Trong repo NextCore: `node scripts/design/kiem-hon.mjs <tệp> --he org`.

## 7. Lời văn

Sentence case, số cụ thể, không dấu than, không khẩu hiệu. Đúng: «42 chỗ ở còn phòng cả 2 đêm 20/12 và 21/12, trong đó 9 chỗ cần nhân viên xác nhận đơn.» Sai: «Khám phá trải nghiệm nghỉ dưỡng tuyệt vời!».
Lỗi nói điều đã xảy ra và việc khách làm được. Không lộ mã nội bộ hay tên bảng cho khách.

## Cùng giá trị trong app

App thật giữ các giá trị này dưới tên `--ds-*`; gói này dùng `--pg-*` / `pg-*` để đặt cạnh hệ khác. Ánh xạ một-một, xem `app.map` ở [tokens.json](tokens/tokens.json).
Phông trong `assets/fonts/` là bản SIL OFL của Literata và IBM Plex Sans.
