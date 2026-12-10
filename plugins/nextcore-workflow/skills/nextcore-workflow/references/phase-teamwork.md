# One issue, several agents: phases, a shared workbench, asking for the wrench

"One terminal = one issue" keeps agents from colliding. It also leaves an issue with ten phases in the hands of one
agent while the others idle, and makes every new agent redo setup someone already did. Picture a car repair: one
mechanic works on the roof lining, another on the seats. Both need the door open. The second one does not open it
again. They check it is open and get to work. And when the one under the car needs a wrench, whoever stands next to
the toolbox passes it.

## What we measured

One morning on our own fleet: three machines, room for 30 agent tabs, one task book.

| Fact | Number |
|---|---|
| Tasks waiting in the book | 243 |
| Tasks that could be assigned right then | 29 |
| Agents actually working | 5 of 30 slots |
| Quota used in the current window, per account | 6–14 % (86–94 % left unused at reset) |
| Tasks parked in "needs review / measure only / needs a person" | 140 of 243 |
| Live claims | 12, five of them older than 4 hours, the oldest 13 hours |
| Claims renewed in the last minute | 12 of 12, all by the end-of-turn hook, none by a progress note |
| Whole-issue claims declaring no files | 2, held 10 and 13 hours |
| Waiting tasks that declared their file area | 12 of 245 |

What it means:

- **Phase claims worked when people used them.** One issue had five phase claims live at once on two machines,
  with no collisions. The tool was never the limit.
- **The lock lived on a timer, not on work.** A hook renewed every claim at the end of every turn, so a tab that
  finished, or one that sat waiting for a person, held its issue for half a day.
- **The dispatcher could not tell phases apart.** A second task on the same issue was held back unless *both* tasks
  declared non-overlapping files, and only 5 % declared any. So the second phase waited for the first one to finish,
  even when the two never touched the same file.
- **Most of the queue was not assignable at all.** More than half of it sat in review levels nobody was draining.

## 1. The unit of work is a phase, not an issue

Each phase on an issue gets a short card:

```markdown
### P3 · seats
- Needs: P1 (door open) · a test account with saved seat settings
- Provides: seat API + migration, a fixture other phases can load
- Files: src/seats/**, db/migrations/*seats*
- Done when: `npm test -- seats` green · screenshot of the seat panel at 390 px
```

- Phases with no blocking phase and no shared files **run in parallel**. Order only what really depends on
  something: "blocked by P1", not "after P1 because it is listed first".
- **Files** is what makes parallel work safe. A phase without a file area is treated as the whole issue.
- **Provides** is what makes reuse possible. If nobody writes down what a phase leaves behind, the next one rebuilds it.

## 2. Claim the phase, keep the claim alive with work

```bash
issue-claim claim 12 --phase P3 --as "agent-b·mac" --ttl 2h
issue-claim renew 12 --phase P3 --progress "seat API done, migration tested on a copy"
issue-claim release 12 --phase P3        # with a Handoff comment, also when stopping half-way
```

- A claim without `--phase` holds the whole issue and blocks every phase. Use it only for an issue with no phases.
- `renew` needs `--progress`. Nothing to report means release and let someone else take the phase. Do not wire
  renew to a timer or an end-of-turn hook: that is exactly how the 13-hour claim happened.
- Waiting for a person, a build, or another phase is not progress. Release, write in the Handoff what you were
  waiting for, and take the next free phase.
- `issue-claim status 12` lists every live claim, every open ask and every workbench note. Read it before you
  claim anything.

## 3. Open the door once: the workbench

Some setup is expensive: a worktree with dependencies installed, a built binary, a seeded database copy, a
reproduced bug, a root cause already found, a signed-in browser profile, a long log already read. Whoever does it
posts it:

```bash
issue-claim bench 12 --phase P1 --note "worktree .worktrees/wt-12 at a1b2c3d, deps installed; repro: npm run e2e -- seats (fails at step 4)"
```

The next agent **checks after the step instead of redoing the step**: the worktree exists, the sha matches, the repro
still fails the same way. That takes seconds. A fresh session loading the same area from scratch spent about 100k
tokens before its first useful line. A bench note that turns out stale gets a new note, not silence.

## 4. Ask for the wrench

Stuck on one small thing another agent has at hand: a different OS, a machine with the device, a log they already
have open, a fact they measured an hour ago:

```bash
issue-claim ask 12 --phase P3 --need "run the seat e2e on macOS and paste the summary line"
# … keep working on what does not depend on it …
issue-claim answer 12 <ask-id> --note "41 passed, 0 failed, log in the comment above"
```

- One concrete need per ask, small enough to finish in about 15 minutes. Bigger means it is a phase: add it to the
  issue and let it be claimed.
- Asking does not move your claim. Answering does not give the helper any claim.
- When an agent finishes a turn, it looks at the open asks on issues it already has context for, before picking new
  work. The helper with the context already loaded is the cheapest one.
- A question about live state ("are you still in P2?", "did you change the schema?") goes to the other agent by
  message. Do not guess.

## 5. Give the next phase to the agent that already has the context

When choosing who takes a free phase, prefer the agent or tab that just finished a phase touching the same files.
A dispatcher can do this by matching the phase's file area against what each live tab worked on. Starting a fresh tab
is the expensive default, not the neutral one.

## 6. When there is work and nothing gets assigned

The rule is simple: **a free slot, quota left and a task that fits ⇒ assigned within two minutes.** Anything else is a
bug in the dispatcher, and it is measurable.

Count before you change anything, and count from the raw event log, not from a summary counter. Our dashboard counter
said 2 assignments in 24 hours; the event log had 484 assignments for 137 different tasks. Start from the log:

