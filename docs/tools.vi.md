# Các công cụ

[← README](../README.vi.md) · [English](tools.md)

## Các công cụ

| Công cụ | Kiểm gì | Dùng khi |
|---|---|---|
| `slop-check` | 11 dấu hiệu của code UI viết theo quán tính: màu viết cứng, gradient tím mặc định, `transition: all`, icon emoji, dữ liệu mẫu giả, vá pixel… | trong CI, trên template / CSS |
| `token-audit` | cặp màu chữ/nền đạt độ tương phản WCAG ở chế độ sáng **và** dark mode; màu thiếu bản tối; `var()` trỏ vào thứ không tồn tại | khi đổi màu |
| `design-card` | mỗi bản vẽ có khổ điện thoại/máy tính bảng/desktop, đủ 4 trạng thái, màu và font thương hiệu, và trang đó có thật | trước khi duyệt bản vẽ |
| `design-review` | một trang HTML (kèm ảnh chụp) cho xem mỗi bản vẽ ở cỡ nhỏ, thang xám, bỏ trang trí | khi soát bản vẽ |
| `spec-check` | phần suy nghĩ trước khi vẽ và sau khi làm: cỡ task, vấn đề, việc người dùng cần làm, mọi nhánh của luồng, giả định kiểm được, báo cáo kiểm chứng khi đã lên | trước khi vẽ; trước khi báo xong |
| `doc-drift` | con số ghi trong tài liệu nay không còn đúng | đầu phiên, trong CI |
| `third-patch` | chặn lần sửa thứ ba vào cùng một tệp trong 72 h nếu chưa có ghi chú chẩn đoán | pre-commit hook |
| `github-bootstrap` | biến repo thành bàn làm việc của agent: nhãn trạng thái / ưu tiên, mẫu issue có "xong khi", mẫu PR, một hộp thư quyết định ghim đầu; chạy lại không đổi gì, có `--dry-run` | một lần mỗi repo |
| `issue-claim` | khoá nhận việc trên issue có hạn (comment + nhãn + người nhận), chạy trên GitHub (`gh`), GitLab (`glab`), Gitea / Forgejo (REST, `$GITEA_TOKEN`; nền tảng đọc từ `git remote origin` hoặc `--host`); giành chỉ bằng `--force-with-lease`; `release --close` từ chối khi còn ô chưa tick mà không ghi chuyển sang issue nào | trước khi làm / sau khi bàn giao issue |
| `deploy-profile-check` | hồ sơ deploy còn khớp workflow (nhánh và paths kích hoạt, chạy tay, tên, mọi `secrets.*` / `vars.*` hai chiều, nhãn runner) và không chứa mật khẩu, khoá, token | trong CI cạnh workflow deploy |
| `commit-trail` | commit phải nêu issue, commit sửa lỗi phải nêu nguyên nhân gốc, commit sửa lỗi / tính năng / hiệu năng phải ghi lệnh đã chạy và con số; "tested" bị từ chối; `--range` đo độ phủ trên lịch sử của bạn | hook `commit-msg`; chạy báo cáo trước khi bật |
| `design-contract-lint` | HTML và CSS so với hợp đồng thiết kế: hex ngoài tệp token, `var()` không ai khai, `!important`, `transition: all`, vòng lặp chạy mãi, class khai hai lần, tên class sai khuôn | pre-commit và CI trên `src/` |
| `beat-map` | tệp nhạc bất kỳ: tempo, từng phách (kể cả khi trôi nhịp), cú trống, chỗ vào nhịp, khoảng nghỉ, đoạn kết, chỗ nối cho độ dài mong muốn; cần ffmpeg | trước khi lên phim |
| `ui-extract` | lấy một thành phần giao diện từ trang đang chạy kèm style thật, thay dữ liệu mẫu, liệt kê email, số điện thoại, IP, mã còn sót; cần Chrome | cho mọi giao diện xuất hiện trong phim |
| `film-render` | thư mục phim: `audit` (cảnh lệch nhịp, sân khấu trống, chữ bị cắt / đè / quá nhanh), `still`, `sheet`, `film`; cần Chrome và ffmpeg | trong lúc dựng |
| `film-check` | video đã xuất: cú cắt trong 80 ms quanh nhịp, đứng hình, âm lượng, chớp quá 3 lần mỗi giây; cần ffmpeg | trước khi đưa ai xem |
| `filing-check` | website, app bán hàng tại Việt Nam: `case` (thủ tục nào, nơi nào xác nhận, hạn), `site` (trang công khai có đủ nội dung bắt buộc không), `gate` (chỉ mở khi kiểm đủ và chủ website đã duyệt đúng hồ sơ đó) | trước khi thông báo, đăng ký hoặc sửa hồ sơ |

