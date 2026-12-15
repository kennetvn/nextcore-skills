---
title: Deleting one parent row would have cascaded into 65 foreign keys in another schema that the deleting user could not see
date: 2026-12-08
layer: [data]
area: [database, backend]
stack: [mariadb, nodejs]
kind: measurement-trap
skill: dev
---

## Symptom
After a user table moved to a new schema, a "delete permanently" endpoint counted dependent rows before deleting, to
refuse when something still pointed at the row. It counted fine and the read-only measuring account agreed. But the
table had 86 foreign keys pointing at it: 21 in the new schema and 65 in the old one.

## Cause
`information_schema` only lists tables the asking account has privileges on. The application's database user could see
1 of the 65 old-schema tables, so its "nothing depends on this" answer was wrong. MariaDB itself runs `ON DELETE
CASCADE` / `SET NULL` across schemas without checking the deleting user's rights on the child table — a delete would
have silently removed or detached sellers' and orders' rows. The read-only account used for measuring has wider
rights, so measuring with it showed no problem.

## Fix
A fixed list of the foreign keys in the other schema, kept in code and compared to reality by a `--check` script run on
the server. Inside one transaction: `SELECT … FOR UPDATE` on the parent row, then `COUNT` per column; any row outside
the allowed list, or error 1142/1143 (no privilege), rolls back and answers 409. Column-level `GRANT SELECT(fk_column)`
given so the count works, logged, with a `--revert` that revokes them. Positive control before trusting the gate: a
row in the trash that really has a dependent row elsewhere must return 409.

## How to catch it
List foreign keys with an account that has rights on **both** schemas and compare with what the application account
sees: `SELECT COUNT(*) FROM information_schema.key_column_usage WHERE referenced_table_name = '<parent>'` as each.
A different count is the bug.

## Rule
A permission-filtered catalogue can't prove "nothing references this". Delete guards use an explicit list checked by an
account with full visibility, and are proven with a case that must refuse.
