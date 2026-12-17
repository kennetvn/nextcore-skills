# Liêm chính giao diện: điều một màn hình nợ người dùng nó

[English](interface-integrity.md)

Luật phong cách quyết định màn hình trông có đúng không. Luật liêm chính quyết định màn hình có **nói thật, tôn trọng tài sản
của người khác, tôn trọng sự chú ý và quyền riêng tư của người dùng** không. Một màn có thể qua hết cổng token, tương phản
mà vẫn trượt ở đây:
- số dư bịa;
- logo hãng khác vẽ lại;
- email lộ trong mọi ảnh chụp;
- popup bắt người dùng làm việc của máy.

Bảy luật này áp cho mọi hệ thiết kế trong gói và mọi bề mặt: bản mẫu, app, website, báo cáo, video. Chúng đứng trên gu.
Luật nào cũng sinh ra từ một lỗi đã lọt ít nhất một lần, và luật nào cũng có phép đo, để không phụ thuộc vào trí nhớ của ai.

## 1. Tôn trọng thương hiệu của người khác

Tên một sản phẩm hay công ty bên thứ ba nằm trong khung có chỗ cho logo (hàng, thẻ, chip, tab, ô chọn) thì phải hiện **dấu
chính thức của chủ thương hiệu đó**.

- Lấy dấu từ trang brand của hãng trước, rồi mới tới nguồn tuyển chọn (svgl.app, Wikimedia). Ghi nguồn và ngày lấy.
- Cấm: vẽ lại, đổi màu, kéo méo, cắt, viền, đổ bóng màu, ghép với chữ khác thành logo mới. Giữ khoảng thở, đặt trên nền mà
  hãng thiết kế cho nó.
- Không bao giờ thay bằng: chữ viết tắt 2 ký tự, icon chung (chìa khoá, hộp, phích cắm), logo sản phẩm của mình, ký tự «^».
- Thiếu dấu thì thêm vào thư viện logo dùng chung kèm nguồn. Không phát hành màn với hình tạm.
- Một thư viện, một registry, một thành phần (`<BrandLogo id>` / `data-brand="…"`). Không chép riêng cho từng màn.

*Đo:* mọi phần tử có chữ trùng tên trong registry nằm trong khung logo đều có dấu bên cạnh với `data-brand` khớp; 0 khung logo
chứa 1–3 chữ cái; 0 icon chung cạnh tên hãng.

## 2. Số thì thật, không thì để trống

- Không bịa số. Nhà cung cấp không cho đọc số dư thì ghi «chưa đọc được» và lý do. Hiện thứ biết được, ví dụ tiền đã chi do máy
  tự đếm, ghi rõ là tự đếm.
- Không cộng những thứ không cùng loại:
  - phần trăm của các bể khác nhau;
  - số dư của các nhà cung cấp khác nhau;
  - đô la với số lượt;
  - credit miễn phí với credit trả tiền.

  Mỗi bể một hàng, mỗi hàng dùng đơn vị của chính nó.
- Số đo được luôn kèm lúc đo. Dữ liệu minh hoạ trong bản mẫu ghi «minh hoạ».
- Ô tóm tắt trả lời câu người dùng thật sự hỏi («dùng được ngay mấy cái», «cái nào cạn trước»). Con số không ai hành động được là nhiễu.

*Đo:* 0 tổng trộn bể, đơn vị hay nhà cung cấp. Mọi số trực tiếp có giờ đo trên màn hoặc trong chú thích.

## 3. Riêng tư là mặc định

- Định danh cá nhân (email, số điện thoại, số giấy tờ) che mặc định: 2 ký tự đầu, khối mờ độ dài cố định, rồi tên miền. DOM lúc che
  không chứa giá trị thật, nên ảnh chụp và chia sẻ màn hình an toàn.