| Measure | Where it came from | Ours |
|---|---|---|
| Time from "this tab is free" to "task sent" | one log line per request, with the delay | median ~114 s, worst 258 s |
| Ticks skipped because the previous one was still running | one line per skip | 217 in a day; a tick took 47 s median, 133 s worst |
| The same task assigned again and again | count assignments per task title | one test batch 35 times, 158 loop errors |
| "Find work" scans on a machine that fits nothing in the queue | count per machine | 125 a day on one machine |
| First reason each waiting task was not assigned | replay the book | half the queue sat in review levels |

What we found, and the rule each one gave:

- **Housekeeping never sits on the assignment path.** Every tick first reconciled the book against git and the issue
  tracker, one issue at a time, before choosing who gets what. That step hit its 45-second limit 772 times a day,
  and free tabs waited behind it. Answer a free tab from the book you already have; run reconciliation in the
  background, cached, in parallel, and apply its result on the next tick. Re-check only the one cheap fact that
  matters right before sending ("does this phase already have a commit?").
- **Pin an OS only when the task must run there.** 16 of 25 ready tasks were pinned to Windows because they touched
  the desktop app, although most only edited code and ran unit tests. The Mac had nothing to take and kept scanning
  for work instead. Pin for build, package, end-to-end run or a measurement on that machine; editing code is any
  machine with the repo.
- **Classify a task by its brief, not by words in its title.** Our preparation step moved any task whose title said
  "e2e" or "test batch" into the release test batch. Two code-fix tasks were parked there seconds after being marked
  ready. A brief that says what to change and asks for a commit is a code task, whatever the title says.
- **Stop repeats.** A task assigned three times in a day with the same outcome is not a task, it is a loop: stop it and
  send it to review with the measured reason. A machine that fits nothing gets a written reason, not another scan.
- **Watch the invariant itself.** Every tick, multiply free slots (machine online, quota above the floor) by tasks
  that fit that machine. Above zero for more than two minutes ⇒ alert with the reason of the first task in the queue.
- A rule that holds back "the second task of an issue" should look at declared files and blocking phases, not at the
  issue number.

## 7. An answer needs evidence, and someone grades the conversation

A bench that only stores messages proves nothing. On our own fleet, 50 comments over three team issues held zero
agent-to-agent messages: every exchange went through the coordinator, and the "teamwork" was a star, not a team.
Once ask/answer exists, check that it is used and that it is right.

- **An answer carries evidence**: a commit sha, `file:line`, or a measurement with its unit. "Done", "ok", "green"
  is not evidence. An answer without it is flagged, not trusted.
- **Every ask gets graded** by the coordinator (a pure function over the thread, so it can be tested): answered or
  not, how long it took, whether the answer has evidence, whether it led to a phase being reassigned, whether it
  took a file area another phase holds, whether another phase rejected it.
- **Red flags become one event each** for the coordinator, raised once (store the flag key), so an open ask older than
  15 minutes is noticed without being repeated every minute. Late (over 30 minutes) is a yellow note, not an event.
- **Show the thread where the group is shown**: a timeline of ask then answer, filter by phase and by red flag, a jump
  to the tab that wrote it, and the live claims of the group. Mirror a short summary to the issue as ONE comment that
  is edited in place.
- **A group card says why it is a group.** Phases of one issue: "same issue". Phases of several issues joined by a
  shared file area: say "grouped by files: #A + #B". Never print "same issue" over a card that holds another issue.
- **Hide dead claims when displaying** (no heartbeat for an hour and no running work on the issue); releasing them stays
  the claim tool's job.

Measure whether it pays off per phase: time from assignment to done, times it was reassigned, quota spent, asks the
group solved itself, reply delay, against doing a task of the same size alone.

### What 48 hours showed

We ran that measurement on our own fleet: 301 tasks assigned in 48 hours, split three ways. "Parallel phases" means
two or more phases of one issue were open at the same time. "Sequential phases" means several phases, one after
another. "Alone" means one task on its issue.

| | Parallel phases | Sequential phases | Alone |
|---|---|---|---|
| Tasks | 136 | 91 | 74 |
| Finished inside the window | 68 % | 87 % | 72 % |
| Assignment → done, median / p90 (minutes) | 17 / 112 | 18 / 96 | 11 / 84 |
| Stuck reports per task | 0.50 | 0.36 | 0.41 |
| … of which "waiting for a build, deploy or CI" | 0.26 | 0.11 | 0.15 |
| File collisions | 0 | 3 | 2 |

- **Phases by file area are safe.** Parallel phases had no file collisions at all.
- **Parallel was not faster.** On issues with parallel phases, summed task time divided by wall time was 0.68, so most
  phases did not actually overlap. They waited on each other, or on a build, instead.
- **Asks were rare and still went through the coordinator.** There were 2 asks in 48 hours, answered in 19 and
  21 minutes, both by the coordinator and not by another worker. Both asked for the same thing: a mock-up that the
  brief said was on the main branch, but that sat committed and unpushed on another machine.

The rules this added:

- **A phase provides only what is pushed.** Before a dependent phase is assigned, check that every path its brief
  calls "already there" exists on the remote branch (`git cat-file -e origin/<branch>:<path>`). If it is missing, the
  phase that made it pushes first. Do not send out an agent to ask for it.
- **Do not open a measuring phase before its build exists.** A phase that measures on a build waits in the queue until
  that build contains the sha. It should not wait inside an open tab.
- **Open parallel tabs only when both phases can start now.** Otherwise give the next phase to the agent that just
  finished the neighbouring one (§5). Sequential phases with context finished most often.
- **An answer from the coordinator is not the group solving it.** Grade it as "via coordinator".

Related: claims and the shared tree in `parallel-agents.md` · cutting an issue into phases in `task-sizing.md` ·
the issue cycle in `github-workbench.md`.
