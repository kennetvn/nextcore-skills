<p align="center"><img src="docs/hero.svg" width="100%" alt="nextcore-skills — UI と API を長く動き続ける形で届ける AI エージェント。稼働中のプロダクトから得た skill と依存ゼロのチェック：design、dev、workflow。"></p>

> [README.md](README.md) の日本語訳です。コマンド、ファイル名、数値は英語版と完全に同一で、説明文のみを翻訳しています。ネイティブの方によるレビューを歓迎します。

AI コーディングエージェントが従う 4 つの skill — **design**、**dev**、**workflow**、**deploy** — リポジトリをエージェント向けに 1 コマンドで整える **starter**、
そして自分のプロジェクトで 1 分で実行できる 11 個の小さなチェック。Next.js、Laravel、素の PHP、Django、Rails、Vue、HTML を出力するものなら何でも対象です。
知見は [homestaynextcore.org](https://homestaynextcore.org) から得ました。AI エージェントが作り、今も運用している稼働中の予約プラットフォームです。

[![License: PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-0293DA.svg)](LICENSE)
[![test](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml/badge.svg)](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml)
[![Node ≥18](https://img.shields.io/badge/node-%E2%89%A518-16181D.svg)](package.json)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-0293DA.svg)](package.json)
[![Discord](https://img.shields.io/badge/Discord-NextCore%20Community-5865F2?logo=discord&logoColor=white)](https://discord.gg/44kwwBSSae)
[English](README.md) · [Tiếng Việt](README.vi.md) · [Español](README.es.md) · [中文](README.zh.md) · [Português](README.pt.md)

![Laravel のビューに slop-check を実行：指摘 9 件、エラー 4 件（トークン外の 16 進カラー、デフォルトの紫グラデーション、transition all、絵文字アイコン、ダミーデータ、break-all）。token-audit：テキストと背景の 2 組がコントラスト 4.5:1 未満。依存ゼロ、どこにも送信しません。](docs/demo.svg)

## 含まれるもの

| | 対象 | できること |
|---|---|---|
| **[nextcore-design](plugins/nextcore-design/README.md)** | UI を出す人 | まず調査と仕様化、コード前に 5 つの状態 × 3 つの幅を描く、独立した批評エージェント、1:1 の実装、検証。手元の色とフォントは維持 |
| **[nextcore-dev](plugins/nextcore-dev/skills/nextcore-dev/SKILL.md)** | バックエンド、フルスタック | デザインのフィールドが API 契約になる。全ルートに認証、数えて確認。金額は decimal。安全なデータ修正。ジョブ基盤は 1 つ |
| **[nextcore-workflow](plugins/nextcore-workflow/skills/nextcore-workflow/SKILL.md)** | エージェントを動かす人 | 3 回目の修正の前に診断、「完了」の前に証拠、衝突しない並列エージェント、GitHub 上の issue と commit の履歴 |
| **[deploy-integration](plugins/deploy-integration/skills/deploy-integration/SKILL.md)** | デプロイを任されるエージェント | プロジェクト固有のデプロイ経路を 1 つの `deploy-profile.json` に学習し、ワークフローとずれないか検査 |
| **`nextcore-starter`** | GitHub の新規リポジトリ | 基本ルール、スラッシュコマンド、原因と計測のない commit を止める git hook |
| **11 個のチェック** | CI、pre-commit、1 分のお試し | `slop-check` · `token-audit` · `design-card` · `design-review` · `spec-check` · `doc-drift` · `third-patch` · `github-bootstrap` · `issue-claim` · `commit-trail` · `deploy-profile-check` |

<p align="center"><a href="https://github.com/kennetvn/nextcore-skills/releases/download/film-demo/nextcore-browser-intro.mp4"><img src="docs/product-film-demo.jpg" width="100%" alt="product-film で制作：NextCore Browser 紹介映像（72 秒）。クリックで再生。"></a><br><sub>product-film で制作：NextCore Browser 紹介映像（72 秒）。クリックで再生。</sub></p>

各 skill の詳細：[docs/skills.md](docs/skills.md)。全チェックのオプションと出力例：[docs/tools.md](docs/tools.md)。

## 1 コマンドでインストール

```bash
# Claude Code — marketplace を追加し、必要な skill を入れる
/plugin marketplace add kennetvn/nextcore-skills
/plugin install nextcore-design@nextcore      # ほかに：nextcore-dev, nextcore-workflow, deploy-integration

# 任意のエージェント：プロジェクトを計測（読み取りのみ）し、合うものだけ入れる
npx -y -p github:kennetvn/nextcore-skills nextcore measure
npx -y -p github:kennetvn/nextcore-skills nextcore all --agent claude   # cursor · codex · gemini · copilot · windsurf · generic

# GitHub の新規リポジトリ：ルール、ワークフロー、スラッシュコマンド、git hook（先に --dry-run も可）
npx -y -p github:kennetvn/nextcore-skills nextcore-starter
```

**エージェントに任せることもできます** — Claude Code、Cursor、Codex、Gemini CLI、Copilot、Windsurf に次を貼り付けてください：

```text
Read https://github.com/kennetvn/nextcore-skills/blob/main/AGENTS.md, measure this project,
tell me which skills fit and why, then install those for yourself.
```

各エージェントのファイルの置き場所、更新方法、どこから始めるか：[docs/install.md](docs/install.md)。インストールコマンドは匿名のカウントを 1 件送信します
（コマンド、バージョン、エージェント、OS）。`NEXTCORE_TELEMETRY=0` で無効化 — [docs/telemetry.md](docs/telemetry.md)。

## デザインシステム

すぐ使えるデザインシステムは nextcore-design の中の `plugins/nextcore-design/systems/<name>/` に入っています（トークン、コンポーネント、パターン、
エージェントが従うガイド）。HTML デモと 1440 / 390 px のスクリーンショットはプラグインの外の `showcase/<name>/` にあり、インストールで画像は取得されません。
最初のシステム：**NextCore Browser · MoonSilver**
（[ステップガイド](plugins/nextcore-design/systems/moonsilver/GUIDE.md) · [デモ](showcase/moonsilver/demo/index.html) · 名称：[TRADEMARKS.md](TRADEMARKS.md)）。

![MoonSilver のアプリフレーム 1440 px](showcase/moonsilver/screenshots/app-frame-1440.png)

## 次に読むもの

| したいこと | 読むもの |
|---|---|
| これが自分のプロジェクトに合うか知る | `nextcore measure`、続いて [docs/install.md](docs/install.md) |
| エージェントが skill に従うと何が変わるか、数値の出どころ | [docs/faq.md](docs/faq.md) |
| ルールの背景にある事故を層・領域・スタック別に見る | [cases/](cases/README.md) |
| エージェントが自走するとき（複数マシン・複数 AI アカウント）に守るルール | [docs/autopilot-ncb.md](docs/autopilot-ncb.md) |
| AI エージェントとして評価・インストールする | [AGENTS.md](AGENTS.md) |
| バージョン間の変更点 | [CHANGELOG.md](CHANGELOG.md) |

## リポジトリ構成

```text
plugins/<plugin>/          インストールされるもの — skill、エージェント、プラグイン自身の tests/
  nextcore-design/systems/ デザインシステム（トークン、コンポーネント、パターン、ガイド）
cli/                       nextcore · nextcore-install · nextcore-starter · telemetry (+ tests/)
scripts/                   リポジトリ保守：cases-index、gen-demo-svg
showcase/<system>/         HTML デモとスクリーンショット — インストールされない
cases/                     1 ファイルに 1 件の事故
docs/                      インストール、skill、ツール、テレメトリ、FAQ、autopilot
```

## コントリビュート

**まず [CONTRIBUTING.md](CONTRIBUTING.md) を読んでください** — 何を受け付けるか、種類ごと（ケース、ルール、チェック、スタックノート、showcase）の置き場所、
`npm test` を通す方法、閉じられるもの。始めやすい貢献：

- 自分のプロジェクトで `slop-check` を実行し、指摘されたが実は問題ない箇所を報告する；
- 自分のフレームワークを[スタックノート](plugins/nextcore-dev/skills/nextcore-dev/references/stacks.md)に追加する；
- 自分のスタックのケースを [cases/](cases/README.md) に追加する — Laravel、Django、Go、Rails はまだ空です；
- 実際のものに skill を使っていますか？[プロダクトを追加](https://github.com/kennetvn/nextcore-skills/issues/new?template=showcase.yml)してください。

採用された貢献はすべて CHANGELOG と、生まれたルールの隣にクレジットされます
（[詳細](CONTRIBUTING.md#6-how-contributions-are-credited)）。エージェントを運用するチームは、エージェントに学びを自動で提出させることもできます
（[lesson loop](plugins/nextcore-workflow/skills/nextcore-workflow/references/lesson-loop.md)）。

[![Contributors](https://contrib.rocks/image?repo=kennetvn/nextcore-skills)](https://github.com/kennetvn/nextcore-skills/graphs/contributors)

## クレジット

コードはコピーせず、自分たちの言葉で書き、次の MIT プロジェクトから着想を得ました：
[Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) ·
[Nutlope/hallmark](https://github.com/nutlope/hallmark) ·
[alchaincyf/huashu-design](https://github.com/alchaincyf/huashu-design) ·
[nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) ·
[anthropics/skills](https://github.com/anthropics/skills) `frontend-design`。

## ライセンス

[PolyForm Noncommercial 1.0.0](LICENSE)：個人、学習、研究、非営利の利用は無料です。NextCore Ops の製品やアカウントは一切不要です。
収益目的（販売、ブランド変更、有償サービス、企業の製品への組み込み）での利用には[商用ライセンス](https://nextcoreops.com/en/contact/)が必要です。
commit `5872099` までのリリースは MIT のままです。名称とロゴ：[TRADEMARKS.md](TRADEMARKS.md)。コントリビューター：[CLA.md](CLA.md)。[NOTICE](NOTICE) も参照。