- Hiện là hành động có chủ ý và tại chỗ: rê chuột hoặc focus bàn phím vào đúng một giá trị, hoặc nút «hiện» của riêng panel đó.
- Bí mật (token, khoá) chỉ hiện đuôi ngắn (`…a3f9`). Không bao giờ hiện đủ, không vào log, issue hay bản mẫu.

*Đo:* ở chế độ mặc định, 0 phần tử chứa trọn một định danh đã lưu; 0 bí mật đầy đủ trong DOM.

## 4. Chỉ hỏi người điều chỉ người quyết được

- Lời nhắc bắt người dùng hành động phải là quyết định máy không tự làm được. Tự động hoá sẽ làm thì báo lại («đã giao P2 cho máy B»),
  không hỏi.
- Nút nói đúng việc nó làm. «Nhận» cho thứ người dùng không tự làm là nói sai; «Giao ngay» mới đúng.
- Một sự thật nói một lần. Không băng cảnh báo lặp lại điều mà điều khiển bị tắt đã tự giải thích. Băng chỉ dành cho lỗi người
  dùng xử lý được ngay.

*Đo:* tự động bật ⇒ 0 lời nhắc cho việc tự động làm; ≤ 1 băng mỗi màn và băng đó có hành động.

## 5. Chữ là nội dung, không phải trang trí

- Câu không bao giờ bị cắt «…»; định danh không bao giờ bị cắt hay tách giữa từ. Chữ dài thì làm như sau:
  - cho đủ chỗ;
  - hoặc xuống dòng ở điểm hợp lệ (trước `@`, ở dấu cách);
  - hoặc hiện khi rê chuột.

  Không đè lên ô bên cạnh.
- Không chữ nào ra khỏi hộp ở **bất kỳ** bề rộng nào. Thiết bị có đủ mọi bề rộng, nên phép đo là quét, không phải 2 hay 4 khổ cố định:
  - bề rộng 320 → 2560 px;
  - mọi mốc đổi bố cục ±1 px;
  - thu phóng 125/150 %;
  - cỡ chữ hệ điều hành 200 %.

*Đo:* script cả trang khi quét: 0 phần tử `scrollWidth > clientWidth`, 0 chữ ra ngoài hộp cha, 0 dấu «…» trên câu. Lỗi báo theo dải bề rộng.

## 6. Nhãn nói đúng sự thật về đối tượng

- Không gắn vị trí, chủ sở hữu hay trạng thái mà dữ liệu không có: tên máy trên tài khoản đồng bộ mọi máy; «của bạn» trên thứ cả nhóm dùng chung.
- Trạng thái và giá trị là hai thứ: pill = trạng thái, chip = giá trị. Nhãn là chữ thường, không phải hộp trông như ô nhập.
- Ô trạng thái là một dòng. Thông tin phụ vào chú thích khi rê chuột, không thành dòng thứ hai làm mọi hàng cao lên.

*Đo:* 0 nhãn vị trí/chủ sở hữu trên dữ liệu dùng chung; mọi hàng trong bảng cùng chiều cao.

## 7. Ai cũng dùng được

Tương phản chữ ≥ 4,5:1, vùng bấm ≥ 32 px (44 px khi cảm ứng), mọi hành động tới được bằng bàn phím và có viền focus thấy được,
`prefers-reduced-motion` dừng mọi hoạt ảnh. Không tuỳ chọn, không «để sau».

*Đo:* script tương phản và vùng bấm khi quét; đi hết điều khiển bằng bàn phím; giả lập giảm chuyển động thì mọi phần tử
`animationName: none`.

---

**Khi luật đụng nhau:** liêm chính thắng phong cách. Màu thương hiệu ngoài bảng màu bên trong dấu của hãng là đúng. Một con số
tổng đẹp mà cộng những thứ không cùng loại là sai.

**Thêm luật:** chỉ từ một lỗi đã lọt hoặc suýt lọt, kèm phép đo bắt được nó. Ghi ca vào `CASES.md` của hệ thiết kế.
