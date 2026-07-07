import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildConfiguredChatModel,
  inferProvider,
  providerModelId,
  resolveModelConfig,
  validateModelConfig,
} from './modelConfig.ts';
import type { AiModelConfig } from '../../shared/modelConfig.ts';

describe('model config resolution', () => {
  it('uses enabled Supabase config before built-in defaults', () => {
    const configured: AiModelConfig = {
      modelId: 'qwen/qwen-max',
      displayName: 'Qwen Max',
      description: 'DashScope model',
      provider: 'openai-compatible',
      baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
      apiKey: 'dashscope-key',
      supportsTools: true,
      supportsThinking: false,
      supportsVision: true,
      enabled: true,
      sortOrder: 1,
    };

    assert.deepEqual(
      resolveModelConfig('qwen/qwen-max', [configured]),
      configured,
    );
  });

  it('falls back to built-in provider inference for unknown ids', () => {
    assert.equal(inferProvider('anthropic/claude-sonnet-5'), 'anthropic');
    assert.equal(inferProvider('google/gemini-3.1-pro-preview'), 'google');
    assert.equal(inferProvider('moonshotai/kimi-k2.6'), 'openrouter');
  });

  it('normalizes provider model ids for direct providers', () => {
    assert.equal(
      providerModelId({
        modelId: 'anthropic/claude-opus-4.8',
        displayName: 'Claude',
        description: '',
        provider: 'anthropic',
        supportsTools: true,
        supportsThinking: true,
        supportsVision: true,
        enabled: true,
        sortOrder: 1,
      }),
      'claude-opus-4-8',
    );
    assert.equal(
      providerModelId({
        modelId: 'google/gemini-3.1-pro-preview',
        displayName: 'Gemini',
        description: '',
        provider: 'google',
        supportsTools: true,
        supportsThinking: true,
        supportsVision: true,
        enabled: true,
        sortOrder: 1,
      }),
      'gemini-3.1-pro-preview',
    );
  });

  it('requires base URL and API key for OpenAI-compatible models', () => {
    const config: AiModelConfig = {
      modelId: 'azure/gpt-4.1',
      displayName: 'Azure GPT',
      description: '',
      provider: 'openai-compatible',
      baseUrl: '',
      apiKey: '',
      supportsTools: true,
      supportsThinking: false,
      supportsVision: true,
      enabled: true,
      sortOrder: 1,
    };

    assert.throws(() => validateModelConfig(config), /missing base URL/);
    assert.throws(
      () =>
        validateModelConfig({ ...config, baseUrl: 'https://example.com/v1' }),
      /missing API key/,
    );
  });

  it('builds OpenAI-compatible models through the configured provider', () => {
    const calls: string[] = [];
    const config: AiModelConfig = {
      modelId: 'qwen-max',
      displayName: 'Qwen Max',
      description: '',
      provider: 'openai-compatible',
      baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
      apiKey: 'dashscope-key',
      supportsTools: true,
      supportsThinking: false,
      supportsVision: true,
      enabled: true,
      sortOrder: 1,
    };

    const built = buildConfiguredChatModel({
      config,
      thinking: false,
      thinkingBudget: 1000,
      anthropicProviderOptions: () => undefined,
      googleProviderOptions: () => ({}),
      providers: {
        anthropic: () => (() => ({ provider: 'anthropic' })) as never,
        google: () => (() => ({ provider: 'google' })) as never,
        openrouter: () =>
          ({ chat: () => ({ provider: 'openrouter' }) }) as never,
        openAICompatible: (providerConfig) =>
          ((modelId: string) => {
            calls.push(`${providerConfig.baseUrl}:${modelId}`);
            return { provider: 'openai-compatible' };
          }) as never,
      },
    });

    assert.equal(built.provider, 'openai-compatible');
    assert.deepEqual(calls, [
      'https://dashscope.aliyuncs.com/compatible-mode/v1:qwen-max',
    ]);
  });
});
