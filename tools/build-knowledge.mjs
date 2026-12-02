// Build the chat assistant's source text (worker/knowledge.json) and the list of source
// files it may open on demand (worker/files.json).
//
// Sources (all public): docs/index.html, your written answers in docs/js/config.js, your
// Medium posts, this repo's README, and every public GitHub repo of yours: READMEs go into
// the knowledge file; code and other documents are listed and read only when asked about.
//
//   npm install            (first time only)
//   npm run knowledge
//
// content/medium/ is the history of your Medium posts and the build reads from there; commit
// it. The feed lists only the latest 10 posts, so the script adds and updates saved posts
// but never deletes one. To drop a post, delete its file.
//
// Everything written here can be repeated to any visitor by the assistant, so never
// add a private source. Any source that fails or comes back empty stops the build.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { DomUtils, parseDocument } from 'htmlparser2';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PAGE = join(ROOT, 'docs', 'index.html');
const CONFIG = join(ROOT, 'docs', 'js', 'config.js');
const ARCHIVE = join(ROOT, 'content', 'medium');
const OUT = join(ROOT, 'worker', 'knowledge.json');
const GITHUB_USER = 'vizkov';
const THIS_REPO = 'portfolio';
const FILES_OUT = join(ROOT, 'worker', 'files.json');
const MAX_FILE_BYTES = 80000;
const MAX_FILES_PER_REPO = 150;
const READABLE = /\.(py|m?js|cjs|tsx?|jsx|java|c|cc|cpp|h|go|rs|rb|php|sh|ps1|sql|md|ya?ml|toml|html|css)$/i;
const SOURCE_CODE = /\.(py|m?js|cjs|tsx?|jsx|java|c|cc|cpp|h|go|rs|rb|php|sh|ps1|sql)$/i;
// test data and examples describe made-up people; secrets-shaped names are never offered
const SKIPPED = /(^|\/)(node_modules|dist|build|vendor|out|tests?|__tests__|fixtures|examples?|media|res)\/|\.min\.|lock|(^|\/)\.env|secret|credential|\.pem$|\.key$/i;
const MEDIUM_USER = '@chawla.saksham08';
const MAX_CHARS = 1200; // passage size: small enough to send only the relevant few

const PLACEHOLDER = 'Add your own words here';
const BLOCK = new Set(('article aside blockquote button div figcaption figure footer h1 h2 h3 h4 h5 h6 header li main '
  + 'ol p pre section table tr ul').split(' '));
// Controls and decoration that carry no content
const SKIP_TAGS = new Set(['nav', 'script', 'style', 'svg']);
const SKIP_HOOKS = new Set(['case-label', 'cases-all', 'chat-open', 'feat-toggle', 'job-label', 'jobs-all', 'skill-icon', 'skills-all', 'volno']);
// The skill lists sit beside the #skills heading rather than inside it
const SKILL_HOOKS = new Set(['skill-toggle', 'skill-panel']);
// Calls to action and labels that would only add noise
const NOISE = /Read\s*↗|Read the story →|Continue reading →|More in Stories, p\.3 →|Get the PDF ↓|On Medium ↗|Live verified|Clients anonymised|Behind the side work|From the mailbag|■/g;

function fail(message) {
  console.error(message);
  process.exit(1);
}

const isElement = (node) => node.attribs !== undefined;
const plain = (node) => DomUtils.textContent(node);
const find = (node, test) => DomUtils.findAll(test, node.children);
const squash = (text) => text.replace(/\s+/g, ' ');

// The running masthead and the page-number footer repeated on every page
function isPageFurniture(node) {
  const text = plain(node);
  return /—\s*\d+\s*—/.test(text) && text.length < 80;
}

// the row of topic chips under a job title: unlabelled, it reads like a list of work done
const isTagRow = (node) => {
  const kids = (node.children || []).filter((k) => k.type !== 'comment' && !(k.type === 'text' && !k.data.trim()));
  return kids.length > 1 && kids.every((k) => k.name === 'span' && k.children.every((c) => c.type === 'text')
    && plain(k).trim() !== '■'); // bullet rows are sentences, not chips
};

