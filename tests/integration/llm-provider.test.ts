import { env } from 'cloudflare:workers';
import { expect, it, vi } from 'vitest';
import { parseAppConfig } from '../../src/config/schema';
import { createLlmProvider } from '../../src/llm/provider';

it('constructs an OpenAI request on the configured Workers runtime and rejects redirects', async () => {
  const config = parseAppConfig(JSON.parse(env.APP_CONFIG));
  Object.assign(config.llm, {
    baseUrl: 'https://api.openai.com/v1',
    inputMicrousdPerMillionTokens: 100_000,
    outputMicrousdPerMillionTokens: 500_000,
    pricingIncludesAllBillableTokens: true,
  });
  const fetcher = vi.fn<typeof fetch>(async (url, init) => {
    const request = new Request(url, init);
    expect(request.redirect).toBe('manual');
    return new Response(null, { status: 307, headers: { location: 'https://other.example.com/' } });
  });
  const provider = createLlmProvider(config, 'test-key', fetcher);

  await expect(provider.complete(
    { stage: 'filter', digestId: 'd', input: {}, maxOutputTokens: 64 },
    new AbortController().signal,
  )).rejects.toMatchObject({ code: 'HTTP_307', kind: 'permanent' });
  expect(fetcher).toHaveBeenCalledTimes(1);
});
