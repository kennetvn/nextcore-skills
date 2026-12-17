# Thế nào là xong một việc giao diện: việc của cả đội, và không bao giờ thụt lùi

[English](ui-definition-of-done.md)

«Làm giao diện» nghĩa là sản phẩm đã hoàn thiện và đã kiểm, như một đội sản phẩm đầy đủ làm ra. Người giao việc không phải kể ra
từng vai, cũng không phải quay lại test hộ. Bàn giao rồi mà họ tìm ra lỗi mà lẽ ra mình đo được, thì việc đó chưa xong.

## 1. Mọi việc giao diện gồm đủ các vai, không cần ai nhắc

| Vai | Phải làm | Đo bằng |
|---|---|---|
| UX | việc mà màn phục vụ, luồng đi, các trạng thái (rỗng · đang tải · lỗi · một phần · đầy · chữ dài · một mục) | một câu mô tả việc; mỗi trạng thái dựng một lần |
| UI | thứ bậc, bố cục, token và thành phần của hệ thiết kế, [liêm chính giao diện](interface-integrity.vi.md) | cổng token/slop/liêm chính; nhìn nheo mắt |
| Chuyển động | vào màn, phản hồi, đổi trạng thái theo luật chuyển động của hệ; dừng khi rảnh; tôn trọng giảm chuyển động | bảng phân cảnh; hoạt ảnh đọc từ computed style |
| Hiệu năng | hiện nhanh, không nhảy bố cục, không ngốn CPU lúc rảnh, ảnh nhẹ | LCP / TBT / CLS; CPU lúc rảnh; dung lượng |
| Truy cập | tương phản, vùng bấm, bàn phím, focus, tên cho trình đọc màn hình | script + đi hết bằng bàn phím |
| QA | chạy đúng ở mọi bề rộng, mọi trạng thái, với dữ liệu thật và chuỗi dài nhất có thật | quét bề rộng (`measurement-traps.md`), đi hết trạng thái, bảng trước/sau |

Không vai nào được bỏ chỉ vì người giao việc không nhắc tới.

## 2. Gọi tên loại việc trước, mỗi loại có mốc so riêng

| Loại | Điểm xuất phát | So với | Xong khi |
|---|---|---|---|
| **Làm mới** | dữ liệu + ý tưởng, chưa có màn | chỉ tiêu ghi TRƯỚC khi vẽ, và cách người ta đang làm việc đó khi chưa có màn | đạt mọi chỉ tiêu, làm việc nhanh hơn cách hiện tại |
| **Nâng cấp** | màn đang chạy, giữ cấu trúc | màn hiện tại, cùng bản dựng, cùng dữ liệu (§3) | không chỉ số nào tệ hơn, mỗi dòng «cải thiện» có số chứng minh |
| **Làm lại (refactor hẳn)** | bỏ cấu trúc cũ | màn hiện tại **và** danh sách mọi thứ màn cũ đang làm (§2b) | đủ danh sách tương đương, thắng màn cũ ở mọi chỉ số người dùng |

Dòng đầu brief ghi loại việc. Phân vân giữa nâng cấp và làm lại: bố cục, điều hướng hoặc mô hình dữ liệu có đổi không? Có ⇒ làm lại.

### 2a. Làm mới: chưa có màn cũ, nên đặt mốc trước khi vẽ

Không có ảnh «trước», nên mốc phải được viết ra trước:

1. **Việc cần làm và cách làm hiện tại.** Một câu nói việc cần làm. Rồi người ta đang làm việc đó thế nào khi chưa có màn này
   (màn khác, bảng tính, nhắn tin, làm tay): bao nhiêu bước, bao nhiêu phút, sai ở đâu. Đó là cột «trước».
2. **Dữ liệu thật.** Mỗi trường nối tới nguồn (API, bảng, cột), kèm số lượng thật:
   - bao nhiêu dòng;
   - tên dài nhất;
   - ca rỗng và ca null;
   - độ mới của dữ liệu.

   Màn thiết kế trên dữ liệu bịa sẽ vỡ ở tài khoản thật đầu tiên.
3. **Chỉ tiêu bằng số:**
   - số bước tới hành động chính;
   - thời gian tới nội dung dùng được;
   - ngân sách tải (LCP/TBT, dung lượng);
   - bề rộng nhỏ nhất và lớn nhất;
   - các trạng thái phải có.

   Ghi TRƯỚC bản mẫu, không đặt sau cho khớp.
4. **Nhiều hướng, không đoán một.** Ý tưởng còn mở ⇒ dựng 2–3 hướng khác nhau về **cấu trúc** (không phải đổi màu) rồi chọn
   kèm lý do; ý tưởng rõ ⇒ một hướng.
5. **Xong** = đạt mọi chỉ tiêu trên bản dựng thật, bảng trước/sau cho thấy làm việc nhanh hơn cách hiện tại.

