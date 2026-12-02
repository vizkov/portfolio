// Copies an allowlist of files from the private masters repo into this repo, based on diffs.
//   node tools/sync-masters.mjs          pull changed files, update tools/masters-manifest.json, print a diff summary
//   node tools/sync-masters.mjs --check  read-only: say whether masters has changed since the last sync (for the session hook)
// Auth: `gh` must be logged in (locally) or GH_TOKEN set (Action). Needs read access to Contents on the masters repo.
// The site only ever serves the committed copies, so an expired token stops updates but never breaks the site.
// Exit codes: 0 ok, 2 auth/access failure (token expired or lacks access), 1 anything else.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = join(ROOT, 'tools', 'masters-manifest.json');
const REPO = 'vizkov/my-job-radar';

// Allowlist. Exact paths only: the masters repo also holds private job-search data, and this repo is public.
const FILES = [
  { src: 'profile/general-resume/resume.pdf', dest: 'docs/assets/Saksham-Chawla-Resume.pdf' },
  { src: 'profile/career/master_resume.md', dest: 'content/masters/master_resume.md', clean: true },
  { src: 'profile/career/stories.md', dest: 'content/masters/stories.md', clean: true },
  { src: 'profile/career/cover_blocks.md', dest: 'content/masters/cover_blocks.md', clean: true },
];

// Text files are published, so drop the internal notes (HTML comments) before they land here. Contact lines stay: they are public on purpose.
const clean = (buf) => Buffer.from(buf.toString('utf8')
  .replace(/<!--[\s\S]*?-->\s*/g, ''));

class AccessError extends Error {}
const gh = (args, opts = {}) => {
  try {
    return execFileSync('gh', ['api', ...args], { maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'], ...opts });
  } catch (e) {
    const msg = String(e.stderr || e.message);
    if (/HTTP (401|403|404)|Bad credentials|authentication/i.test(msg)) throw new AccessError(msg.trim());
    throw new Error(msg.trim());
  }
};
const meta = (src) => JSON.parse(gh([`repos/${REPO}/contents/${src}`]));
const raw = (src) => gh([`repos/${REPO}/contents/${src}`, '-H', 'Accept: application/vnd.github.raw']);
const head = () => gh([`repos/${REPO}/commits/HEAD`, '--jq', '.sha']).toString().trim();

const load = () => existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : { repo: REPO, files: {} };
const lines = (b) => b ? b.toString('utf8').split('\n') : [];
const delta = (a, b) => {
  const sa = new Map(); for (const l of a) sa.set(l, (sa.get(l) || 0) + 1);
  let add = 0; for (const l of b) { const n = sa.get(l); if (n) sa.set(l, n - 1); else add++; }
  let del = 0; for (const n of sa.values()) del += n;
  return { add, del };
};

const check = process.argv.includes('--check');
try {
  const m = load();
  const changed = FILES.filter((f) => meta(f.src).sha !== m.files[f.src]?.sha);
  if (check) {
    const days = m.syncedAt ? Math.floor((Date.now() - Date.parse(m.syncedAt)) / 864e5) : null;
    if (changed.length) console.log(`masters: ${changed.length} synced file(s) changed since last sync (${changed.map((f) => f.dest).join(', ')}). Run: npm run sync`);
    else if (days === null || days > 30) console.log(`masters: in sync, but last sync was ${days === null ? 'never' : days + ' days ago'}`);
    process.exit(0);
  }
  if (!changed.length) { console.log('masters: already up to date'); process.exit(0); }
  const next = { ...m, repo: REPO, files: { ...m.files } };
  for (const f of changed) {
    let buf = raw(f.src);
    if (f.clean) buf = clean(buf);
    const out = join(ROOT, f.dest);
    const old = existsSync(out) ? readFileSync(out) : null;
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, buf);
    next.files[f.src] = { sha: meta(f.src).sha, dest: f.dest };
    if (f.clean) { const d = delta(lines(old), lines(buf)); console.log(`${old ? 'updated' : 'added  '} ${f.dest}  +${d.add} -${d.del}`); }
    else console.log(`${old ? 'updated' : 'added  '} ${f.dest}  (${buf.length} bytes, binary)`);
  }
  next.commit = head();
  next.syncedAt = new Date().toISOString();
  writeFileSync(MANIFEST, JSON.stringify(next, null, 2) + '\n');
  console.log('Now review, commit and push (the site serves only what is committed).');
} catch (e) {
  if (check) { console.log(`masters check failed: ${String(e.message).split('\n')[0]}`); process.exit(0); }
  console.error(e instanceof AccessError ? `ACCESS ERROR (token expired or no access to ${REPO}): ${e.message}` : e.message);
  process.exit(e instanceof AccessError ? 2 : 1);
}
