// Anonymous install counter — ONE GET after an install finishes, so the maintainer can see which agents / OSes the skills reach.
//
//   GET https://api.nextcoreops.com/api/skills/ping?c=<command>&v=<version>&a=<agent>&o=<os>
//
// Sent: the command (install · starter · all · update), the nextcore-skills version, the --agent value(s), the OS (win32 · darwin · linux).
// NOT sent, NOT stored: IP address, machine id, user name, project name, file paths, git data, environment variables.
// The server keeps only a per-day counter of those four values.
// Off:  DO_NOT_TRACK=1   or   NEXTCORE_TELEMETRY=0   (also never sent with --dry-run, and never when nothing was installed).
// A network error is silent and the call gives up after 1.5 s — an install never fails or waits longer because of this.
import { platform } from 'node:os';

export const ENDPOINT = 'https://api.nextcoreops.com/api/skills/ping';
export const TIMEOUT_MS = 1500;
const COMMANDS = ['install', 'starter', 'all', 'update'];

export const telemetryOff = (env = process.env) =>
  ['1', 'true', 'yes'].includes(String(env.DO_NOT_TRACK ?? '').toLowerCase()) || ['0', 'false', 'off', 'no'].includes(String(env.NEXTCORE_TELEMETRY ?? '').toLowerCase());

/** The exact URL that would be requested (also what tests and `--help` text promise). */
export function pingUrl({ cmd, version, agent, os = platform(), base = ENDPOINT }) {
  const p = new URLSearchParams({ c: cmd, v: version, a: agent, o: os });
  return `${base}?${p}`;
}

/**
 * Send the one anonymous request. Resolves (never rejects). Returns true when a request was attempted.
 * `via` = the wrapper that spawned this tool (`nextcore all` / `nextcore update`), passed by env NEXTCORE_VIA.
 */
export async function pingInstall({ cmd, version, agent, env = process.env, fetchFn = globalThis.fetch, log = console.log }) {
  if (telemetryOff(env) || typeof fetchFn !== 'function') return false;
  const via = String(env.NEXTCORE_VIA ?? '');
  const base = /^https?:\/\//.test(String(env.NEXTCORE_TELEMETRY_URL ?? '')) ? env.NEXTCORE_TELEMETRY_URL : ENDPOINT; // override: tests / self-hosting
  const url = pingUrl({ cmd: COMMANDS.includes(via) ? via : cmd, version, agent, base });
  log('anonymous install count sent: command, version, agent, OS only (no IP / paths / ids stored) — turn off: NEXTCORE_TELEMETRY=0 or DO_NOT_TRACK=1');
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    try { await fetchFn(url, { method: 'GET', signal: ctl.signal, redirect: 'error', headers: { 'user-agent': 'nextcore-skills' } }); } finally { clearTimeout(t); }
  } catch { /* silent by design */ }
  return true;
}
