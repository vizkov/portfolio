// SessionStart check: say so if the current branch is behind its upstream (e.g. the sync Action committed to main).
// Read-only apart from `git fetch`. Always exits 0 and stays silent when current, offline, or no upstream.
import { execFileSync } from 'node:child_process';
const git = (...a) => execFileSync('git', a, { stdio: ['ignore', 'pipe', 'ignore'], timeout: 10000 }).toString().trim();
try {
  git('fetch', '--quiet');
  const n = Number(git('rev-list', '--count', 'HEAD..@{u}'));
  if (n > 0) console.log(`git: branch is ${n} commit(s) behind ${git('rev-parse', '--abbrev-ref', '@{u}')}. Run: git pull`);
} catch {}
