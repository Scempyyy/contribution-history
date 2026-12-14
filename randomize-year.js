import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUTHOR_NAME = 'Scempyyy';
const AUTHOR_EMAIL = 'business.scempyy@outlook.com';

const start = new Date('2025-12-14T00:00:00Z');
const end = new Date('2026-12-14T00:00:00Z');

let totalCommits = 0;
let days = 0;
const chunks = [];

function randomCount() {
  const r = Math.random();
  if (r < 0.25) return 1 + Math.floor(Math.random() * 10);       // 1..10
  if (r < 0.55) return 12 + Math.floor(Math.random() * 19);      // 12..30
  if (r < 0.85) return 32 + Math.floor(Math.random() * 24);      // 32..55
  return 58 + Math.floor(Math.random() * 25);                    // 58..82
}

const headSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: __dirname, encoding: 'utf8' }).trim();
let first = true;

for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
  days++;
  const dateStr = d.toISOString().slice(0, 10);
  const count = randomCount();

  for (let i = 0; i < count; i++) {
    const totalMinutes = 8 * 60 + Math.floor((i * 540) / count);
    const hour = Math.floor(totalMinutes / 60);
    const minute = totalMinutes % 60;
    const second = (i * 17 + days * 11) % 60;
    const tsDate = new Date(`${dateStr}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}Z`);
    const unixTs = Math.floor(tsDate.getTime() / 1000);

    const payload = JSON.stringify({
      date: tsDate.toISOString(),
      commitNumber: ++totalCommits,
      targetDate: dateStr,
    }, null, 2) + '\n';

    const msg = `Activity: ${dateStr} (#${i + 1})`;
    const payloadBuf = Buffer.from(payload, 'utf8');
    const msgBuf = Buffer.from(msg, 'utf8');

    chunks.push(
      `commit refs/heads/main\n` +
      `author ${AUTHOR_NAME} <${AUTHOR_EMAIL}> ${unixTs} +0000\n` +
      `committer ${AUTHOR_NAME} <${AUTHOR_EMAIL}> ${unixTs} +0000\n` +
      `data ${msgBuf.length}\n${msg}\n` +
      (first ? `from ${headSha}\n` : '') +
      `M 100644 inline data.json\n` +
      `data ${payloadBuf.length}\n${payload}\n`
    );
    first = false;
  }
}

console.log(`Streaming ${totalCommits} commits across ${days} days into git fast-import...`);
execFileSync('git', ['fast-import', '--quiet'], {
  cwd: __dirname,
  input: chunks.join(''),
  maxBuffer: 1024 * 1024 * 64,
});
execFileSync('git', ['reset', '--hard', 'main'], { cwd: __dirname });
console.log(`Done! Created ${totalCommits} commits.`);
