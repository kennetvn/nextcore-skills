# Machine hygiene — the dev box that agents run on

Long agent sessions leave debris on the machine they run on, and the agent usually works around it badly
("please check your browser", "try restarting"). Three self-contained fixes, each with the symptom, the root cause
and a drop-in script. Scripts only touch what they prove is orphaned or broken.

| Problem | Fix |
|---|---|
| Node processes (MCP servers, dev tasks that never exit) pile up on Windows and lag the whole machine | [`machine-hygiene/orphan-node-reaper`](../machine-hygiene/orphan-node-reaper/README.md) |
| Browser MCP reports "lost connection" / "browser already running" and the agent asks the human to check | [`machine-hygiene/chrome-mcp-resilience`](../machine-hygiene/chrome-mcp-resilience/README.md) |
| An AI CLI's memory creeps up over a long session until the machine needs a reboot | [`machine-hygiene/long-running-ai-cli-hygiene`](../machine-hygiene/long-running-ai-cli-hygiene/README.md) |

Rule behind all three: **the agent recovers its own tools.** A failing browser, a dead MCP server or a full machine is
a measurable state with a known fix — run the fix, verify, continue. Escalate to a human only when the fix needs
something physical (a login, an OTP, a hardware button).

## Background work has an owner and a deadline — past the deadline, kill it

A step that "times out" by dropping its result while its child process keeps running is not a timeout, it is a leak:
the next cycle starts a second copy and the machine slowly fills with git / gh processes. Measured on a desktop agent
orchestrator (one Electron main process): 13 `git` children at once, a `git tag --contains` over 939 tags taking more
than 120 s when nine ran in parallel, one step past its deadline 830 times in 26 hours, main at 13–84 % of a core while
the user sat still.

1. **Every background step owns an `AbortController`.** Pass the signal down to the spawn (or carry it in an
   `AsyncLocalStorage` so every spawn inside the step inherits it). Past the deadline: abort, and the abort **kills the
   process tree**, not only the direct child.
2. **One run per step name** (in-flight guard). A later cycle joins the promise that is still running instead of
   starting another; a run that was killed is not joined.
3. **One cap on concurrent child processes for the whole app** (3 worked), queued by priority — what the user is
   waiting for goes before background refresh. A cancelled waiter leaves the queue without ever spawning.
4. **Ask git once, not once per item.** Read all tags with one `for-each-ref`, check each commit with
   `merge-base --is-ancestor` (milliseconds) instead of `tag --contains`; one `git log` for a batch of issues, filtered
   in code; cache by what actually changed (packed-refs mtime, branch head), not by a timer alone.

Verify: a test that lets a step exceed its deadline and asserts the child pid is gone, and a test that fires N spawns
and asserts the peak concurrency never exceeds the cap.
