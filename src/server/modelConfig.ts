import type { JSONValue, LanguageModel } from 'ai';
import type { createAnthropic } from '@ai-sdk/anthropic';
import type { createGoogleGenerativeAI } from '@ai-sdk/google';
import type { createOpenRouter } from '@openrouter/ai-sdk-provider';
import type { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import {
  BUILT_IN_PARAMETRIC_MODELS,
  enabledModelConfigs,
  normalizeModelConfigRow,
  type AiModelConfig,
  type AiModelConfigRow,
  type AiModelProvider,
} from '../../shared/modelConfig.ts';

export type ChatProvider = AiModelProvider;
export type ProviderOptions = Record<string, Record<string, JSONValue>>;

export type AnthropicProvider = ReturnType<typeof createAnthropic>;
export type GoogleProvider = ReturnType<typeof createGoogleGenerativeAI>;
export type OpenRouterProvider = ReturnType<typeof createOpenRouter>;
export type OpenAICompatibleProvider = ReturnType<
  typeof createOpenAICompatible
>;

export type ChatProviders = {
  anthropic: () => AnthropicProvider;
  google: () => GoogleProvider;
  openrouter: () => OpenRouterProvider;
  openAICompatible: (config: AiModelConfig) => OpenAICompatibleProvider;
};

export type BuiltChatModel = {
  model: LanguageModel;
  provider: ChatProvider;
  providerOptions?: ProviderOptions;
  config: AiModelConfig;
};

export function findConfiguredModel(
  modelId: string,
  configuredModels: AiModelConfig[],
): AiModelConfig | undefined {
  return enabledModelConfigs(configuredModels).find(
    (config) => config.modelId === modelId,
  );
}

export function resolveModelConfig(
  modelId: string,
  configuredModels: AiModelConfig[],
): AiModelConfig {
  return (
    findConfiguredModel(modelId, configuredModels) ??
    BUILT_IN_PARAMETRIC_MODELS.find((config) => config.modelId === modelId) ?? {
      modelId,
      displayName: modelId,
      description: '',
      provider: inferProvider(modelId),
      supportsTools: true,
      supportsThinking: false,
      supportsVision: true,
      enabled: true,
      sortOrder: 10_000,
    }
  );
}

export function inferProvider(modelId: string): ChatProvider {
  if (modelId.startsWith('anthropic/')) return 'anthropic';
  if (modelId.startsWith('google/')) return 'google';
  return 'openrouter';
}

export function bareModelId(modelId: string): string {
  const id = modelId.slice(modelId.lastIndexOf('/') + 1);
  return id.replace(/\./g, '-');
}

export function providerModelId(config: AiModelConfig): string {
  if (config.provider === 'anthropic') {
    return config.modelId.slice('anthropic/'.length).replace(/\./g, '-');
  }
  if (config.provider === 'google') {
    return config.modelId.slice('google/'.length);
  }
  return config.modelId;
}

export function validateModelConfig(config: AiModelConfig) {
  if (config.provider === 'openai-compatible') {
    if (!config.baseUrl?.trim()) {
      throw new Error(`Model ${config.modelId} is missing base URL`);
    }
    if (!config.apiKey?.trim()) {
      throw new Error(`Model ${config.modelId} is missing API key`);
    }
  }
}

export function buildConfiguredChatModel({
  config,
  providers,
  thinking,
  thinkingBudget,
  anthropicProviderOptions,
  googleProviderOptions,
}: {
  config: AiModelConfig;
  providers: ChatProviders;
  thinking: boolean;
  thinkingBudget: number;
  anthropicProviderOptions: (
    modelId: string,
    thinkingBudget: number,
  ) => ProviderOptions | undefined;
  googleProviderOptions: () => ProviderOptions;
}): BuiltChatModel {
  validateModelConfig(config);

  if (config.provider === 'openrouter') {
    return {
      config,
      provider: config.provider,
      model: providers.openrouter().chat(config.modelId, {
        ...(thinking ? { reasoning: { max_tokens: thinkingBudget } } : {}),
        usage: { include: true },
      }),
    };
  }

  if (config.provider === 'anthropic') {
    const modelId = providerModelId(config);
    return {
      config,
      provider: config.provider,
      model: providers.anthropic()(modelId),
      providerOptions: thinking
        ? anthropicProviderOptions(modelId, thinkingBudget)
        : undefined,
    };
  }

  if (config.provider === 'google') {
    return {
      config,
      provider: config.provider,
      model: providers.google()(providerModelId(config)),
      providerOptions: googleProviderOptions(),
    };
  }

  return {
    config,
    provider: config.provider,
    model: providers.openAICompatible(config)(providerModelId(config)),
  };
}

export async function loadModelConfigs(supabaseClient: {
  from: (table: 'ai_model_configs') => {
    select: (columns: string) => {
      order: (
        column: string,
        options?: { ascending?: boolean },
      ) => {
        order: (
          column: string,
          options?: { ascending?: boolean },
        ) => PromiseLike<{ data: AiModelConfigRow[] | null; error: unknown }>;
      };
    };
  };
}): Promise<AiModelConfig[]> {
  const { data, error } = await supabaseClient
    .from('ai_model_configs')
    .select(
      'id, model_id, display_name, description, provider, base_url, api_key, supports_tools, supports_thinking, supports_vision, enabled, sort_order',
    )
    .order('sort_order', { ascending: true })
    .order('display_name', { ascending: true });

  if (error || !data) return BUILT_IN_PARAMETRIC_MODELS;
  const enabled = enabledModelConfigs(data.map(normalizeModelConfigRow));
  return enabled.length > 0 ? enabled : BUILT_IN_PARAMETRIC_MODELS;
}
