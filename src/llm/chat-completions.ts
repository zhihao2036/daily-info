import type { AppConfig } from '../domain/contracts';

export function isOpenAiEndpoint(baseUrl: string): boolean {
  return URL.canParse(baseUrl) && new URL(baseUrl).origin === 'https://api.openai.com';
}

export function selectLlmApiKey(
  baseUrl: string,
  env: { OPENAI_API_KEY?: string | undefined; LLM_API_KEY?: string | undefined },
): string | undefined {
  return (isOpenAiEndpoint(baseUrl) ? env.OPENAI_API_KEY?.trim() : undefined) || env.LLM_API_KEY;
}

export function chatCompletionOptions(baseUrl: string, maxTokens: number, thinking?: AppConfig['llm']['thinking']): Record<string, unknown> {
  if (isOpenAiEndpoint(baseUrl)) {
    return {
      max_completion_tokens: maxTokens,
      ...(thinking === 'disabled' ? { reasoning_effort: 'none' } : {}),
    };
  }
  return { max_tokens: maxTokens, ...(thinking === undefined ? {} : { thinking: { type: thinking } }) };
}