// Append [sectionId, line] pairs. The innermost element with an id names the section.
function blocks(node, section, out) {
  let line = '';
  const flush = () => {
    const text = squash(line.replace(NOISE, '')).replace(/^[ ,·]+|[ ,·]+$/g, '');
    line = '';
    if (text) out.push([section, text]);
  };
  const inline = (element) => {
    let previousSpan = false;
    for (const kid of element.children) {
      if (kid.type === 'text') {
        line += kid.data;
        previousSpan = previousSpan && !kid.data.trim();
        continue;
      }
      if (!isElement(kid)) continue; // comments
      const { name } = kid;
      const a = kid.attribs;
      if (SKIP_TAGS.has(name) || a.id === 'floatnav' || a.id === 'stickybar' || SKIP_HOOKS.has(a['data-js']) || isPageFurniture(kid)
        || plain(kid).trim() === '■' || (name === 'p' && plain(kid).includes(PLACEHOLDER))) continue;
      if (name === 'br') {
        line += ' ';
      } else if (BLOCK.has(name) || a.id || SKILL_HOOKS.has(a['data-js'])) {
        flush();
        blocks(kid, (SKILL_HOOKS.has(a['data-js']) ? 'skills' : a.id) || section, out);
      } else {
        // sibling <span>s are tags/chips with no whitespace between them
        if (name === 'span' && previousSpan) line += 'data-fit' in a ? ' ' : ', ';
        if (name === 'a') flush();
        inline(kid);
        if (name === 'a') flush();
      }
      previousSpan = name === 'span';
    }
  };
  if (section.startsWith('job-') && isTagRow(node)) line = 'Topic tags for this role (subjects, not statements of work done): ';
  inline(node);
  flush();
}

// Pack lines into passages of at most MAX_CHARS, splitting over-long lines at sentences
function chunk(lines) {
  const parts = [];
  for (let text of lines) {
    while (text.length > MAX_CHARS) {
      let cut = text.lastIndexOf('. ', MAX_CHARS - 2) + 1 || text.lastIndexOf(' ', MAX_CHARS - 1);
      if (cut <= 0) cut = MAX_CHARS;
      parts.push(text.slice(0, cut).trim());
      text = text.slice(cut).trim();
    }
    if (text) parts.push(text);
  }
  const passages = [];
  let current = '';
  for (const part of parts) {
    if (current && current.length + part.length + 1 > MAX_CHARS) {
      passages.push(current);
      current = '';
    }
    current = current ? `${current}\n${part}` : part;
  }
  return current ? [...passages, current] : passages;
}

const passages = (source, section, title, url, lines) => chunk(lines).map((text, i) => (
  { id: `${source}:${section}:${i + 1}`, source, section, title, url, text }));

async function fetchText(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'portfolio-knowledge-builder' },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) fail(`HTTP ${response.status}: ${url}`);
  return response.text();
}

function fromSite(page) {
  const [main] = find(page, (n) => n.name === 'main');
  const lines = [];
  blocks(main, 'top', lines);
  const sections = new Map();
  for (const [section, text] of lines) sections.set(section, [...(sections.get(section) || []), text]);
  const byId = new Map(find(main, (n) => Boolean(n.attribs.id)).map((n) => [n.attribs.id, n]));
  const fallbackTitles = { top: 'Front page', about: 'About me', bylines: 'Bylines', skills: 'Skills', contact: 'Contact' };
  return [...sections].flatMap(([section, texts]) => {
    const heading = byId.has(section) ? find(byId.get(section), (n) => /^h[234]$/.test(n.name))[0] : undefined;
    const title = heading ? squash(plain(heading)).trim() : fallbackTitles[section] || section;
    // a heading with nothing real under it (only placeholders)
    if (texts.length === 1 && texts[0] === title) return [];
    // url is the page's link target; the front page is the <main> anchor
    return passages('site', section, title, `#${section}`, texts);
  });
}

const savedPosts = () => readdirSync(ARCHIVE).filter((f) => f.endsWith('.json'))
  .map((file) => ({ slug: file.slice(0, -5), ...JSON.parse(readFileSync(join(ARCHIVE, file), 'utf8')) }));

// The questions and answers you wrote for the chat panel: one passage each
function fromAnswers() {
  const sandbox = { window: {} };
  runInNewContext(readFileSync(CONFIG, 'utf8'), sandbox);
  const { starters = [], topics = [] } = sandbox.window.PORTFOLIO_CONFIG;
  return [...starters, ...topics].map(({ q, a, sections }) => {
    const links = sections.map(([anchor, label]) => ({ href: `#${anchor}`, label }));
    const section = q.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return { id: `approved:${section}:1`, source: 'approved', section, title: q, url: links[0].href, links, question: q,
      text: `Question: ${q}\nAnswer: ${a}` };
  });
}

