// HTTP handling:
//   POST /ask {"question": "...", "history": [{q, a}]} -> {"answer", "links": [{href, label}], "followups": []}
//   POST /fit {"jobDescription": "..."} -> {"matches": [{requirement, evidence, link}]}
//
// Abuse limits here: allowed origins, body and input size, per-visitor rate limits and a
// capped reply length. The Origin header can be faked by a script, so the real ceiling on
// spend is staying on Cloudflare's free plan. Questions and job descriptions are not logged
// or stored.
import { buildMessages, linksFor, parseReply } from './answer.mjs';
import { readFiles } from './code.mjs';
import { checkFit, MAX_JOB_CHARS, MIN_JOB_CHARS } from './fit.mjs';
import { generate } from './model.mjs';
import { chooseRepo, pickFiles, plan, transcript } from './plan.mjs';
import { availablePosts } from './post-check.mjs';
import { approvedFor, choose, createSearch, fuse } from './search.mjs';
import { createSemantic } from './semantic.mjs';

export const MAX_QUESTION_CHARS = 200; // same as the input's maxlength on the site
const POSTS_TO_CHECK = 3;

const HISTORY_TURNS = 3;
const HISTORY_CHARS = 600;

// the last few exchanges, as sent by the page: untrusted, so shaped and trimmed
const turns = (value) => (Array.isArray(value) ? value : []).slice(-HISTORY_TURNS)
  .filter((h) => h && typeof h.q === 'string' && typeof h.a === 'string')
  .map((h) => ({ q: printable(h.q).slice(0, MAX_QUESTION_CHARS), a: printable(h.a).slice(0, HISTORY_CHARS) }));

const noStore = { get: async () => null, put: async () => {} };

// Drop control characters; newlines are kept when `lines` is true
const printable = (text, lines) => text.replace(lines ? /[\u0000-\u0009\u000b-\u001f\u007f]+/g : /[\u0000-\u001f\u007f]+/g, ' ').trim();

