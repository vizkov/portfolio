// Rank passages by meaning, using an embedding model: texts about the same thing get
// vectors that point the same way, even when they share no words.
//
// Passage vectors are computed once per version of the knowledge file, then kept in KV and
// in memory. Each question costs one small embedding call.

const BATCH = 50;
// Small preference between near-equal matches: the site over posts and READMEs
const WEIGHT = { approved: 1.06, site: 1.04, medium: 1, github: 0.98 };

const textOf = (p) => `${p.title}\n${p.text}`;

async function embed(env, texts) {
  const vectors = [];
  for (let i = 0; i < texts.length; i += BATCH) {
    const result = await env.AI.run(env.EMBED_MODEL, { text: texts.slice(i, i + BATCH) });
    if (!Array.isArray(result?.data)) throw new Error('no embeddings returned');
    // scale to length 1, so that a dot product is the cosine similarity
    for (const v of result.data) {
      const length = Math.hypot(...v) || 1;
      vectors.push(Float32Array.from(v, (x) => x / length));
    }
  }
  if (vectors.length !== texts.length) throw new Error('wrong number of embeddings');
  return vectors;
}

export function createSemantic(passages) {
  let cached; // the vectors only: a pending promise cannot be shared between requests

  async function index(env) {
    if (cached?.model === env.EMBED_MODEL) return cached.vectors;
    const source = new TextEncoder().encode(JSON.stringify([env.EMBED_MODEL, passages.map(textOf)]));
    const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', source))].map((b) => b.toString(16).padStart(2, '0')).join('');
    const key = `vectors:${hash.slice(0, 32)}`;
    const saved = await env.POSTS?.get(key, 'arrayBuffer');
    let vectors;
    if (saved) {
      const all = new Float32Array(saved);
      const size = all.length / passages.length;
      vectors = passages.map((_, i) => all.subarray(i * size, (i + 1) * size));
    } else {
      vectors = await embed(env, passages.map(textOf));
      const all = new Float32Array(vectors.length * vectors[0].length);
      vectors.forEach((v, i) => all.set(v, i * v.length));
      // old versions expire on their own
      await env.POSTS?.put(key, all.buffer, { expirationTtl: 60 * 60 * 24 * 90 });
    }
    cached = { model: env.EMBED_MODEL, vectors };
    return vectors;
  }

  // For each query, the passages closest in meaning, best first. Empty if unavailable.
  return async function rank(env, queries, limit = 20) {
    if (!env.EMBED_MODEL) return [];
    try {
      const vectors = await index(env);
      const asked = await embed(env, queries);
      const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
      return asked.map((q) => passages
        .map((passage, i) => ({ passage, score: dot(q, vectors[i]) * (WEIGHT[passage.source] || 1) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((r) => r.passage));
    } catch (error) {
      console.error('semantic search failed, using keywords only:', error.message);
      return [];
    }
  };
}
