# Câu hỏi, bằng chứng và ai đang dùng

[← README](../README.vi.md) · [English](faq.md)

## Agent làm theo skill thì khác gì

**Design: mọi trạng thái được vẽ và soát trước khi có dòng code nào.** Không có skill, agent code đúng một màn hình
"mọi thứ suôn sẻ" ở khổ desktop. Có skill, agent viết một đặc tả ngắn, vẽ các trạng thái trống / đang tải / lỗi /
thành công ở khổ điện thoại, máy tính bảng và desktop, chỉ dùng màu và font của bạn, rồi **một agent thứ hai** soát bản
vẽ. Một lượt soát thật, đã rút gọn:

```text
VERDICT: revise
BLOCKING
1. all 6 artboards · body text — uses a font the product doesn't ship → use the brand font token
3. no 768 px artboard — the header row (4 filter chips + button ≈ 560 px) cannot fit a tablet
4. grayscale view · "Copy hand-over" button — turns into a grey block as heavy as the filter chips:
   the hierarchy depends on colour alone → make the selected chip an outline, give the button its own row
```

**Backend: lỗi phải hiện ra là lỗi trên UI.** Không có skill:

```js
// a user without access gets 200 and an empty list — the screen says "No bookings yet"
if (!canView) return Response.json([])
```

Có `nextcore-dev`, mỗi trạng thái UI ứng với đúng một tín hiệu từ backend:

```js
if (!canView) return fail(403, 'FORBIDDEN', 'You can only see bookings for your own properties')
// UI: data: [] → Empty state · FORBIDDEN → Permission state · success: false → Error state
```

**Vận hành agent: lần vá nhanh thứ ba phải có chẩn đoán.** Với pre-commit hook của skill workflow:

```text
$ git commit -m "fix: cart total again"
third-patch: BLOCKED — src/cart.js already has 2 fix commits in the last 72h:
    2ac251f fix: cart total again
    6828023 fix: cart total rounding
Write a diagnosis before patching again: docs/diagnosis/<area>.md naming the file, with three sections —
  ## Symptom · ## Hypothesis · ## Observation
```

## Vì sao có các quy tắc này

Mỗi quy tắc được thêm vào sau khi điều ngược lại đã xảy ra trên sản phẩm thật và đã được đo:

| Chuyện đã xảy ra | Quy tắc rút ra |
|---|---|
| 56 bản vẽ màn hình: 51 bản không có bố cục máy tính bảng, 29 bản dùng dưới 85% màu thương hiệu, 20 bản dùng font mà sản phẩm không có | vẽ 3 khổ; đo mọi bản vẽ (*phiếu thiết kế*) trước khi duyệt |
| lỗi không có quyền trả về HTTP 200 + danh sách rỗng, nên người dùng thấy "không có dữ liệu" thay vì "không có quyền" | một hình dạng phản hồi; mỗi trạng thái UI một tín hiệu backend |
| một bước kiểm auth in "OK" trong khi bỏ sót 53% tệp route | cổng kiểm phải in ra nó đã kiểm những gì ("728/739 routes, 11 exempt") |
| trên một dịch vụ PHP, 0 trong 27 endpoint API kiểm người gọi; hai endpoint upload "tạm thời" cho ai cũng ghi đè được code PHP | gác mọi endpoint và đếm chúng, trên mọi stack |
| một job nền báo SUCCESS suốt 23 ngày trong khi kết nối của nó đã chết | trạng thái của job phải phản ánh lỗi |
| 473 bản phát hành extension trong 90 ngày, 2 commit tìm ra nguyên nhân gốc; một tính năng mất 11 bản vá triệu chứng | lần vá thứ ba vào cùng một chỗ phải có chẩn đoán |
| tài liệu ghi "76 routes without auth"; số thật là 0 | con số trong tài liệu phải kèm ngày và được đo lại |

### Các con số này chứng minh gì, và không chứng minh gì

Chúng đến từ một sản phẩm, do chính người làm ra sản phẩm đó đo. Chúng cho thấy các vấn đề là có thật và công cụ tìm
ra được chúng. Chúng **không** phải bằng chứng độc lập rằng skill làm một nhóm làm việc nhanh hơn:

| Đã chứng minh | Chưa chứng minh |
|---|---|
| các sự cố ở bảng trên đã xảy ra trên sản phẩm đang chạy và được đếm từ git, CI, log của nó | "năng suất +X%", "bug −Y%", "chi phí AI −Z%" — không có phép so trước/sau có đối chứng, nên chúng tôi không nêu con số nào |
| `slop-check`, `token-audit`, `third-patch` tìm ra các vấn đề này — bạn tự kiểm được trên code của mình trong một phút | rằng các quy tắc hợp với mọi nhóm; chúng được chỉnh trên một codebase |
| công cụ có test chạy trong CI (3 hệ điều hành × Node 18/20/22) | kiểm chứng từ bên ngoài — repo còn mới, chưa ai bên ngoài lặp lại được các con số này |

