# Cài đặt

[← README](../README.vi.md) · [English](install.md)

## Bắt đầu nhanh

```bash
# Claude Code — thêm skill
/plugin marketplace add kennetvn/nextcore-skills
/plugin install nextcore-design@nextcore      # thêm: nextcore-dev, nextcore-workflow, deploy-integration, design-contract, product-film, vn-ecommerce-filing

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

Cài tay cho agent khác: [cài skill](#cài-skill). Kết quả mẫu và sáu công cụ còn lại: [thử trong một phút](tools.vi.md#thử-trong-một-phút).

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
cập nhật. Agent làm gì sau khi cài: [AGENTS.md §4](../AGENTS.md#4-use--after-install).

| Bạn là… | Bắt đầu với |
|---|---|
| developer có UI cứ phải vá đi vá lại | `slop-check` + `token-audit` với `--warn-only`, rồi nextcore-design cho màn hình mới kế tiếp |
| developer backend được giao mockup | nextcore-dev: [checklist bàn giao](../plugins/nextcore-dev/skills/nextcore-dev/references/handoff.md) và [hợp đồng API](../plugins/nextcore-dev/skills/nextcore-dev/references/api-contract.md) |
| team PHP / WordPress / Django / Rails | nextcore-dev [ghi chú theo stack](../plugins/nextcore-dev/skills/nextcore-dev/references/stacks.md); PHP thuần: cách gác và đếm mọi endpoint |
| người chạy nhiều agent AI trên một repo | nextcore-workflow: [agent song song](../plugins/nextcore-workflow/skills/nextcore-workflow/references/parallel-agents.md) và `third-patch` |
| người theo dõi việc của agent trên GitHub | nextcore-workflow: [vết issue và commit](../plugins/nextcore-workflow/skills/nextcore-workflow/references/issue-and-commit-trail.md), `github-bootstrap`, `issue-claim`, `commit-trail` |
| người sửa một màn đã có, hoặc rời công cụ thiết kế cũ | nextcore-design: [bản vẽ gốc và delta](../plugins/nextcore-design/skills/nextcore-design/references/baseline-and-delta.md) · [chuyển bản vẽ](../plugins/nextcore-design/skills/nextcore-design/references/migrating-drawings.md) |
| một agent AI được hỏi "cái này có ích cho dự án của tôi không?" | [AGENTS.md](../AGENTS.md): đo dự án trước, rồi mới khuyến nghị |
