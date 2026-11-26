// Before the assistant suggests a Medium post, check that it still exists.
//
// Plain string checks, no model call. A post is only ever treated as deleted on a clear
// "not found"; a bot challenge, rate limit, timeout or unfamiliar page keeps it.

const TIMEOUT_MS = 3000; // a visitor is waiting
const RECHECK_AFTER_S = 24 * 60 * 60; // how long a "live" answer is trusted

export function classify(status, body) {
  if (status === 404 || status === 410) return 'deleted';
  if (status !== 200) return 'unknown';
  // Checked first, so an article that quotes the phrase below is not mistaken for a missing one
  if (body.includes('"__typename":"Post"')) return 'live';
  // Medium answers 200 for a missing post and says so in the page
  return body.includes('PAGE NOT FOUND') ? 'deleted' : 'unknown';
}

export async function checkPost(url, fetcher = fetch) {
  // never fetch anything but Medium, whatever ends up in the knowledge file
  if (!url.startsWith('https://medium.com/')) return 'unknown';
  try {
    const response = await fetcher(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    return classify(response.status, await response.text());
  } catch {
    return 'unknown';
  }
}

// Return the URLs that may be suggested. `store` is a Workers KV namespace: "deleted" is
// remembered for good, "live" for a day, "unknown" not at all.
export async function availablePosts(urls, store, fetcher = fetch) {
  const states = await Promise.all(urls.map(async (url) => {
    const key = `post:${url}`;
    const saved = await store.get(key);
    if (saved) return saved;
    const state = await checkPost(url, fetcher);
    if (state === 'deleted') await store.put(key, state);
    if (state === 'live') await store.put(key, state, { expirationTtl: RECHECK_AFTER_S });
    return state;
  }));
  return urls.filter((_, i) => states[i] !== 'deleted');
}
