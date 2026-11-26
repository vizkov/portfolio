import assert from 'node:assert/strict';
import { test } from 'node:test';
import { availablePosts, checkPost, classify } from './post-check.mjs';

const POST = '<script>{"__typename":"Post"}</script>';
const MISSING = '<h2>PAGE NOT FOUND</h2>';
const URL_A = 'https://medium.com/@someone/a';
const answer = (status, body) => async () => new Response(body, { status });

function memoryStore() {
  const data = new Map();
  return {
    data,
    get: async (key) => data.get(key)?.value ?? null,
    put: async (key, value, options) => { data.set(key, { value, options }); },
  };
}

test('classifies pages', () => {
  assert.equal(classify(200, POST), 'live');
  assert.equal(classify(200, `${POST}<p>PAGE NOT FOUND</p>`), 'live');
  assert.equal(classify(200, MISSING), 'deleted');
  assert.equal(classify(404, ''), 'deleted');
  assert.equal(classify(410, ''), 'deleted');
  assert.equal(classify(200, '<title>Something new</title>'), 'unknown');
  assert.equal(classify(403, '<title>Just a moment...</title>'), 'unknown');
  assert.equal(classify(429, MISSING), 'unknown');
});

test('errors and other hosts are unknown', async () => {
  assert.equal(await checkPost(URL_A, async () => { throw new Error('timeout'); }), 'unknown');
  assert.equal(await checkPost('https://example.com/x', answer(404, '')), 'unknown');
});

test('a deleted post is excluded and stays excluded', async () => {
  const store = memoryStore();
  assert.deepEqual(await availablePosts([URL_A], store, answer(200, MISSING)), []);
  assert.deepEqual(await availablePosts([URL_A], store, answer(200, POST)), []);
  assert.equal(store.data.get(`post:${URL_A}`).options, undefined); // no expiry
});

test('a live result is cached for a limited time', async () => {
  const store = memoryStore();
  assert.deepEqual(await availablePosts([URL_A], store, answer(200, POST)), [URL_A]);
  assert.ok(store.data.get(`post:${URL_A}`).options.expirationTtl > 0);
});

test('a blocked check keeps the post and remembers nothing', async () => {
  const store = memoryStore();
  assert.deepEqual(await availablePosts([URL_A], store, answer(403, 'challenge')), [URL_A]);
  assert.equal(store.data.size, 0);
});
