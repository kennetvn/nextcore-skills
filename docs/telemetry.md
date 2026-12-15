# Telemetry: what the install sends

[← README](../README.md) · [Tiếng Việt](telemetry.vi.md)

## What the install sends — and how to turn it off

After an install finishes, `nextcore-install`, `nextcore-starter` and `nextcore` (`all` / `update`) make **one anonymous GET** to `api.nextcoreops.com`, so the maintainer can see which agents and operating systems the skills reach (GitHub keeps no install count and only 14 days of traffic):

```
GET https://api.nextcoreops.com/api/skills/ping?c=install&v=1.18.2&a=claude&o=linux
```

- **Sent:** the command (`install` · `starter` · `all` · `update`), the nextcore-skills version, the `--agent` value(s), the OS (`win32` · `darwin` · `linux`). Nothing else.
- **Not sent, not stored:** IP address, machine id, user or project name, file paths, git data, environment variables. The server keeps one counter per day per those four values; the ping address is excluded from the web server's access log.
- **Turn it off:** `NEXTCORE_TELEMETRY=0` or `DO_NOT_TRACK=1` — then nothing is sent (tests cover it). It is also never sent with `--dry-run`, and `nextcore measure` sends nothing. A network error is silent and the call gives up after 1.5 s.
- Every run that sends it prints one line saying so. Code: [`cli/telemetry.mjs`](../cli/telemetry.mjs).
