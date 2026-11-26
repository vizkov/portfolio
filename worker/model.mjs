// The only place that knows which AI service answers. Chosen by the PROVIDER variable.
// PROVIDER, MODEL, MAX_TOKENS and REASONING_EFFORT are set in wrangler.jsonc.

// no sampling randomness: at 0.2 the same question sometimes grew a claim the passages do not make
const TEMPERATURE = 0;

const providers = {
  // Cloudflare Workers AI, through the AI binding: no API key
  async 'workers-ai'(env, messages, maxTokens, temperature) {
    const result = await env.AI.run(env.MODEL, { messages, max_tokens: maxTokens, temperature,
      // reasoning models: their hidden reasoning counts against max_tokens
      ...(env.REASONING_EFFORT && { reasoning_effort: env.REASONING_EFFORT }),
    });
    // models differ in reply shape
    return result?.response ?? result?.choices?.[0]?.message?.content;
  },

  // Google Gemini. The key is a secret: `npx wrangler secret put GEMINI_API_KEY`
  async gemini(env, messages, maxTokens, temperature) {
    const [system, user] = messages;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system.content }] },
        contents: [{ role: 'user', parts: [{ text: user.content }] }],
        generationConfig: { maxOutputTokens: maxTokens, temperature },
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new Error(`Gemini HTTP ${response.status}`);
    const result = await response.json();
    return result.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('');
  },
};

export async function generate(env, messages, maxTokens = env.MAX_TOKENS, temperature = TEMPERATURE) {
  const provider = providers[env.PROVIDER];
  if (!provider) throw new Error(`Unknown PROVIDER: ${env.PROVIDER}`);
  return provider(env, messages, Number(maxTokens), temperature);
}