### 2b. Làm lại: được bỏ hẳn cấu trúc cũ, không được làm rơi thứ đang có

Làm lại được phép thay bố cục, điều hướng, thành phần, kể cả luồng dữ liệu, khi chính cấu trúc cũ là lý do màn không thể tốt
hơn. Ghi lý do đó bằng số; «trông cũ» không phải lý do.

1. **Kiểm kê màn cũ** như §3, thêm **danh sách tương đương**, gồm mọi thứ màn cũ đang xử lý:
   - hành động, trường, bộ lọc, phím tắt;
   - link dẫn vào, thông báo;
   - luật quyền, ca biên.

   Đọc mã và số liệu sử dụng, không chỉ nhìn ảnh.
2. Mỗi mục gắn **giữ · chuyển (sang đâu) · bỏ (vì sao, ai đồng ý)**. Không thứ gì biến mất âm thầm.
3. **Cấu trúc mới làm được gì** mà cấu trúc cũ không làm được. Đó là lý do làm lại, ghi thành dòng đo được.
4. **Đường chuyển:**
   - link cũ và trạng thái đã lưu vẫn tới chỗ hợp lý;
   - người dùng có thói quen (vị trí, phím tắt) thì nói rõ cái gì thay thế;
   - đổi lớn thì phát hành sau công tắc, giữ màn cũ tới khi màn mới thắng.
5. **Xong** = mọi mục giữ/chuyển chạy đúng, bảng trước/sau không chỉ số người dùng nào tệ hơn, lý do làm lại được chứng minh bằng số.

## 3. Nâng cấp phải đo so với cái đang có, và phải hơn

Trước khi vẽ bất cứ thứ gì, **kiểm kê màn hiện tại** (cùng bản dựng, cùng dữ liệu, cùng cửa sổ):

1. Ảnh chụp ở các khổ chuẩn, và quét bề rộng để tìm chỗ vỡ.
2. Trên màn có gì: từng khối, thứ tự, người dùng làm gì ở đó, dữ liệu gì và lấy từ đâu.
3. Màn đang sai gì, viết thành danh sách:
   - lỗi: tràn, cắt chữ, đè nhau, trạng thái hỏng;
   - bố cục: khoảng trống thừa, lệch hàng, nhóm sai;
   - màu và tương phản;
   - thiếu logo;
   - số gây hiểu nhầm;
   - tải chậm;
   - chuyển động giật hoặc thiếu.
4. Số đo:
   - LCP/TBT/CLS, hoặc thời gian tới lúc dùng được nếu là app;
   - CPU lúc rảnh;
   - số chỗ tràn;
   - số lỗi tương phản;
   - số vùng bấm nhỏ;
   - số bước để xong việc chính.

Rồi viết **«bản nâng cấp này cải thiện …»**. Mỗi dòng gọi tên một lỗi trong danh sách kiểm kê hoặc một con số sẽ thay đổi. Nâng cấp
không có dòng nào là sơn lại. Không phát hành.

Dựng xong, **đo đúng những thứ đó trong đúng điều kiện đó** rồi đặt cạnh nhau:

| Chỉ số | Trước | Sau | |
|---|---|---|---|
| số bước tới hành động chính | 4 | 2 | tốt hơn |
| chỗ tràn chữ khi quét | 7 | 0 | tốt hơn |
| LCP | 1,9 s | 2,4 s | **tệ hơn ⇒ chưa xong** |

**Có một chỉ số tệ hơn thì bản nâng cấp chưa xong.** Sửa nó, hoặc chứng minh vì sao đánh đổi đó đúng và được chấp nhận trước khi
gọi là xong. «Mới» không phải lý do; «trông hiện đại hơn» không phải lý do. Làm lại được phép bỏ hẳn cấu trúc cũ, nhưng phải
thắng màn cũ ở mọi dòng có ý nghĩa với người dùng.

## 4. Tự kiểm trước khi người khác kiểm

Trước khi báo, chạy trọn vòng trên bản dựng thật, không chỉ trên bản mẫu:

1. Mở trên trình duyệt/app thật ở các khổ chuẩn, nhìn một phút, ghi điều mình thấy.
2. Quét bề rộng, đi hết các trạng thái, đi bằng bàn phím, bật giảm chuyển động.
3. So độ giống ảnh bản mẫu ↔ bản dựng ở các khổ có bản mẫu (sau khi hiệu chuẩn).
4. Bảng trước/sau, điền đủ mọi dòng.
5. Sửa những gì tìm thấy rồi lặp lại. Chỉ dừng khi một vòng trọn không ra lỗi nào, hoặc ba vòng liền không số nào tốt lên
   (khi đó liệt kê rủi ro còn lại).

Báo cáo kèm bảng, ảnh chụp và rủi ro còn lại. «Xong rồi, anh kiểm giúp» mà không có những thứ đó thì chưa phải báo cáo.
