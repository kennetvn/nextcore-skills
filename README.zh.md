<p align="center"><img src="docs/hero.svg" width="100%" alt="nextcore-skills — 让 AI 智能体交付经得起长期运行的 UI 与 API。从线上产品中总结出的 skill 和零依赖检查：design、dev、workflow。"></p>

> 本文是 [README.md](README.md) 的简体中文翻译。命令、文件名和数字与英文原文完全一致，只翻译了说明文字。欢迎母语者审校。

AI 编程智能体可以遵循的四个 skill —— **design**、**dev**、**workflow**、**deploy** —— 一个一条命令就能让仓库为智能体做好准备的 **starter**，
以及十一个小型检查，一分钟即可在你自己的项目上运行：Next.js、Laravel、纯 PHP、Django、Rails、Vue，任何输出 HTML 的东西都行。
经验来自 [homestaynextcore.org](https://homestaynextcore.org)——一个由 AI 智能体构建并持续运营的线上订房平台。

[![License: PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-0293DA.svg)](LICENSE)
[![test](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml/badge.svg)](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml)
[![Node ≥18](https://img.shields.io/badge/node-%E2%89%A518-16181D.svg)](package.json)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-0293DA.svg)](package.json)
[![Discord](https://img.shields.io/badge/Discord-NextCore%20Community-5865F2?logo=discord&logoColor=white)](https://discord.gg/44kwwBSSae)
[English](README.md) · [Tiếng Việt](README.vi.md) · [Español](README.es.md) · [日本語](README.ja.md) · [Português](README.pt.md)

![在 Laravel 视图上运行 slop-check：9 项发现，4 个错误（令牌之外的十六进制色、默认紫色渐变、transition all、emoji 图标、占位数据、break-all）；token-audit：两组文字/背景的对比度低于 4.5:1。零依赖，不向任何地方发送数据。](docs/demo.svg)

## 包含什么

| | 适用对象 | 作用 |
|---|---|---|
| **[nextcore-design](plugins/nextcore-design/README.md)** | 交付 UI 的人 | 先调研和写规格，写代码前画好 5 种状态 × 3 种宽度，独立的评审智能体，1:1 实现，验证；保留你现有的颜色和字体 |
| **[nextcore-dev](plugins/nextcore-dev/skills/nextcore-dev/SKILL.md)** | 后端、全栈 | 设计中的字段成为 API 契约；每条路由都有鉴权并被计数；金额用十进制；安全的数据修复；统一的任务系统 |
| **[nextcore-workflow](plugins/nextcore-workflow/skills/nextcore-workflow/SKILL.md)** | 运行智能体的人 | 第三次修复前先诊断，说“完成”前先拿证据，并行智能体互不冲突，在 GitHub 上留下 issue 与 commit 轨迹 |
| **[deploy-integration](plugins/deploy-integration/skills/deploy-integration/SKILL.md)** | 任何被要求部署的智能体 | 把项目自己的部署路径学成一个 `deploy-profile.json`，并检查它从不偏离工作流 |
| **`nextcore-starter`** | GitHub 上的新仓库 | 核心规则、斜杠命令和 git hook，没有原因和度量的 commit 会被拦下 |
| **11 个检查** | CI、pre-commit、一分钟试用 | `slop-check` · `token-audit` · `design-card` · `design-review` · `spec-check` · `doc-drift` · `third-patch` · `github-bootstrap` · `issue-claim` · `commit-trail` · `deploy-profile-check` |

<p align="center"><a href="https://github.com/kennetvn/nextcore-skills/releases/download/film-demo/nextcore-browser-intro.mp4"><img src="docs/product-film-demo.jpg" width="100%" alt="用 product-film 制作：NextCore Browser 介绍片，72 秒。点击观看。"></a><br><sub>用 product-film 制作：NextCore Browser 介绍片，72 秒。点击观看。</sub></p>

每个 skill 的详情：[docs/skills.md](docs/skills.md)。每个检查、选项和示例输出：[docs/tools.md](docs/tools.md)。

## 一条命令安装

```bash
# Claude Code — 添加 marketplace，再装你想要的 skill
/plugin marketplace add kennetvn/nextcore-skills
/plugin install nextcore-design@nextcore      # 还有：nextcore-dev, nextcore-workflow, deploy-integration

# 任意智能体：先度量项目（只读），再只安装合适的部分
npx -y -p github:kennetvn/nextcore-skills nextcore measure
npx -y -p github:kennetvn/nextcore-skills nextcore all --agent claude   # cursor · codex · gemini · copilot · windsurf · generic

# GitHub 上的新仓库：规则、工作流、斜杠命令、git hook（想的话先加 --dry-run）
npx -y -p github:kennetvn/nextcore-skills nextcore-starter
```

**或者让你的智能体来做** —— 把下面这段粘贴给 Claude Code、Cursor、Codex、Gemini CLI、Copilot 或 Windsurf：

```text
Read https://github.com/kennetvn/nextcore-skills/blob/main/AGENTS.md, measure this project,
tell me which skills fit and why, then install those for yourself.
```

各智能体的文件放在哪里、如何更新、谁该从哪里开始：[docs/install.md](docs/install.md)。安装命令会发送一次匿名计数
（命令、版本、智能体、操作系统）；`NEXTCORE_TELEMETRY=0` 可关闭 — [docs/telemetry.md](docs/telemetry.md)。

## 设计系统

现成的设计系统随 nextcore-design 一起发布，位于 `plugins/nextcore-design/systems/<name>/`（令牌、组件、模式，以及智能体遵循的指南）。
它们的 HTML 演示和 1440 / 390 px 截图放在插件之外的 `showcase/<name>/`，因此安装时不会拉取图片。首个系统：**NextCore Browser · MoonSilver**
（[分步指南](plugins/nextcore-design/systems/moonsilver/GUIDE.md) · [演示](showcase/moonsilver/demo/index.html) · 名称：[TRADEMARKS.md](TRADEMARKS.md)）。

![MoonSilver 应用框架，1440 px](showcase/moonsilver/screenshots/app-frame-1440.png)

## 接下来去哪里

| 你想要… | 阅读 |
|---|---|
| 知道这套东西是否适合你的项目 | `nextcore measure`，然后 [docs/install.md](docs/install.md) |
| 智能体遵循 skill 后有什么变化，数字从哪里来 | [docs/faq.md](docs/faq.md) |
| 规则背后的事故，按层、领域和技术栈分类 | [cases/](cases/README.md) |
| 智能体自主运行时（跨机器、跨 AI 账号）遵守的规则 | [docs/autopilot-ncb.md](docs/autopilot-ncb.md) |
| 以 AI 智能体身份评估或安装 | [AGENTS.md](AGENTS.md) |
| 各版本之间的变化 | [CHANGELOG.md](CHANGELOG.md) |

## 仓库结构

```text
plugins/<plugin>/          被安装的内容 — skill、智能体，以及插件自己的 tests/
  nextcore-design/systems/ 设计系统（令牌、组件、模式、指南）
cli/                       nextcore · nextcore-install · nextcore-starter · telemetry (+ tests/)
scripts/                   仓库维护：cases-index、gen-demo-svg
showcase/<system>/         HTML 演示和截图 — 从不安装
cases/                     每个文件一起事故
docs/                      安装、skill、工具、遥测、FAQ、autopilot
```

## 参与贡献

**先读 [CONTRIBUTING.md](CONTRIBUTING.md)** —— 我们接受什么、每种贡献（案例、规则、检查、技术栈笔记、showcase）放哪里、
如何通过 `npm test`，以及哪些会被关闭。适合入门的贡献：

- 在你的项目上运行 `slop-check`，报告它标出但其实没问题的地方；
- 把你的框架加入[技术栈笔记](plugins/nextcore-dev/skills/nextcore-dev/references/stacks.md)；
- 把你自己技术栈的案例加入 [cases/](cases/README.md) —— Laravel、Django、Go 和 Rails 还是空的；
- 正在真实项目里用这些 skill？[添加你的产品](https://github.com/kennetvn/nextcore-skills/issues/new?template=showcase.yml)。

每一项被接受的贡献都会记入 CHANGELOG，并标注在它所产生的规则旁边
（[详情](CONTRIBUTING.md#6-how-contributions-are-credited)）。运行智能体的团队可以让智能体自动提交经验
（[lesson loop](plugins/nextcore-workflow/skills/nextcore-workflow/references/lesson-loop.md)）。

[![Contributors](https://contrib.rocks/image?repo=kennetvn/nextcore-skills)](https://github.com/kennetvn/nextcore-skills/graphs/contributors)

## 致谢

用我们自己的话写成（没有复制代码），思路学自以下 MIT 项目：
[Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) ·
[Nutlope/hallmark](https://github.com/nutlope/hallmark) ·
[alchaincyf/huashu-design](https://github.com/alchaincyf/huashu-design) ·
[nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) ·
[anthropics/skills](https://github.com/anthropics/skills) `frontend-design`。

## 许可证

[PolyForm Noncommercial 1.0.0](LICENSE)：个人、学习、研究和非商业用途免费；这些内容都不需要 NextCore Ops 的产品或账号。
用它来赚钱（销售、换品牌、付费服务、放进公司产品内）需要[商业许可](https://nextcoreops.com/en/contact/)。截至 commit `5872099` 的版本仍为 MIT。
名称与标志：[TRADEMARKS.md](TRADEMARKS.md)。贡献者：[CLA.md](CLA.md)。见 [NOTICE](NOTICE)。
