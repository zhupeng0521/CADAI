import type { Model } from './types.ts';

export type AiModelProvider =
  'anthropic' | 'google' | 'openrouter' | 'openai-compatible';

export type AiModelConfig = {
  id?: string;
  modelId: Model;
  displayName: string;
  description: string;
  provider: AiModelProvider;
  baseUrl?: string | null;
  apiKey?: string | null;
  supportsTools: boolean;
  supportsThinking: boolean;
  supportsVision: boolean;
  enabled: boolean;
  sortOrder: number;
};

export const DEFAULT_PARAMETRIC_MODEL_ID = 'google/gemini-3.1-pro-preview';

export const BUILT_IN_PARAMETRIC_MODELS: AiModelConfig[] = [
  {
    modelId: DEFAULT_PARAMETRIC_MODEL_ID,
    displayName: 'Gemini 3.1 Pro',
    description: 'Latest Google model with excellent multi-modal capabilities',
    provider: 'google',
    supportsTools: true,
    supportsThinking: true,
    supportsVision: true,
    enabled: true,
    sortOrder: 10,
  },
  {
    modelId: 'anthropic/claude-fable-5',
    displayName: 'Claude Fable 5',
    description: 'Most capable Anthropic model; best reasoning at highest cost',
    provider: 'anthropic',
    supportsTools: true,
    supportsThinking: true,
    supportsVision: true,
    enabled: true,
    sortOrder: 20,
  },
  {
    modelId: 'anthropic/claude-opus-4.8',
    displayName: 'Claude Opus 4.8',
    description: 'Powerful Anthropic model for complex reasoning',
    provider: 'anthropic',
    supportsTools: true,
    supportsThinking: true,
    supportsVision: true,
    enabled: true,
    sortOrder: 30,
  },
  {
    modelId: 'anthropic/claude-sonnet-5',
    displayName: 'Claude Sonnet 5',
    description: 'Frontier Anthropic model balancing speed and reasoning',
    provider: 'anthropic',
    supportsTools: true,
    supportsThinking: true,
    supportsVision: true,
    enabled: true,
    sortOrder: 40,
  },
  {
    modelId: 'openai/gpt-5.5',
    displayName: 'GPT-5.5',
    description: 'Latest OpenAI model for reliable CAD generation',
    provider: 'openrouter',
    supportsTools: true,
    supportsThinking: true,
    supportsVision: true,
    enabled: true,
    sortOrder: 50,
  },
  {
    modelId: 'z-ai/glm-5.2',
    displayName: 'GLM 5.2',
    description: 'Z.AI model with strong agentic coding and reasoning',
    provider: 'openrouter',
    supportsTools: true,
    supportsThinking: true,
    supportsVision: false,
    enabled: true,
    sortOrder: 60,
  },
];

export type AiModelConfigRow = {
  id: string;
  model_id: string;
  display_name: string;
  description: string | null;
  provider: AiModelProvider;
  base_url: string | null;
  api_key?: string | null;
  supports_tools: boolean;
  supports_thinking: boolean;
  supports_vision: boolean;
  enabled: boolean;
  sort_order: number;
};

export function normalizeModelConfigRow(row: AiModelConfigRow): AiModelConfig {
  return {
    id: row.id,
    modelId: row.model_id,
    displayName: row.display_name,
    description: row.description ?? '',
    provider: row.provider,
    baseUrl: row.base_url,
    apiKey: row.api_key,
    supportsTools: row.supports_tools,
    supportsThinking: row.supports_thinking,
    supportsVision: row.supports_vision,
    enabled: row.enabled,
    sortOrder: row.sort_order,
  };
}

export function sortModelConfigs(configs: AiModelConfig[]): AiModelConfig[] {
  return [...configs].sort(
    (a, b) =>
      a.sortOrder - b.sortOrder || a.displayName.localeCompare(b.displayName),
  );
}

export function enabledModelConfigs(configs: AiModelConfig[]): AiModelConfig[] {
  return sortModelConfigs(configs.filter((config) => config.enabled));
}
