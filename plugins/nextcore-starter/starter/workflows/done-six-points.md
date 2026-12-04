# Workflow: the six points of DONE

Before writing "done", answer each with a command or a link; a blank answer is named in the Handoff instead.

| # | Point | Show |
|---|---|---|
| 1 | Root cause fixed (not the symptom) | the cause in one line + `file:line` |
| 2 | Recurrence blocked | the test / gate / check that now fails on the old bug |
| 3 | Measured for real | command + output, number before → after |
| 4 | Reached the user | deployed / merged / visible where the user looks |
| 5 | Handoff on the issue | link to the **Handoff** comment |
| 6 | Doc numbers re-measured | `node .nextcore/tools/doc-drift.mjs` clean |
