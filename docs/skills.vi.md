# Bốn skill

[← README](../README.vi.md) · [English](skills.md)

## Bốn skill

![Các skill khớp với nhau thế nào: xác định cỡ → tìm hiểu vấn đề → đặc tả + vẽ → phản biện → hợp đồng API → thi công 1:1 → kiểm → kiểm chứng; sự cố thành case, quy tắc và cổng kiểm.](pipeline.svg)

**[nextcore-design](../plugins/nextcore-design/README.vi.md)**: cho ai giao UI. Xác định cỡ việc và tìm hiểu trước
(vấn đề, việc người dùng cần làm, mọi nhánh của luồng), rồi đặc tả và bản vẽ 5 trạng thái × 3 khổ, một lượt soát bởi
một *agent phản biện* tách riêng, thi công 1:1, và kiểm chứng người dùng thật sự làm xong được việc. Sửa một màn đã có thì bắt đầu từ **bản vẽ gốc**
nhân bản từ app đang chạy, chỉ vẽ phần thay đổi (delta). Hai thuật ngữ bạn sẽ gặp: **phiếu thiết kế (design card)** là một checklist ngắn gắn vào
mỗi bản vẽ (tính năng nào, trang nào, vì sao, đã dựng chưa, cộng thiết bị, trạng thái, màu và font đã đo); **phép thử
nheo mắt (squint test)** cho xem mỗi bản vẽ ở cỡ nhỏ, thang xám và bỏ bóng đổ để kiểm những thứ quan trọng vẫn nổi bật.
Skill không bao giờ chọn màu hay font thay bạn: nó giữ design system bạn đang có.

**[nextcore-dev](../plugins/nextcore-dev/skills/nextcore-dev/SKILL.md)**: cho việc backend và full-stack. Biến danh sách
trường của bản vẽ thành hợp đồng API (một hình dạng phản hồi, mã lỗi để UI ánh xạ sang trạng thái), auth trên mọi route
được chứng minh bằng một bước kiểm có đếm, tiền dùng số thập phân, migration viết tay, sửa dữ liệu production an toàn,
một hệ thống duy nhất cho job nền, 14 bẫy backend, và ghi chú cho Next.js, Laravel, Django, Rails, Express/Nest, PHP
thuần và WordPress.

**[nextcore-workflow](../plugins/nextcore-workflow/skills/nextcore-workflow/SKILL.md)**: cho người vận hành agent. Quy tắc nào
máy kiểm được thì thành git hook bạn cài vào, mỗi hook được chứng minh bằng cách cố ý cho nó báo lỗi một lần; chẩn đoán trước lần vá
thứ ba; bằng chứng trước khi báo "xong"; nhiều agent trên một repo mà không ghi đè việc của nhau; quyết định ghi trên
issue: thẻ issue, comment Nhận / Tiến độ / Bàn giao, commit nêu nguyên nhân gốc và thứ đã đo, định nghĩa XONG 6 điểm;
con số trong tài liệu được đo lại; dọn máy sau những phiên agent dài.

**[deploy-integration](../plugins/deploy-integration/skills/deploy-integration/SKILL.md)**: cho agent được bảo deploy.
Hiểu đường deploy của chính dự án trước khi làm: một `deploy-profile.json` mỗi repo (kênh, kích hoạt, đích, bước, xác
minh, lùi, điều cấm), ba đường — pipeline sẵn có chỉ đọc không viết lại, máy chủ agent đã vào được, máy chủ mới chỉ có
địa chỉ + root + mật khẩu theo thứ tự không tự khoá mình ngoài — và `deploy-profile-check` báo đỏ khi hồ sơ lệch
workflow hoặc lọt giá trị bí mật.

**[design-contract](../plugins/design-contract/skills/design-contract/SKILL.md)**: cho dự án cần giữ một diện mạo nhất quán.
Diện mạo thành năm luật script kiểm được (màu chỉ qua token, tên class, một class một địa chỉ, không ép bằng `!important`,
ngân sách chuyển động); `design-contract-lint` đọc HTML và CSS rồi báo `tệp:dòng`.

**[product-film](../plugins/product-film/skills/product-film/SKILL.md)**: cho người sắp ra mắt sản phẩm. Phim giới thiệu
15–75 giây cắt theo bài nhạc bất kỳ, dựng từ giao diện thật. `beat-map` dò tempo, chỗ vào nhịp, từng cú trống, khoảng nghỉ và
cách nối tới đoạn kết; `ui-extract` lấy thành phần giao diện từ app đang chạy và liệt kê chữ có vẻ riêng tư; mỗi khung hình
là hàm của thời gian nhạc; `film-render` rà lỗi, xem thử và xuất 60 fps có nhoè chuyển động; `film-check` đo cú cắt so với
nhịp, chỗ đứng hình, âm lượng, chớp sáng. Cần Chrome và ffmpeg. Skill không nghe nhạc thay người và không tự đăng.

**[vn-ecommerce-filing](../plugins/vn-ecommerce-filing/skills/vn-ecommerce-filing/SKILL.md)**: cho ai bán hàng, bán dịch vụ qua website hoặc app tại
Việt Nam. Phần lớn bài hướng dẫn trên mạng còn theo các nghị định đã hết hiệu lực từ 01/07/2026, nên bước đầu là kiểm lại luật. Sau đó
chọn thủ tục từ bằng chứng (ai sửa được sản phẩm, chỗ nào chốt được hợp đồng, chủ quản là ai), kiểm cả website theo từng nội dung và
từng thao tác bắt buộc, lập hồ sơ và điền bản nháp. Chủ website tự đăng nhập, đọc một trang tóm tắt và đồng ý đúng hồ sơ đó thì mới gửi.
Sau khi được xác nhận: gắn biểu tượng, báo cáo hằng năm, hạn 20 ngày làm việc khi có thay đổi. `filing-check` giữ các luật này:
`case`, `site`, `gate`. Đây là cách làm việc, không phải tư vấn pháp lý.