// Add new and edited posts to the saved history
async function syncMedium() {
  const feed = parseDocument(await fetchText(`https://medium.com/feed/${MEDIUM_USER}`), { xmlMode: true });
  const items = find(feed, (n) => n.name === 'item');
  if (!items.length) fail('The Medium feed returned no posts');
  mkdirSync(ARCHIVE, { recursive: true });
  for (const item of items) {
    const field = (name) => {
      const [node] = find(item, (n) => n.name === name);
      return node ? plain(node).trim() : '';
    };
    const url = field('link').split('?')[0];
    const slug = url.replace(/\/+$/, '').split('/').pop();
    if (!/^[\w-]+$/.test(slug)) fail(`Unexpected Medium URL: ${url}`);
    // the last <img> in each body is a tracking pixel: drop it
    const html = field('content:encoded').replace(/<img[^>]*medium\.com\/_\/stat[^>]*>/g, '');
    const post = { title: field('title'), url, published: new Date(field('pubDate')).toISOString(), html };
    writeFileSync(join(ARCHIVE, `${slug}.json`), `${JSON.stringify(post, null, 1)}\n`);
  }
}

function fromMedium() {
  const posts = savedPosts().sort((a, b) => b.published.localeCompare(a.published));
  return posts.flatMap(({ slug, title, url, html }) => {
    const lines = [];
    blocks(parseDocument(html), 'post', lines);
    if (!lines.length) fail(`No text in Medium post: ${url}`);
    return passages('medium', slug, title, url, lines.map(([, text]) => text));
  });
}

function markdownLines(markdown) {
  const text = markdown
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)|!\[[^\]]*\]\([^)]*\)/g, '') // images, badges
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links -> label
    .replace(/<\/?[a-zA-Z][^>\n]*\/?>/g, '');
  return text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !/^[|\s:\-=*_`]+$/.test(l));
}

async function github(path) {
  return JSON.parse(await fetchText(`https://api.github.com/${path}`));
}

async function fromGithub() {
  const repos = (await github(`users/${GITHUB_USER}/repos?per_page=100&type=owner`)).filter((r) => !r.private);
  if (!repos.length) fail('GitHub returned no public repositories');
  const readmes = [];
  const files = [];
  for (const { name: repo, fork, default_branch: branch, description } of repos.sort((a, b) => a.name.localeCompare(b.name))) {
    const { tree = [] } = await github(`repos/${GITHUB_USER}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`);
    const blobs = tree.filter((t) => t.type === 'blob');
    const readme = blobs.find((t) => /^readme\.md$/i.test(t.path));
    let lines = [];
    // this repo's README is read from disk, so it matches what is being deployed
    if (repo === THIS_REPO) lines = markdownLines(readFileSync(join(ROOT, 'README.md'), 'utf8'));
    else if (readme) lines = markdownLines(await fetchText(`https://raw.githubusercontent.com/${GITHUB_USER}/${repo}/${branch}/${readme.path}`));
    const title = repo === THIS_REPO ? 'This portfolio website and its AI chat assistant (README)' : `${repo} (README)`;
    const intro = description ? [`About the project: ${description}`] : [];
    if (lines.length || intro.length) {
      const found = passages('github', repo, title, `https://github.com/${GITHUB_USER}/${repo}`, [...intro, ...lines]);
      // a project without source code is notes or a design, and must not be called software he built
      const noCode = !blobs.some((t) => SOURCE_CODE.test(t.path));
      readmes.push(...found.map((p) => ({ ...p, ...(fork && { fork }), ...(!fork && noCode && { noCode }) })));
    }
    // most of a fork is someone else's code, so it is not offered as his
    if (!fork) {
      files.push(...blobs.filter((t) => READABLE.test(t.path) && !SKIPPED.test(t.path) && t.size <= MAX_FILE_BYTES)
        .slice(0, MAX_FILES_PER_REPO).map((t) => ({ repo, branch, path: t.path })));
    }
  }
  return { readmes, files };
}

const page = parseDocument(readFileSync(PAGE, 'utf8'));
await syncMedium();
const { readmes, files } = await fromGithub();
const groups = { site: fromSite(page), approved: fromAnswers(), medium: fromMedium(), github: readmes };
for (const [name, found] of Object.entries(groups)) if (!found.length) fail(`Nothing found for source: ${name}`);
const everything = Object.values(groups).flat();
if (everything.some((p) => p.text.includes(PLACEHOLDER))) fail('Placeholder text leaked into the output');
mkdirSync(join(ROOT, 'worker'), { recursive: true });
writeFileSync(OUT, JSON.stringify(everything, null, 1));
writeFileSync(FILES_OUT, JSON.stringify(files));
for (const [name, found] of Object.entries(groups)) {
  const documents = new Set(found.map((p) => p.section)).size;
  const chars = found.reduce((total, p) => total + p.text.length, 0);
  console.log(`${name.padEnd(9)} ${documents} documents, ${found.length} passages, ${chars} chars`);
}
console.log(`${files.length} source files may be read on demand`);
console.log(`wrote ${relative(ROOT, OUT)} and ${relative(ROOT, FILES_OUT)}`);