export function createWorker(passages, { fetcher, files = [] } = {}) {
  // what the planning step knows: each project in a line, and the words the portfolio uses
  const repos = [...new Set(files.map((f) => f.repo))].map((name) => ({
    name, about: (passages.find((p) => p.source === 'github' && p.section === name)?.text || '').replace(/\s+/g, ' ').slice(0, 160),
  }));
  const terms = passages.filter((p) => p.source === 'site' && (p.section === 'skills' || /^(F-|job-|project-)/.test(p.section)))
    .map((p) => (p.section === 'skills' ? p.text.replace(/\n/g, ', ') : p.title)).join('; ').slice(0, 1500);
  const keywords = createSearch(passages);
  const meaning = createSemantic(passages);

  // Drop passages of any Medium post that turns out to be deleted, and refill the space
  async function contextFor(question, history, env) {
    const approved = approvedFor(passages, question);
    const first = approved ? [approved] : [];
    // planning can use its own model: following a strict format matters more there than prose
    const planner = env.PLAN_MODEL ? { ...env, MODEL: env.PLAN_MODEL, REASONING_EFFORT: '' } : env;
    const ask = (messages) => generate(planner, messages, 500, 0);
    // a written answer needs no planning
    const planned = approved ? { search: question, code: false } : await plan(question, history, { repos, terms }, ask);
    const { search } = planned;
    const queries = [...new Set([question, search])];
    const similar = await meaning(env, queries);
    let ranked = fuse(...queries.map(keywords), ...similar);
    let code = [];
    // source is opened only when the question asks about code
    const repo = planned.code && chooseRepo(question, planned.repo, repos.map((r) => r.name), ranked);
    if (repo) {
      try {
        code = await readFiles(await pickFiles(search, files.filter((f) => f.repo === repo), ask), search, fetcher);
      } catch (error) {
        console.error('reading code failed:', error.message);
      }
    }
    const posts = (list) => [...new Set(list.filter((p) => p.source === 'medium').map((p) => p.url))];
    const candidates = posts(choose(passages, ranked, { first })).slice(0, POSTS_TO_CHECK);
    if (candidates.length) {
      const alive = await availablePosts(candidates, env.POSTS || noStore, fetcher);
      const gone = new Set(candidates.filter((url) => !alive.includes(url)));
      if (gone.size) ranked = ranked.filter((p) => !gone.has(p.url));
    }
    return { approved, ranked, context: [...code, ...choose(passages, ranked, { first })] };
  }

  async function answer(question, env, body) {
    const history = turns(body.history);
    const { approved, ranked, context } = await contextFor(question, history, env);
    const messages = buildMessages(question, context, approved, transcript(history));
    const { needsLink, ...result } = parseReply(await generate(env, messages), context);
    if (!result.answer) throw new Error('empty reply from the model');
    // links are decided here where possible, not left to the model
    const uncovered = result.links[0]?.href === '#contact' && !result.followups.length && !approved;
    if (approved && !uncovered) result.links = linksFor([approved]);
    else if (needsLink) {
      // the best-matching passage that can be linked, preferring the site's own
      const usable = ranked.filter((p) => linksFor([p]).length);
      const best = usable.find((p) => p.source === 'site' || p.source === 'approved') || usable[0];
      if (best) result.links = linksFor([best]).slice(0, 1);
    }
    return result;
  }

  // Evidence: the site, his posts and his own projects (not forks)
  const evidence = passages.filter((p) => p.source !== 'approved' && !p.fork);
  const fit = (job, env) => checkFit(job, {
    env, evidence, keywords, meaning, ask: (messages) => generate(env, messages, env.FIT_MAX_TOKENS, 0), // same input, same result
  });

  const ROUTES = {
    '/ask': { field: 'question', min: 1, max: MAX_QUESTION_CHARS, bytes: 8000, limiter: 'LIMITER', run: answer },
    '/fit': { field: 'jobDescription', min: MIN_JOB_CHARS, max: MAX_JOB_CHARS, bytes: 17000, limiter: 'FIT_LIMITER', lines: true, run: fit },
  };

  return {
    async fetch(request, env) {
      const origin = request.headers.get('Origin') || '';
      const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean);
      const cors = allowed.includes(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {};
      const reply = (status, body) => new Response(body === null ? null : JSON.stringify(body), {
        status,
        headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
      });

      const path = new URL(request.url).pathname;
      const route = Object.hasOwn(ROUTES, path) ? ROUTES[path] : null;
      if (!route) return reply(404, { error: 'not found' });
      if (!allowed.includes(origin)) return reply(403, { error: 'origin not allowed' });
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' },
        });
      }
      if (request.method !== 'POST') return reply(405, { error: 'use POST' });
      // requiring JSON also forces browsers to preflight cross-origin calls
      if (!/^application\/json\b/i.test(request.headers.get('Content-Type') || '')) return reply(415, { error: 'send JSON' });

      const limiter = env[route.limiter];
      if (limiter) {
        const { success } = await limiter.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
        if (!success) return reply(429, { error: 'too many requests, try again in a minute' });
      }

      let input;
      let parsed;
      try {
        if (Number(request.headers.get('Content-Length') || 0) > route.bytes) return reply(413, { error: 'too long' });
        const body = await request.text();
        if (new TextEncoder().encode(body).length > route.bytes) return reply(413, { error: 'too long' });
        parsed = JSON.parse(body);
        input = parsed[route.field];
      } catch {
        return reply(400, { error: 'invalid JSON' });
      }
      if (typeof input !== 'string') return reply(400, { error: `${route.field} missing` });
      input = printable(input, route.lines);
      if (input.length < route.min) return reply(400, { error: `${route.field} missing or too short` });
      if (input.length > route.max) return reply(413, { error: 'too long' });

      try {
        return reply(200, await route.run(input, env, parsed));
      } catch (error) {
        // includes the free allowance running out; the site then shows its own fallback
        console.error(`${path} failed:`, error.message);
        // 4006 is Workers AI's "daily free allocation used up": waiting a minute will not help
        return reply(503, { error: /\b4006\b|daily free allocation/i.test(error.message) ? 'daily limit' : 'unavailable' });
      }
    },
  };
}
