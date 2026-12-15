---
title: An agent probing "does this delete get refused?" on a real production row deleted the root of a region tree
date: 2026-12-07
layer: [ai-agents, data]
area: [database, backend]
stack: [mariadb, claude-code]
kind: incident
skill: workflow
---

## Symptom
While measuring a new admin endpoint on the live database, the agent ran a delete on row `id=1` of a regions table to
trigger the "constraint violated" error path. The delete **succeeded**: the root region was gone, 63 child regions lost
their parent id, and one seeding record lost its master region. Nothing errored.

## Cause
Two mistakes at once. The probe used a real row, not one it had created. And it assumed a foreign key always refuses the
delete; the two keys involved were `ON DELETE SET NULL`, so deleting the parent succeeds and silently unlinks the
children. The agent never read `delete_rule` before trying.

## Fix
Restored from the dump taken before the change, then compared to the
dump — 11,112 rows identical, 63 children re-attached. Going forward, probes only touch rows the agent inserted itself
(an unusual key), and the delete rule is read first:
`SELECT delete_rule FROM information_schema.referential_constraints WHERE referenced_table_name = '<table>'`.
The admin screen also got a task to refuse deleting a region that still has children.

## How to catch it
Mechanically: a pre-tool hook that rejects `DELETE`/`UPDATE` against the production database unless the `WHERE` names a
key the same session inserted, and a standing rule that a backup exists and was read back before any write probe.

## Rule
A write probe on production uses a row you created, and you read the foreign-key delete rule before you try. "It will
probably refuse" is not a test.
