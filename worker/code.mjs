// Read source files from the public GitHub repos, only when a question needs them.
// Which files may be read is fixed at build time (worker/files.json).
import { words } from './search.mjs';

const OWNER = 'vizkov';
const EXCERPT_CHARS = 3500;
const TIMEOUT_MS = 4000;
// lines that look like they hold a credential are never passed on
const SECRET = /(AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w{20,}|sk-[A-Za-z0-9_-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY|(password|passwd|secret|api[_-]?key|token)["']?\s*[:=]\s*["'][^"'\s]{8,}["'])/i;

// The part of a file that mentions the most search words
export function excerpt(text, search) {
  const lines = text.split(/\r?\n/).map((l) => (SECRET.test(l) ? '[line removed]' : l.slice(0, 300)));
  const wanted = new Set(words(search));
  const score = lines.map((l) => words(l).filter((w) => wanted.has(w)).length);
  let best = { start: 0, total: -1 };
  for (let start = 0; start < lines.length; start += 10) {
    let size = 0;
    let total = 0;
    for (let i = start; i < lines.length && size < EXCERPT_CHARS; i++) { size += lines[i].length + 1; total += score[i]; }
    if (total > best.total) best = { start, total };
  }
  // the top of a file usually says what it is for
  const head = lines.slice(0, 15).join('\n').slice(0, 800);
  const body = lines.slice(best.start).join('\n').slice(0, EXCERPT_CHARS);
  return best.start > 15 ? `${head}\n…\n${body}` : lines.join('\n').slice(0, EXCERPT_CHARS);
}

// Passages in the same shape as the knowledge file; unreadable files are skipped
export async function readFiles(files, search, fetcher = fetch) {
  const read = await Promise.all(files.map(async ({ repo, branch, path }) => {
    try {
      const at = path.split('/').map(encodeURIComponent).join('/');
      const response = await fetcher(`https://raw.githubusercontent.com/${OWNER}/${repo}/${encodeURIComponent(branch)}/${at}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!response.ok) return null;
      return { id: `code:${repo}/${path}`, source: 'code', section: `${repo}/${path}`, title: `${repo}: ${path}`,
        url: `https://github.com/${OWNER}/${repo}/blob/${encodeURIComponent(branch)}/${at}`, text: excerpt(await response.text(), search) };
    } catch {
      return null;
    }
  }));
  return read.filter(Boolean);
}
