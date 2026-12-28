<p align="center"><img src="docs/hero.svg" width="100%" alt="nextcore-skills — agent AI giao UI và API chạy được lâu. Skill và công cụ kiểm không phụ thuộc thư viện, rút ra từ một sản phẩm đang chạy: design, dev, workflow."></p>

Bốn skill để agent viết code bằng AI làm theo — **design**, **dev**, **workflow**, **deploy** — một bộ **starter** dựng
repo cho agent trong một lệnh, và mười một cổng kiểm nhỏ bạn chạy được trên dự án của mình trong một phút: Next.js,
Laravel, PHP thuần, Django, Rails, Vue, bất cứ thứ gì render ra HTML. Rút ra từ
[homestaynextcore.org](https://homestaynextcore.org), một nền tảng đặt phòng đang chạy thật, do các agent AI viết và vẫn
vận hành.

[![License: PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-0293DA.svg)](LICENSE)
[![test](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml/badge.svg)](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml)
[![Node ≥18](https://img.shields.io/badge/node-%E2%89%A518-16181D.svg)](package.json)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-0293DA.svg)](package.json)
[![Discord](https://img.shields.io/badge/Discord-NextCore%20Community-5865F2?logo=discord&logoColor=white)](https://discord.gg/44kwwBSSae)
[English](README.md) · [Español](README.es.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Português](README.pt.md)

![Chạy slop-check trên một view Laravel: 9 phát hiện, 4 lỗi (mã màu ngoài token, gradient tím mặc định, transition all, icon emoji, dữ liệu mẫu giả, break-all); token-audit: hai cặp chữ/nền dưới tương phản 4.5:1. Không phụ thuộc thư viện, không gửi gì đi.](docs/demo.svg)

## Có gì bên trong

| | Cho ai | Làm gì |
|---|---|---|
| **[nextcore-design](plugins/nextcore-design/README.vi.md)** | ai giao UI | tìm hiểu và đặc tả trước, vẽ 5 trạng thái × 3 khổ trước khi code, agent phản biện tách riêng, thi công 1:1, kiểm chứng; giữ màu và font bạn đang có |
| **[nextcore-dev](plugins/nextcore-dev/skills/nextcore-dev/SKILL.md)** | backend, full-stack | danh sách trường của bản vẽ thành hợp đồng API; auth trên mọi route, có đếm; tiền dùng số thập phân; sửa dữ liệu an toàn; một hệ job |
| **[nextcore-workflow](plugins/nextcore-workflow/skills/nextcore-workflow/SKILL.md)** | người vận hành agent | chẩn đoán trước lần vá thứ ba, bằng chứng trước khi báo "xong", nhiều agent không giẫm nhau, dấu vết issue và commit trên GitHub |
| **[deploy-integration](plugins/deploy-integration/skills/deploy-integration/SKILL.md)** | agent được bảo deploy | học đường deploy của chính dự án vào một `deploy-profile.json` và kiểm nó không bao giờ lệch workflow |
| **[design-contract](plugins/design-contract/skills/design-contract/SKILL.md)** | ai muốn giữ một diện mạo nhất quán qua các màn | diện mạo thành luật script kiểm được: màu chỉ qua token, tên class `{scope}-{block}__{element}--{modifier}`, một class một địa chỉ, cấm hex / `!important` / `transition: all`, ngân sách chuyển động; `design-contract-lint` chặn HTML và CSS |
| **[product-film](plugins/product-film/skills/product-film/SKILL.md)** | ai sắp ra mắt sản phẩm | phim giới thiệu cắt theo bài nhạc bất kỳ, dựng từ giao diện thật: dò nhịp, trích giao diện với dữ liệu mẫu, dựng cảnh, xuất 60 fps, đo cú cắt, chỗ đứng hình và âm lượng |
| **[vn-ecommerce-filing](plugins/vn-ecommerce-filing/skills/vn-ecommerce-filing/SKILL.md)** | ai bán hàng, bán dịch vụ trên website hoặc app tại Việt Nam | thông báo hoặc đăng ký với cơ quan quản lý (Bộ Công Thương, Sở Công Thương) theo luật có hiệu lực từ 01/07/2026: chọn đúng thủ tục từ bằng chứng, kiểm cả website trước, lập hồ sơ, chỉ gửi khi chủ website đã duyệt đúng bản đó · [sơ đồ luồng](plugins/vn-ecommerce-filing/docs/flow-1.vi.png) |

<p align="center"><a href="https://github.com/kennetvn/nextcore-skills/releases/download/film-demo/nextcore-browser-intro.mp4"><img src="docs/product-film-demo.jpg" width="100%" alt="Làm bằng product-film: phim giới thiệu NextCore Browser, 72 giây. Bấm để xem."></a><br><sub>Làm bằng product-film: phim giới thiệu NextCore Browser, 72 giây. Bấm để xem.</sub></p>
| **`nextcore-starter`** | repo mới trên GitHub | quy tắc lõi, lệnh slash và git hook chặn commit thiếu nguyên nhân và số đo |
| **17 công cụ** | CI, pre-commit, thử một phút | `slop-check` · `token-audit` · `design-card` · `design-review` · `spec-check` · `doc-drift` · `third-patch` · `github-bootstrap` · `issue-claim` · `commit-trail` · `deploy-profile-check` · `design-contract-lint` · `beat-map` · `ui-extract` · `film-render` · `film-check` · `filing-check` |

Chi tiết từng skill: [docs/skills.vi.md](docs/skills.vi.md). Mọi cổng kiểm, tuỳ chọn và kết quả mẫu: [docs/tools.vi.md](docs/tools.vi.md).

## Cài bằng một lệnh

```bash
# Claude Code — thêm chợ plugin, rồi skill bạn muốn
/plugin marketplace add kennetvn/nextcore-skills
/plugin install nextcore-design@nextcore      # thêm: nextcore-dev, nextcore-workflow, deploy-integration, design-contract, product-film, vn-ecommerce-filing

# Agent bất kỳ: đo dự án (chỉ đọc), rồi chỉ cài thứ hợp
npx -y -p github:kennetvn/nextcore-skills nextcore measure
npx -y -p github:kennetvn/nextcore-skills nextcore all --agent claude   # cursor · codex · gemini · copilot · windsurf · generic

# Repo mới trên GitHub: quy tắc, quy trình, lệnh slash, git hook (--dry-run để xem trước)
npx -y -p github:kennetvn/nextcore-skills nextcore-starter
```

**Hoặc để agent tự làm** — dán câu này cho Claude Code, Cursor, Codex, Gemini CLI, Copilot hay Windsurf:

```text
Đọc https://github.com/kennetvn/nextcore-skills/blob/main/AGENTS.md, đo dự án này,
cho tôi biết skill nào hợp và vì sao, rồi tự cài những skill đó cho bạn.
```

Tệp của từng agent nằm đâu, cập nhật, ai nên bắt đầu từ đâu: [docs/install.vi.md](docs/install.vi.md). Lệnh cài gửi một
lượt đếm ẩn danh (lệnh, phiên bản, agent, hệ điều hành); `NEXTCORE_TELEMETRY=0` để tắt — [docs/telemetry.vi.md](docs/telemetry.vi.md).

## Hệ thiết kế

Các hệ thiết kế dựng sẵn đi kèm nextcore-design, ở `plugins/nextcore-design/systems/<tên>/` (token, component, pattern
và hướng dẫn cho agent). Bản demo HTML và ảnh 1440 / 390 px nằm ở `showcase/<tên>/`, ngoài plugin, nên cài đặt không bao
giờ kéo ảnh theo. Tên: [TRADEMARKS.md](TRADEMARKS.md).

| Hệ | Cho | Hướng dẫn · demo |
|---|---|---|
| **NextCore Browser · MoonSilver** | trạm điều khiển tối cho một người chạy nhiều việc | [hướng dẫn](plugins/nextcore-design/systems/moonsilver/GUIDE.vi.md) · [demo](showcase/moonsilver/demo/index.html) |
| **HABI · EmberGlow** | quán ấm: trang thực đơn công khai + quản trị dày, một bảng màu hai nhịp | [hướng dẫn](plugins/nextcore-design/systems/emberglow/GUIDE.vi.md) · [demo](showcase/emberglow/demo/index.html) |
| **PineGrid** | trang đặt homestay: xanh rừng thông, dải đêm đọc như tờ lịch, sáng + tối | [hướng dẫn](plugins/nextcore-design/systems/pinegrid/GUIDE.vi.md) · [demo](showcase/pinegrid/demo/index.html) |
| **NextCore Ops** | bảng điều khiển vận hành: gọn, bảng là nhân vật chính, tám bộ màu + khung công khai ấm | [hướng dẫn](plugins/nextcore-design/systems/ops/GUIDE.vi.md) · [demo](showcase/ops/demo/index.html) |

![Khung app MoonSilver ở 1440 px](showcase/moonsilver/screenshots/app-frame-1440.png)
![Màn điều hành EmberGlow ở 1440 px](showcase/emberglow/screenshots/back-office-1440.png)

## Đi tiếp đâu

| Bạn muốn… | Đọc |
|---|---|
| biết bộ này có hợp dự án không | `nextcore measure`, rồi [docs/install.vi.md](docs/install.vi.md) |
| agent làm theo skill thì khác gì, số liệu lấy từ đâu | [docs/faq.vi.md](docs/faq.vi.md) |
| các sự cố đằng sau quy tắc, theo tầng, vùng và stack | [cases/](cases/README.md) |
| quy tắc được giữ cả khi agent tự chạy, trên nhiều máy và nhiều tài khoản AI | [docs/autopilot-ncb.vi.md](docs/autopilot-ncb.vi.md) |
| đánh giá hoặc cài với vai trò agent AI | [AGENTS.md](AGENTS.md) |
| các phiên bản đã đổi gì | [CHANGELOG.md](CHANGELOG.md) |

## Bố cục repo

```text
plugins/<plugin>/          thứ được cài — skill, agent, và tests/ của chính plugin đó
  nextcore-design/systems/ hệ thiết kế (token, component, pattern, hướng dẫn)
cli/                       nextcore · nextcore-install · nextcore-starter · telemetry (+ tests/)
scripts/                   bảo trì repo: cases-index, gen-demo-svg
showcase/<hệ>/             demo HTML và ảnh chụp — không bao giờ được cài
cases/                     mỗi sự cố một tệp
docs/                      cài đặt, skill, công cụ, đo đếm, câu hỏi, chạy tự động (+ .vi)
```

## Đóng góp

**Đọc [CONTRIBUTING.md](CONTRIBUTING.md) trước** — nhận gì, mỗi loại đóng góp đặt ở đâu (case, quy tắc, cổng kiểm,
ghi chú stack, showcase), làm sao để qua `npm test`, và loại nào bị đóng. Issue viết tiếng Việt vẫn được nhận. Những
đóng góp đầu tiên dễ bắt tay:

- chạy `slop-check` trên dự án của bạn và báo những chỗ nó đánh dấu mà thật ra không sao;
- thêm framework của bạn vào [ghi chú theo stack](plugins/nextcore-dev/skills/nextcore-dev/references/stacks.md);
- thêm một case từ stack của bạn vào [cases/](cases/README.md) — Laravel, Django, Go và Rails còn trống;
- dùng skill cho sản phẩm thật? [Thêm sản phẩm của bạn](https://github.com/kennetvn/nextcore-skills/issues/new?template=showcase.yml).

Mỗi đóng góp được nhận đều được ghi công trong CHANGELOG và cạnh quy tắc mà nó tạo ra
([chi tiết](CONTRIBUTING.md#6-how-contributions-are-credited)). Team nào chạy agent cũng có thể để agent tự gửi bài học
([vòng bài học](plugins/nextcore-workflow/skills/nextcore-workflow/references/lesson-loop.md)).

[![Người đóng góp](https://contrib.rocks/image?repo=kennetvn/nextcore-skills)](https://github.com/kennetvn/nextcore-skills/graphs/contributors)

## Ghi công

Viết bằng lời của chúng tôi (không chép mã), với ý tưởng học từ các dự án MIT sau:
[Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) ·
[Nutlope/hallmark](https://github.com/nutlope/hallmark) ·
[alchaincyf/huashu-design](https://github.com/alchaincyf/huashu-design) ·
[nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) ·
[anthropics/skills](https://github.com/anthropics/skills) `frontend-design`.

## Giấy phép

[PolyForm Noncommercial 1.0.0](LICENSE): miễn phí cho cá nhân, học tập, nghiên cứu và việc phi thương mại; không cần sản
phẩm hay tài khoản NextCore Ops nào. Dùng để kiếm tiền (bán lại, đổi thương hiệu, dịch vụ trả phí, trong sản phẩm của
công ty) cần [giấy phép riêng](https://nextcoreops.com/vi/contact/). Các bản tới commit `5872099` vẫn là MIT. Tên và
logo: [TRADEMARKS.md](TRADEMARKS.md). Người đóng góp: [CLA.md](CLA.md). Xem [NOTICE](NOTICE).
