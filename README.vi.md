<p align="center"><img src="docs/hero.svg" width="100%" alt="nextcore-skills — agent AI giao UI và API chạy được lâu. Skill và công cụ kiểm không phụ thuộc thư viện, rút ra từ một sản phẩm đang chạy: design, dev, workflow."></p>

Bốn skill để agent viết code bằng AI làm theo — **design**, **dev**, **workflow**, **deploy** — một bộ **starter** dựng
repo cho agent trong một lệnh, và mười một cổng kiểm nhỏ bạn chạy được trên dự án của mình trong một phút: Next.js,
Laravel, PHP thuần, Django, Rails, Vue, bất cứ thứ gì render ra HTML. Rút ra từ
[homestaynextcore.org](https://homestaynextcore.org), một nền tảng đặt phòng đang chạy thật, do các agent AI viết và vẫn
vận hành.

| Bạn muốn… | Bắt đầu với |
|---|---|
| biết bộ này có hợp dự án không | `npx -y -p github:kennetvn/nextcore-skills nextcore measure` — chỉ đọc, không gửi gì đi |
| agent làm theo quy tắc | [cài skill](#cài-skill) mà `measure` khuyên |
| quy tắc mà commit không lách được (sửa lỗi phải nêu gốc + số đo, nhận việc trước khi làm, xong = 6 điểm) | [`nextcore-starter`](#bắt-đầu-nhanh): quy tắc lõi, lệnh slash, git hook |
| quy tắc được giữ cả khi agent tự chạy, trên nhiều máy và nhiều tài khoản AI | [NextCore Browser](#chạy-quy-tắc-tự-động-nextcore-browser) |

[![License: PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-0293DA.svg)](LICENSE)
[![test](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml/badge.svg)](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml)
[![Node ≥18](https://img.shields.io/badge/node-%E2%89%A518-16181D.svg)](package.json)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-0293DA.svg)](package.json)
[English](README.md)

![Chạy slop-check trên một view Laravel: 9 phát hiện, 4 lỗi (mã màu ngoài token, gradient tím mặc định, transition all, icon emoji, dữ liệu mẫu giả, break-all); token-audit: hai cặp chữ/nền dưới tương phản 4.5:1. Không phụ thuộc thư viện, không gửi gì đi.](docs/demo.svg)

## Bắt đầu nhanh

```bash
# Claude Code — thêm skill
/plugin marketplace add kennetvn/nextcore-skills
/plugin install nextcore-design@nextcore      # thêm: nextcore-dev, nextcore-workflow, deploy-integration

# Dự án bất kỳ, stack bất kỳ — đo, xem skill nào hợp (không cài, không gửi gì đi)
npx -y -p github:kennetvn/nextcore-skills nextcore measure
```

**Hoặc để agent tự làm** — dán câu này cho Claude Code, Cursor, Codex, Gemini CLI, Copilot hay Windsurf:

```text
Đọc https://github.com/kennetvn/nextcore-skills/blob/main/AGENTS.md, đo dự án này,
cho tôi biết skill nào hợp và vì sao, rồi tự cài những skill đó cho bạn.
```

**Repo mới, làm việc qua GitHub?** Một lệnh cài bộ starter — quy tắc lõi, quy trình issue/commit/quyết định/xong, lệnh
slash và git hook chặn commit thiếu nguyên nhân và số đo (Claude Code, Codex, Antigravity):

```bash
npx -y -p github:kennetvn/nextcore-skills nextcore-starter            # --dry-run để xem trước; --github thêm nhãn + hộp thư quyết định
```

Cài tay cho agent khác: [cài skill](#cài-skill). Kết quả mẫu và sáu công cụ còn lại: [thử trong một phút](#thử-trong-một-phút).

## Bốn skill

![Các skill khớp với nhau thế nào: xác định cỡ → tìm hiểu vấn đề → đặc tả + vẽ → phản biện → hợp đồng API → thi công 1:1 → kiểm → kiểm chứng; sự cố thành case, quy tắc và cổng kiểm.](docs/pipeline.svg)

**[nextcore-design](plugins/nextcore-design/README.vi.md)**: cho ai giao UI. Xác định cỡ việc và tìm hiểu trước
(vấn đề, việc người dùng cần làm, mọi nhánh của luồng), rồi đặc tả và bản vẽ 5 trạng thái × 3 khổ, một lượt soát bởi
một *agent phản biện* tách riêng, thi công 1:1, và kiểm chứng người dùng thật sự làm xong được việc. Sửa một màn đã có thì bắt đầu từ **bản vẽ gốc**
nhân bản từ app đang chạy, chỉ vẽ phần thay đổi (delta). Hai thuật ngữ bạn sẽ gặp: **phiếu thiết kế (design card)** là một checklist ngắn gắn vào
mỗi bản vẽ (tính năng nào, trang nào, vì sao, đã dựng chưa, cộng thiết bị, trạng thái, màu và font đã đo); **phép thử
nheo mắt (squint test)** cho xem mỗi bản vẽ ở cỡ nhỏ, thang xám và bỏ bóng đổ để kiểm những thứ quan trọng vẫn nổi bật.
Skill không bao giờ chọn màu hay font thay bạn: nó giữ design system bạn đang có.

**[nextcore-dev](plugins/nextcore-dev/skills/nextcore-dev/SKILL.md)**: cho việc backend và full-stack. Biến danh sách
trường của bản vẽ thành hợp đồng API (một hình dạng phản hồi, mã lỗi để UI ánh xạ sang trạng thái), auth trên mọi route
được chứng minh bằng một bước kiểm có đếm, tiền dùng số thập phân, migration viết tay, sửa dữ liệu production an toàn,
một hệ thống duy nhất cho job nền, 14 bẫy backend, và ghi chú cho Next.js, Laravel, Django, Rails, Express/Nest, PHP
thuần và WordPress.

**[nextcore-workflow](plugins/nextcore-workflow/skills/nextcore-workflow/SKILL.md)**: cho người vận hành agent. Quy tắc nào
máy kiểm được thì thành git hook bạn cài vào, mỗi hook được chứng minh bằng cách cố ý cho nó báo lỗi một lần; chẩn đoán trước lần vá
thứ ba; bằng chứng trước khi báo "xong"; nhiều agent trên một repo mà không ghi đè việc của nhau; quyết định ghi trên
issue: thẻ issue, comment Nhận / Tiến độ / Bàn giao, commit nêu nguyên nhân gốc và thứ đã đo, định nghĩa XONG 6 điểm;
con số trong tài liệu được đo lại; dọn máy sau những phiên agent dài.

**[deploy-integration](plugins/deploy-integration/skills/deploy-integration/SKILL.md)**: cho agent được bảo deploy.
Hiểu đường deploy của chính dự án trước khi làm: một `deploy-profile.json` mỗi repo (kênh, kích hoạt, đích, bước, xác
minh, lùi, điều cấm), ba đường — pipeline sẵn có chỉ đọc không viết lại, máy chủ agent đã vào được, máy chủ mới chỉ có
địa chỉ + root + mật khẩu theo thứ tự không tự khoá mình ngoài — và `deploy-profile-check` báo đỏ khi hồ sơ lệch
workflow hoặc lọt giá trị bí mật.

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
| `issue-claim` | khoá nhận việc trên issue có hạn (comment + nhãn + người nhận), giành chỉ bằng `--force-with-lease`; `release --close` từ chối khi còn ô chưa tick mà không ghi chuyển sang issue nào | trước khi làm / sau khi bàn giao issue |
| `deploy-profile-check` | hồ sơ deploy còn khớp workflow (nhánh và paths kích hoạt, chạy tay, tên, mọi `secrets.*` / `vars.*` hai chiều, nhãn runner) và không chứa mật khẩu, khoá, token | trong CI cạnh workflow deploy |
| `commit-trail` | commit phải nêu issue, commit sửa lỗi phải nêu nguyên nhân gốc, commit sửa lỗi / tính năng / hiệu năng phải ghi lệnh đã chạy và con số; "tested" bị từ chối; `--range` đo độ phủ trên lịch sử của bạn | hook `commit-msg`; chạy báo cáo trước khi bật |

Chạy bất kỳ công cụ nào bằng `npx -y -p github:kennetvn/nextcore-skills <tool> …`; `<tool> --help` in ra các tuỳ chọn.
Tất cả là Node ≥18 thuần, không phụ thuộc thư viện, và mỗi công cụ được thử theo hai chiều: phải bắt được
ví dụ sai và im lặng với ví dụ đúng.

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

## Các case

**[cases/](cases/README.md)** — những sự cố đứng sau các quy tắc, mỗi case một tệp: triệu chứng có số đo, nguyên nhân,
cách sửa kèm số trước/sau, một lệnh hoặc test bắt được nó, và quy tắc cho agent. Xếp theo **tầng** (code, data, infra,
devops, performance, testing, ai-agents, process), **mảng** (api, database, security, jobs…) và **stack** (nextjs,
prisma, mysql, nginx, pm2… — danh sách mở), để nhóm Laravel hay Django đi thẳng tới phần hợp với mình. Case mới được
thêm dần khi sản phẩm tiếp tục chạy; case của bạn cũng được chào đón. Nền tảng tích hợp có **sổ tay (playbook)** — cái gì còn
dùng được và kiểm khi nào, cách tự kiểm lại, cách vận hành: đầu tiên là [Zalo cá nhân với zca-js](cases/zalo/README.md).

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

## Cài skill

```bash
# Claude Code
/plugin marketplace add kennetvn/nextcore-skills
/plugin install nextcore-design@nextcore      # and/or nextcore-dev@nextcore, nextcore-workflow@nextcore
```

`@nextcore` là tên marketplace ở lệnh đầu tiên, không phải số phiên bản.

Đo và chỉ cài những gì hợp, một lệnh: `nextcore all --agent <agent>`. Hoặc cài skill tự chọn — ghi đúng chỗ agent đó đọc,
giữ nguyên tệp của bạn, chạy lại chỉ cập nhật:

```bash
# --agent claude · cursor · codex · gemini · copilot · windsurf · generic
npx -y -p github:kennetvn/nextcore-skills nextcore-install --agent cursor --skills design
npx -y -p github:kennetvn/nextcore-skills nextcore-install --agent codex --dry-run
```

Claude Code → `.claude/skills/` + `.claude/agents/` · Cursor → `.cursor/rules/*.mdc` · Codex → `AGENTS.md` · Gemini CLI →
`GEMINI.md` · Copilot → `.github/copilot-instructions.md` · Windsurf → `.windsurf/rules/`; tệp skill nằm trong `.nextcore/`.
Giữ bản mới bằng `nextcore update` — skill đã cài tự nhắc agent chạy khoảng mỗi tuần, và lệnh in ra thay đổi trước khi
cập nhật. Agent làm gì sau khi cài: [AGENTS.md §4](AGENTS.md#4-use--after-install).

| Bạn là… | Bắt đầu với |
|---|---|
| developer có UI cứ phải vá đi vá lại | `slop-check` + `token-audit` với `--warn-only`, rồi nextcore-design cho màn hình mới kế tiếp |
| developer backend được giao mockup | nextcore-dev: [checklist bàn giao](plugins/nextcore-dev/skills/nextcore-dev/references/handoff.md) và [hợp đồng API](plugins/nextcore-dev/skills/nextcore-dev/references/api-contract.md) |
| team PHP / WordPress / Django / Rails | nextcore-dev [ghi chú theo stack](plugins/nextcore-dev/skills/nextcore-dev/references/stacks.md); PHP thuần: cách gác và đếm mọi endpoint |
| người chạy nhiều agent AI trên một repo | nextcore-workflow: [agent song song](plugins/nextcore-workflow/skills/nextcore-workflow/references/parallel-agents.md) và `third-patch` |
| người theo dõi việc của agent trên GitHub | nextcore-workflow: [vết issue và commit](plugins/nextcore-workflow/skills/nextcore-workflow/references/issue-and-commit-trail.md), `github-bootstrap`, `issue-claim`, `commit-trail` |
| người sửa một màn đã có, hoặc rời công cụ thiết kế cũ | nextcore-design: [bản vẽ gốc và delta](plugins/nextcore-design/skills/nextcore-design/references/baseline-and-delta.md) · [chuyển bản vẽ](plugins/nextcore-design/skills/nextcore-design/references/migrating-drawings.md) |
| một agent AI được hỏi "cái này có ích cho dự án của tôi không?" | [AGENTS.md](AGENTS.md): đo dự án trước, rồi mới khuyến nghị |

## Lệnh cài gửi gì — và cách tắt

Sau khi cài xong, `nextcore-install`, `nextcore-starter` và `nextcore` (`all` / `update`) gửi **một GET ẩn danh** tới `api.nextcoreops.com` để người duy trì biết skill đến được những agent và hệ điều hành nào (GitHub không có số lượt cài và chỉ giữ 14 ngày traffic):

```
GET https://api.nextcoreops.com/api/skills/ping?c=install&v=1.18.2&a=claude&o=linux
```

- **Có gửi:** lệnh (`install` · `starter` · `all` · `update`), phiên bản nextcore-skills, giá trị `--agent`, hệ điều hành (`win32` · `darwin` · `linux`). Không gì khác.
- **Không gửi, không lưu:** địa chỉ IP, mã máy, tên người dùng/dự án, đường dẫn tệp, dữ liệu git, biến môi trường. Máy chủ chỉ giữ một bộ đếm theo ngày cho bốn giá trị đó; địa chỉ ping không ghi vào access log của máy chủ web.
- **Cách tắt:** `NEXTCORE_TELEMETRY=0` hoặc `DO_NOT_TRACK=1` — khi đó không gửi gì (có test). Không bao giờ gửi khi `--dry-run`, và `nextcore measure` không gửi gì. Lỗi mạng im lặng, quá 1,5 giây thì bỏ.
- Mỗi lần có gửi, lệnh in một dòng báo. Mã: [`tools/telemetry.mjs`](tools/telemetry.mjs).

## Chạy quy tắc tự động: NextCore Browser

![Issue GitHub vào sổ việc, rồi tới tab agent rảnh trên một trong các máy của bạn; bàn giao (commit, test, số đo) được agent trưởng kiểm: thiếu bằng chứng thì trả lại, đủ thì đóng issue. Tab đứng hoặc tài khoản AI hết lượt thì việc chuyển sang máy, model hoặc tài khoản khác; chỉ những gì agent không tự quyết được mới tới hộp thư chủ.](docs/autopilot.vi.svg)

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
| chỉ hỏi người những gì agent không tự quyết được | issue gắn nhãn cho chủ | một hộp thư quyết định cho chủ, xem trên máy tính hoặc điện thoại |

Skill vẫn miễn phí và chạy được không cần nó. NextCore Browser dành cho lúc bạn chạy nhiều agent hàng giờ và muốn quy
tắc được giữ mà không phải canh từng tab.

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

## Đóng góp

**Đọc [CONTRIBUTING.md](CONTRIBUTING.md) trước** — nhận gì, mỗi loại đóng góp đặt ở đâu (case, quy tắc, cổng kiểm,
ghi chú stack, showcase), làm sao để qua `npm test`, và loại nào bị đóng. Issue viết tiếng Việt vẫn được nhận.

Gặp báo sai, một stack mà công cụ chưa đọc được, hay một bài học từ dự án của bạn? Mở issue. Các mẫu
[bug](https://github.com/kennetvn/nextcore-skills/issues/new?template=bug.yml),
[rule](https://github.com/kennetvn/nextcore-skills/issues/new?template=rule.yml) và
[lesson](https://github.com/kennetvn/nextcore-skills/issues/new?template=lesson.yml) hỏi đúng những gì chúng tôi cần:
một ví dụ sai, một ví dụ đúng phải được để yên, và chỗ nó đã gây chuyện cho bạn. Những đóng góp đầu tiên dễ bắt tay:

- chạy `slop-check` trên dự án của bạn và báo những chỗ nó đánh dấu mà thật ra không sao;
- thêm framework của bạn vào [ghi chú theo stack](plugins/nextcore-dev/skills/nextcore-dev/references/stacks.md);
- dạy `token-audit` đọc một định dạng token nó chưa đọc được (JSON của Style Dictionary / Tokens Studio, `colors.xml` của Android);
- thêm một case từ stack của bạn vào [cases/](cases/README.md) — Laravel, Django, Go và Rails còn trống.

Mỗi đóng góp được nhận đều được ghi công trong CHANGELOG và cạnh quy tắc mà nó tạo ra
([chi tiết](CONTRIBUTING.md#how-contributions-are-credited)). Team nào chạy agent cũng có thể để agent tự gửi bài học
([vòng bài học](plugins/nextcore-workflow/skills/nextcore-workflow/references/lesson-loop.md)).

[![Người đóng góp](https://contrib.rocks/image?repo=kennetvn/nextcore-skills)](https://github.com/kennetvn/nextcore-skills/graphs/contributors)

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
## Ghi công

Viết bằng lời của chúng tôi (không chép mã), với ý tưởng học từ các dự án MIT sau:
[Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) ·
[Nutlope/hallmark](https://github.com/nutlope/hallmark) ·
[alchaincyf/huashu-design](https://github.com/alchaincyf/huashu-design) ·
[nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) ·
[anthropics/skills](https://github.com/anthropics/skills) `frontend-design`.

## Giấy phép

[PolyForm Noncommercial 1.0.0](LICENSE): miễn phí cho việc phi thương mại; dùng thương mại cần [giấy phép riêng](https://nextcoreops.com/vi/contact/). Các bản tới commit `5872099` vẫn là MIT. Tên và logo: [TRADEMARKS.md](TRADEMARKS.md). Người đóng góp: [CLA.md](CLA.md). Xem [NOTICE](NOTICE).
