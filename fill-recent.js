import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataFilePath = path.join(__dirname, 'data.json');

const targetDates = [
  '2026-11-03',
  '2026-11-06',
  '2026-11-07',
  '2026-11-08',
  '2026-11-09',
  '2026-11-10',
  '2026-11-11',
  '2026-11-12',
  '2026-11-13',
  '2026-11-14',
  '2026-11-15',
  '2026-11-16',
  '2026-11-17',
  '2026-11-18',
  '2026-11-19',
  '2026-11-20',
  '2026-11-21',
  '2026-11-22',
  '2026-11-23',
  '2026-11-24',
  '2026-11-25',
  '2026-11-26',
  '2026-11-27',
  '2026-11-28',
  '2026-11-29',
  '2026-11-30',
  '2026-12-01',
  '2026-12-02',
  '2026-12-03',
  '2026-12-07',
  '2026-12-11',
];

let completed = 0;
try {
  const existing = JSON.parse(fs.readFileSync(dataFilePath, 'utf8'));
  if (existing && existing.commitNumber) {
    completed = existing.commitNumber;
  }
} catch {}

let addedCommits = 0;

for (let d = 0; d < targetDates.length; d++) {
  const dateStr = targetDates[d];
  // Vary between 5 and 12 commits per day for natural rich green density
  const count = 5 + ((d * 7 + 3) % 8);
  for (let i = 0; i < count; i++) {
    const totalMinutes = 8 * 60 + Math.floor((i * 540) / count);
    const hour = Math.floor(totalMinutes / 60);
    const minute = totalMinutes % 60;
    const second = (i * 13 + d * 7) % 60;
    const isoStr = `${dateStr}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}Z`;

    const data = {
      date: isoStr,
      commitNumber: ++completed,
      targetDate: dateStr,
    };

    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2) + '\n');
    execFileSync('git', ['add', 'data.json'], { cwd: __dirname });

    const env = {
      ...process.env,
      GIT_AUTHOR_DATE: isoStr,
      GIT_COMMITTER_DATE: isoStr,
    };

    execFileSync('git', ['commit', '-m', `Sync activity: ${dateStr} (#${i + 1})`], {
      cwd: __dirname,
      env,
      stdio: 'pipe',
    });
    addedCommits++;
  }
}

console.log(`Created ${addedCommits} commits across ${targetDates.length} days.`);