Chạy bất kỳ công cụ nào bằng `npx -y -p github:kennetvn/nextcore-skills <tool> …`; `<tool> --help` in ra các tuỳ chọn.
Tất cả là Node ≥18 thuần, không phụ thuộc thư viện, và mỗi công cụ được thử theo hai chiều: phải bắt được
ví dụ sai và im lặng với ví dụ đúng.

## Thử trong một phút

```bash
npx -y -p github:kennetvn/nextcore-skills slop-check resources --warn-only
npx -y -p github:kennetvn/nextcore-skills token-audit resources/sass/_tokens.scss
```

Lần chạy đầu tải gói về (≈20 s, không có thư viện nào phải cài). Trỏ `slop-check` vào thư mục template/CSS của bạn;
trỏ `token-audit` vào tệp khai báo màu (CSS custom property hoặc biến SCSS/LESS; không có thì bỏ qua). Kết quả trên
một view Laravel nhỏ:

<details>
<summary>Kết quả mẫu trên một view Laravel nhỏ</summary>

```text
ERROR  resources/views/rooms.blade.php:1  [color-literal] hex outside tokens — use var(--…)
warn   resources/views/rooms.blade.php:1  [purple-gradient] default AI gradient — use brand tokens
ERROR  resources/views/rooms.blade.php:1  [transition-all] list the properties you animate
warn   resources/views/rooms.blade.php:2  [emoji-icon] use an icon set, not emoji
ERROR  resources/views/rooms.blade.php:3  [placeholder-data] use realistic sample data
ERROR  resources/views/rooms.blade.php:4  [break-all] cuts identifiers in half — widen the box or shrink text
warn   resources/sass/_tokens.scss:6      [pixel-patch] off-scale spacing looks like a pixel patch
…  (2 more warnings trimmed)
slop-check: 9 finding(s), 4 error(s)

ERROR  [contrast] light: $warning-fg on $warning
        1.63:1 (X-fg on X) — needs 4.5:1 for body text
ERROR  [contrast] light: $ink-muted on $bg
        2.07:1 (text on surface) — needs 4.5:1 for body text
```

</details>

Trên ứng dụng production 2,226 tệp nơi các quy tắc này ra đời, `slop-check` báo 4,932 phát hiện trong 2 giây. Với một
codebase cũ thì vậy là bình thường: chạy kèm `--warn-only`, sửa code mới trước, để con số tự giảm dần.

## Chạy được với stack của bạn

| Stack | `slop-check` đọc | `token-audit` đọc | Trang cho `design-card` |
|---|---|---|---|
| Next.js / React / Remix | `.tsx .jsx .css` | CSS custom property, Tailwind v4 `@theme`, Tailwind v3 `tailwind.config.js` | `--app src/app` hoặc `--app pages` |
| Laravel / PHP thuần / WordPress | `.blade.php .php .css .scss` | SCSS `$vars`, CSS custom property, bảng màu `theme.json` của WordPress | `--routes routes/web.php` |
| Symfony / Craft | `.twig` | CSS / SCSS | `--routes routes.txt` |
| Django / Flask | `.html .jinja .j2` | CSS / SCSS | `--routes routes.txt` |
| Rails | `.erb` | CSS / SCSS | `bin/rails routes > routes.txt` |
| Vue / Nuxt / Svelte / Astro | `.vue .svelte .astro` | CSS custom property | `--routes routes.txt` |
| Shopify / Jekyll / Eleventy | `.liquid .njk .hbs` | CSS / SCSS | `--routes routes.txt` |
| ASP.NET | `.cshtml .razor` | CSS / SCSS | `--routes routes.txt` |
