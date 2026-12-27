# MoonSilver trên điện thoại

[English](MOBILE.md) · [Token](tokens/mobile.css) · [Thành phần](components/mobile.css) · [Hành vi](components/mobile.js) · [Bảng mẫu](components/mobile.html) · [Bản máy tính](GUIDE.vi.md)

Một lớp dùng chung cho trang mở trên điện thoại, web cài ra màn hình chính và app vỏ có WebView. Đây không phải màn máy tính thu nhỏ: là bộ thành phần thứ hai, cùng màu, cùng
phông, cùng giọng. Thứ tự nạp: `tokens/tokens.css`, `tokens/mobile.css`, `components/components.css`, `tokens/tokens-light.css` (khi có giao diện sáng), `components/mobile.css`, rồi `mobile.js`.

Câu đọc đề của mọi màn điện thoại: **một tay, đang đứng, nhìn năm giây, mạng yếu.**

## 1. Khung: `.ms-m-app`

Khung mã xem [bản tiếng Anh](MOBILE.md#1-the-shell-ms-m-app). Bốn luật của khung:

| Luật | Vì sao | Đo bằng |
|---|---|---|
| Khung là `position: fixed; inset: 0`, không dùng `100vh` | `100vh` là chiều cao khi chưa có thanh trình duyệt; phần chênh hiện ra thành dải trống dưới thanh đáy | `band` |
| Vùng an toàn chỉ trả một lần: thanh trên trả tai thỏ, thanh cuối trả vạch Home | Hai nơi cùng trả thì hở gấp đôi, không nơi nào trả thì nút nằm dưới vạch | `under` |
| Đọc inset bằng `var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px))` | Android trước WebView 140 trả `env()` sai nên vỏ app bơm biến; web rơi về `env()` | `under` |
| Chỉ một phần tử cuộn, trang không bao giờ cuộn | Hai thanh đứng yên, kéo giãn nằm trong danh sách | `side` |

## 2. Mười bốn luật

1. **Ngón cái trước.** Việc làm cả ngày nằm ở một phần ba dưới: thanh đáy, ô soạn, nút chính của tờ đáy. Thanh trên chỉ có tên và nhiều nhất hai biểu tượng.
2. **Thanh đáy 3 đến 5 nơi, nhãn ngắn, không bao giờ ẩn**, trừ khi bàn phím hoặc tờ đáy che. Đó là nơi, không phải hành động. Nơi quan trọng nhất được đứng giữa trên đĩa nổi
   (`__i--main`). Đĩa chỉ sáng khi đang ở đó: sáng ở mọi màn thì lấn nút chính của màn. Số trên biểu tượng chỉ đếm việc đang chờ chính người dùng.
3. **Tờ đáy cho một việc, đẩy màn cho một nơi.** Mỗi lúc một tờ. Tên và nút đóng đứng yên ở trên, nút chính đứng yên ở dưới, giữa thì cuộn. Kéo xuống là đóng; đang gõ dở thì hỏi trước.
4. **Ô soạn cưỡi trên bàn phím.** Chữ trong ô nhập từ 16 px, nhỏ hơn thì iOS phóng cả trang. Bàn phím mở thì thanh đáy đi. Khoảng dưới lấy số lớn hơn giữa bàn phím và vạch Home (`--ms-dock`),
   không cộng. Ô cao theo chữ tới năm dòng rồi cuộn bên trong; máy cũ thì gọi `growText(textarea)`. Trong vỏ app: để plugin bàn phím ở chế độ `none` rồi chuyển sự kiện `willShow` cho `watchKeyboard`.
5. **Năm cỡ chữ, tính bằng `rem`:** 28 · 20 · 16 · 14 · 12. Không cỡ nào dưới 12. Người dùng có phóng chữ; bố cục phải chịu được 130 % mà không cắt chữ nào.
6. **Chữ xuống hàng, không bị cắt.** Không «…», không giới hạn dòng ở thứ người ta phải quyết. Hàng tự cao lên.
7. **Chạm 48 × 48 px, cách nhau 8 px.** Hình có thể nhỏ hơn, vùng bấm thì không. Trong danh sách cài đặt, cả hàng là công tắc.
8. **Mọi cú chạm trả lời trong 100 ms** bằng trạng thái nhấn. Rê chuột chỉ là phần thêm; không thứ gì chỉ hiện khi rê chuột.
9. **Bảng và mã cuộn trong hộp của nó**, cột đầu đứng yên. Trang không trượt ngang. Đừng đặt cử chỉ vuốt sát mép: mép là của nút lùi hệ thống.
10. **Nói số liệu cũ bao lâu.** Mất nối thì giữ số cuối cùng trên màn, kèm giờ và nút nối lại, và khoá mọi nút tác động lên máy. Tin chưa gửi thì ghi là chưa gửi và nằm yên đó.
11. **Việc không lấy lại được thì giữ, không chạm.** Hiện đủ lệnh, nói hậu quả trong một dòng, rồi `ms-m-hold` (0,7 giây) và khuôn mặt hoặc vân tay của máy. Không vuốt để cho phép, không có nút cho phép
    trong thông báo. Mọi câu trả lời khác nằm chờ năm giây sau nút Hoàn tác (`toast(…, { undo })`). Dải báo luôn đứng trên khối đáy đang có và đi theo khi bàn phím mở; dải riêng của app thì gắn `data-dock`. Không chọn sẵn phương án; việc phải xem mới quyết được thì khoá nút tới khi đã mở xem.
12. **Thông báo không chở phần kín.** Ghi ai hỏi và việc nào, không ghi lệnh, địa chỉ, số tiền. Nút trên đó là nút vô hại: để sau, hoặc từ chối sau khi mở khoá. Mỗi việc một thông báo.
13. **Chuyển động là tin tức.** Nhấn 0,1 giây, đẩy màn 0,28, tờ đáy 0,32, chỉ `transform` và `opacity`. Vòng quanh logo agent quay ba lượt mỗi khi sang bước mới rồi nghỉ. Không gì quay mãi: tốn pin mà không nói gì.
14. **Từ 720 px thanh đáy thành cột bên** và nội dung giữ bề rộng dễ đọc 760 px. Máy gập, máy tính bảng, điện thoại cầm ngang dùng luôn, không cần bản thiết kế thứ hai.

Trăng khuyết luôn là hạn mức còn lại, không dùng làm hình trang trí: nửa vầng trăng ở màn rỗng đọc thành «còn 50 %». Màn rỗng bày thứ dùng được: việc vừa xong, hoặc ba việc đáng bắt đầu. Một biểu tượng
một nghĩa trong cả app: bánh răng là cài đặt app, thanh trượt là chỉnh thứ đang xem.

## 3. Đo: `mobile-audit`

```bash
npx -y -p github:kennetvn/nextcore-skills mobile-audit trang.html --states "#home,#chat,#sheet" --text 100,130
```

Công cụ mở trang có tai thỏ và vạch Home giả, quét bề rộng 320 tới 480 px mỗi bước 8 px rồi 720, 768, 932, báo theo dải bề rộng: `side` tràn ngang · `band` dải trống đáy · `tap` vùng chạm dưới 44 ·
`under` nút nằm dưới thanh hệ thống · `small` chữ dưới 12 hoặc ô nhập dưới 16 · `cut` chữ bị cắt · `tight` chữ sát mép · `touch` hai nút dính nhau · `stack` chữ đè chữ · `contrast` tương phản. Có lỗi thì thoát mã 1. Phải đưa đủ trạng thái:
tờ đáy không mở ra thì không được đo.

Đo sạch chưa phải đẹp. Sau đó nhìn ảnh ở 390 px, rồi cầm máy thật: mở bàn phím, mạng một vạch, phóng chữ, giảm chuyển động.

Bảng thành phần, phần vỏ app và nguồn: [bản tiếng Anh](MOBILE.md).
