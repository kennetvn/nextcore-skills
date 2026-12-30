# Autopilot: NextCore Browser and NextCore Ops

[← README](../README.md) · [Tiếng Việt](autopilot-ncb.vi.md)

## Run the rules on autopilot: NextCore Browser

![A GitHub issue goes to the task book, then to an idle agent tab on one of your machines; the handoff (commit, test, number) is checked by a lead agent: missing proof is sent back, a passed check closes the issue. A stalled tab or an AI account at its limit moves the task to another machine, model or account; only decisions an agent cannot make reach the owner inbox.](autopilot.svg)

Skills are text an agent reads; hooks catch a bad commit. Neither one notices an agent that stopped half-way, says
"done" without proof, or sits idle because an AI account hit its limit. On the product these rules came from, that
part is run by [NextCore Browser](https://nextcoreops.com/en/nextcore-browser/) and its [Command](https://nextcoreops.com/en/nextcore-command/) task queue, from the same team ([NextCore Ops](#who-maintains-this-nextcore-ops))
(Windows, macOS, Linux; paid per machine). What it adds on top of the skills:

| Rule in the skills | With skills + hooks only | In NextCore Browser |
|---|---|---|
| work from issues, one owner per task | the agent claims by hand (`issue-claim`) | a task book hands each issue to an idle agent tab on one of your machines; one task, one tab |
| evidence before "done" | you read the handoff and check it | a lead agent checks the handoff (commit on origin, tests, measurement) and sends it back when the proof is missing |
| keep working, don't stop at the first error | you notice the stall | stalled or blocked tabs show up on one board; work moves to another machine, model or AI account |
| several agents on one repo | worktrees + scoped commits | the same, plus file locks per task across machines |
| draw the screen before the code | HTML prototypes in a folder | prototypes stored with versions, notes and share links; measured in real browser profiles at phone, tablet and desktop widths |
| choose work by a goal and a number, not by what the agent noticed | you write the goal in the issue; the agent proposes in a comment | a direction page per project and a box of proposals you approve or dismiss (from 0.3.224, [below](#project-direction-and-proposals)) |
| ask a person only for what an agent cannot decide | an issue labelled for the owner | one inbox for owner decisions, read on desktop or phone |

The skills stay free and work without it. NextCore Browser is for when you run several agents for hours and want the
rules held without watching each tab.

### Project direction and proposals

From version 0.3.224, in NextCore Command › Direction:

1. **Draft.** The app reads the README, the agent rule files, the commit history and the open issues, without calling a
   model. You fill in the metric, the target and the date; the draft leaves metric and target empty rather than guess.
2. **Approve.** Agents get the approved version with every task they are given. An edit becomes the next version and
   changes nothing until you approve it.
3. **Decide on proposals.** The app looks for work one goal at a time, read-only, and lists each find with the number
   now, the number expected and where it was seen. Approve puts it in the task book; Dismiss hides it until that number
   moves by more than 5%. No issue is opened on your repo.
4. **Set the daily limit.** Tokens spent looking for work stop at the limit you pick (200,000 by default, or Off) until
   midnight. Tasks you assign keep running.

For an agent working inside NextCore Browser: `projectDirection` (through `ncb_app_call`) reads the direction and saves
a draft, `projectProposals` reads the box. Approving, dismissing and setting the limit are closed to agents: prepare the
draft, then tell the user it is waiting. The rule behind it works without the app:
[work you find yourself](../plugins/nextcore-workflow/skills/nextcore-workflow/references/autonomy-and-issues.md#work-you-find-yourself).

## Who maintains this: NextCore Ops

[NextCore Ops](https://nextcoreops.com/en/) is the small engineering team in Da Lat, Vietnam, that wrote these skills
while building and running the products above. Everything here is measured on systems the team uses every day.

| | What it is |
|---|---|
| [NextCore Browser](https://nextcoreops.com/en/nextcore-browser/) | the desktop app: many browser profiles for people and agents, one main machine running agents across many machines |
| [NextCore Command](https://nextcoreops.com/en/nextcore-command/) | inside NextCore Browser: a task queue tied to issues that scores work, hands it to an idle agent tab on the right machine and checks the commit before closing |
| [NextCore Design](https://nextcoreops.com/en/nextcore-design/) | inside NextCore Browser: agents draw every screen in 5 states × 4 widths over MCP before the code is written |
| [Services](https://nextcoreops.com/en/services/) | custom web, desktop and mobile software and AI-agent automation, built with the same rules — [tell us about your project](https://nextcoreops.com/en/contact/) |

The skills, checks and cases in this repo are free for personal, study, research and noncommercial use; none of them needs a NextCore Ops product or account. Using them to make money (selling, rebranding, paid services, inside a company's product) needs a [commercial license](https://nextcoreops.com/en/contact/).