Cách nhanh nhất để đánh giá: chạy công cụ trên repository của bạn và đếm những gì nó báo mà bạn đồng ý. Nếu bạn đo được
trước/sau trên một dự án thật, [thêm vào đây](https://github.com/kennetvn/nextcore-skills/issues/new?template=showcase.yml)
— đó là bằng chứng mà README này tự nó không đưa ra được.

## Sản phẩm dùng các skill này

| Sản phẩm | Là gì | Stack |
|---|---|---|
| [homestaynextcore.org](https://homestaynextcore.org) | đặt phòng homestay ở Việt Nam, kèm các extension trình duyệt cho người vận hành; nơi mọi quy tắc ở đây được đo | Next.js, Prisma, MySQL, Chrome extension |
| [NextCore Browser](https://nextcoreops.com/vi/nextcore-browser/) | app máy tính chạy nhiều hồ sơ trình duyệt song song, mỗi hồ sơ có đăng nhập, cookie và proxy riêng; agent AI điều khiển qua MCP. Mọi màn được vẽ trước khi code, bằng các skill này | Electron, React, TypeScript, Playwright, MCP; Windows, macOS, Linux |

Bạn đang dùng skill hoặc công cụ cho một sản phẩm thật? [Thêm sản phẩm của bạn](https://github.com/kennetvn/nextcore-skills/issues/new?template=showcase.yml):
một dòng nói nó là gì, stack, và (nếu có) một con số đã thay đổi. Bài học đến từ sản phẩm có trong bảng này được ghi
tên sản phẩm ngay cạnh quy tắc mà nó tạo ra.

### Quy mô homestaynextcore.org và NextCore Browser

[![Quy mô homestaynextcore.org, các extension và NextCore Browser: tệp, dòng, trang, route API, model, tool MCP, bản phát hành, commit và ước tính chi phí làm lại theo COCOMO](https://raw.githubusercontent.com/kennetvn/nextcore-stats/main/quy-mo.vi.svg)](https://raw.githubusercontent.com/kennetvn/nextcore-stats/main/quy-mo.json)

CI đếm lại sau mỗi lần push vào sản phẩm (và mỗi ngày), nên số đi theo sản phẩm; số thô ở
[quy-mo.json](https://raw.githubusercontent.com/kennetvn/nextcore-stats/main/quy-mo.json). Chỉ tệp git theo dõi, dòng không trống; bỏ các bản extension đã lưu trữ, bundle sinh tự
động, ghi chú kế hoạch và hình ảnh. Ba khối mã trong một phép đếm: ứng dụng web, các extension trình duyệt và app máy
tính NextCore Browser (tool MCP riêng đếm theo tên, bản phát hành đếm theo tag phiên bản). Một người chủ điều khiển các agent AI viết code, các skill này được viết dần trong
lúc làm.

Các dòng chi phí là con số mô hình COCOMO chuẩn (basic, organic; mô hình mà `scc` in ra) ước tính để làm lại từ đầu —
không phải giá thị trường, doanh thu hay định giá công ty. Hãy đọc như một bậc độ lớn: COCOMO đếm dòng, mà code do AI
viết thường nhiều dòng hơn cho cùng một tính năng so với code viết tay, nên con số bị đội lên. Khoảng cách giữa ước
tính đó và những gì đã thực sự diễn ra không phải phép đo tác dụng của skill — xem
[các con số này chứng minh gì](#các-con-số-này-chứng-minh-gì-và-không-chứng-minh-gì).

## Câu hỏi thường gặp

<details>
<summary><b>Có cần Claude Code không?</b></summary>

Không. Skill là Markdown, agent nào cũng làm theo được; công cụ là script Node.

</details>

<details>
<summary><b>"Claude Design" trong tài liệu là gì?</b></summary>

Canvas của Anthropic để vẽ màn hình. Bạn không cần nó: các công cụ design
đọc mockup `.html` thường từ bất kỳ nguồn nào.

</details>

<details>
<summary><b>Code của tôi có bị gửi đi đâu không?</b></summary>

Không. Mọi công cụ đọc tệp trên máy và in ra báo cáo.

</details>

<details>
<summary><b>Số liệu lấy từ đâu?</b></summary>

Từ [homestaynextcore.org](https://homestaynextcore.org): repository, CI và log production của
nó (mã nguồn không công khai). Các quy tắc được viết để bạn dùng được mà không cần biết sản phẩm đó.

</details>

<details>
<summary><b>`kennetvn/nextcore-design` và bộ catalogue 147 skill cũ đi đâu rồi?</b></summary>

Repo design đã được gộp vào
`plugins/nextcore-design` cùng toàn bộ lịch sử. Bộ catalogue cũ (chưa từng được đo trên một dự án thật) được giữ ở tag
[`legacy-v3.0.1`](https://github.com/kennetvn/nextcore-skills/tree/legacy-v3.0.1).

</details>
