# Chạy tự động: NextCore Browser và NextCore Ops

[← README](../README.vi.md) · [English](autopilot-ncb.md)

## Chạy quy tắc tự động: NextCore Browser

![Issue GitHub vào sổ việc, rồi tới tab agent rảnh trên một trong các máy của bạn; bàn giao (commit, test, số đo) được agent trưởng kiểm: thiếu bằng chứng thì trả lại, đủ thì đóng issue. Tab đứng hoặc tài khoản AI hết lượt thì việc chuyển sang máy, model hoặc tài khoản khác; chỉ những gì agent không tự quyết được mới tới hộp thư chủ.](autopilot.vi.svg)

Skill là chữ cho agent đọc; hook bắt commit sai. Cả hai không thấy được agent dừng giữa chừng, báo «xong» mà không có
bằng chứng, hay ngồi im vì tài khoản AI hết lượt. Trên sản phẩm sinh ra các quy tắc này, phần đó do
[NextCore Browser](https://nextcoreops.com/vi/nextcore-browser/) cùng hàng đợi việc [Command](https://nextcoreops.com/vi/nextcore-command/) chạy — app máy tính của cùng nhóm ([NextCore Ops](#ai-duy-trì-repo-này-nextcore-ops)) (Windows, macOS,
Linux; tính phí theo máy). Nó thêm gì so với skill:

| Quy tắc trong skill | Chỉ có skill + hook | Trong NextCore Browser |
|---|---|---|
| làm theo issue, mỗi việc một người nhận | agent tự nhận (`issue-claim`) | sổ việc giao từng issue cho tab agent đang rảnh trên một trong các máy của bạn; một việc một tab |
| bằng chứng trước khi báo xong | bạn tự đọc bàn giao và kiểm | agent trưởng kiểm bàn giao (commit đã lên origin, test, số đo), thiếu bằng chứng thì trả lại |
| làm tiếp, không dừng ở lỗi đầu tiên | bạn tự phát hiện agent đứng | tab đứng hay bị chặn hiện trên một bảng; việc chuyển sang máy, model hoặc tài khoản AI khác |
| nhiều agent trên một repo | worktree + commit theo tệp | như vậy, cộng khoá tệp theo việc giữa các máy |
| vẽ màn trước khi code | bản mẫu HTML trong thư mục | bản mẫu lưu kèm phiên bản, ghi chú, link chia sẻ; đo trên profile trình duyệt thật ở khổ điện thoại, máy tính bảng, desktop |
| chọn việc theo mục tiêu và số đo, không theo thứ agent tình cờ thấy | bạn viết mục tiêu trong issue; agent đề xuất trong bình luận | mỗi dự án một trang định hướng và một hộp đề xuất để bạn duyệt hoặc bỏ (từ 0.3.224, xem [bên dưới](#định-hướng-dự-án-và-hộp-đề-xuất)) |
| chỉ hỏi người những gì agent không tự quyết được | issue gắn nhãn cho chủ | một hộp thư quyết định cho chủ, xem trên máy tính hoặc điện thoại |

Skill vẫn miễn phí và chạy được không cần nó. NextCore Browser dành cho lúc bạn chạy nhiều agent hàng giờ và muốn quy
tắc được giữ mà không phải canh từng tab.

### Định hướng dự án và hộp đề xuất

Từ bản 0.3.224, trong NextCore Command › Định hướng:

1. **Soạn nháp.** App đọc README, tệp luật cho agent, lịch sử commit và issue đang mở, không gọi model. Bạn điền số đo,
   mốc đích và hạn; nháp để trống số đo và mốc đích, không đoán.
2. **Duyệt.** Agent nhận bản đã duyệt kèm mỗi lời giao. Sửa về sau thành bản kế, chưa đổi gì tới lúc bạn duyệt.
3. **Quyết từng đề xuất.** App tìm việc theo từng mục tiêu, chỉ đọc, và ghi mỗi việc kèm con số hiện tại, con số dự kiến
   và chỗ nhìn thấy. Duyệt thì việc vào sổ; Bỏ thì cất đi tới khi con số đó đổi quá 5 %. App không mở issue trên repo của bạn.
4. **Đặt trần mỗi ngày.** Token dùng để tự tìm việc dừng ở trần bạn chọn (mặc định 200.000, hoặc Tắt) tới 0 giờ. Việc
   bạn giao vẫn chạy.

Với agent chạy trong NextCore Browser: `projectDirection` (gọi qua `ncb_app_call`) đọc định hướng và lưu nháp,
`projectProposals` đọc hộp. Duyệt, bỏ và đặt trần đóng với agent: soạn nháp xong thì báo người dùng vào duyệt. Quy tắc
phía sau dùng được mà không cần app: [việc agent tự tìm ra](../plugins/nextcore-workflow/skills/nextcore-workflow/references/autonomy-and-issues.md#work-you-find-yourself) (tiếng Anh).

## Ai duy trì repo này: NextCore Ops

[NextCore Ops](https://nextcoreops.com/vi/) là nhóm kỹ sư nhỏ ở Đà Lạt đã viết các skill này trong lúc dựng và vận hành
những sản phẩm ở trên. Mọi thứ ở đây được đo trên chính hệ thống nhóm dùng hằng ngày.

| | Là gì |
|---|---|
| [NextCore Browser](https://nextcoreops.com/vi/nextcore-browser/) | app máy tính: nhiều profile trình duyệt cho người và agent, một máy chính điều phối agent trên nhiều máy |
| [NextCore Command](https://nextcoreops.com/vi/nextcore-command/) | nằm trong NextCore Browser: hàng đợi việc gắn với issue, chấm điểm việc, giao cho tab agent rảnh đúng máy, kiểm commit trước khi đóng |
| [NextCore Design](https://nextcoreops.com/vi/nextcore-design/) | nằm trong NextCore Browser: agent vẽ mỗi màn đủ 5 trạng thái × 4 khổ qua MCP trước khi viết mã |
| [Dịch vụ](https://nextcoreops.com/vi/services/) | làm phần mềm web, máy tính, di động theo yêu cầu và tự động hoá bằng AI agent, theo đúng các quy tắc này — [kể cho chúng tôi về dự án của bạn](https://nextcoreops.com/vi/contact/) |

Skill, công cụ kiểm và case trong repo miễn phí cho cá nhân, học tập, nghiên cứu và việc phi thương mại; không cái nào cần sản phẩm hay tài khoản NextCore Ops. Dùng để kiếm tiền (bán lại, đổi tên, dịch vụ thu phí, đưa vào sản phẩm công ty) cần [giấy phép thương mại](https://nextcoreops.com/vi/contact/).
