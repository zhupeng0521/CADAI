import { supabase } from '@/lib/supabase';
import type { ModelConfig } from '@/types/misc';
import {
  BUILT_IN_PARAMETRIC_MODELS,
  enabledModelConfigs,
  normalizeModelConfigRow,
  sortModelConfigs,
  type AiModelConfig,
  type AiModelConfigRow,
} from '@shared/modelConfig';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const QUERY_KEY = ['ai-model-configs'];

function toSelectorConfig(config: AiModelConfig): ModelConfig {
  return {
    id: config.modelId,
    name: config.displayName,
    description: config.description,
    provider: config.provider,
    supportsTools: config.supportsTools,
    supportsThinking: config.supportsThinking,
    supportsVision: config.supportsVision,
    disabled: !config.enabled,
  };
}

export async function fetchModelConfigs(): Promise<AiModelConfig[]> {
  const { data, error } = await supabase
    .from('ai_model_configs')
    .select(
      'id, model_id, display_name, description, provider, base_url, api_key, supports_tools, supports_thinking, supports_vision, enabled, sort_order',
    )
    .order('sort_order', { ascending: true })
    .order('display_name', { ascending: true })
    .overrideTypes<AiModelConfigRow[]>();

  if (error) {
    console.warn('Falling back to built-in model configs:', error.message);
    return BUILT_IN_PARAMETRIC_MODELS;
  }

  if (!data || data.length === 0) {
    return BUILT_IN_PARAMETRIC_MODELS;
  }

  return sortModelConfigs(data.map(normalizeModelConfigRow));
}

export function useModelConfigs() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: fetchModelConfigs,
    initialData: BUILT_IN_PARAMETRIC_MODELS,
  });
}

export function useParametricModelSelectorConfigs(): ModelConfig[] {
  const { data = BUILT_IN_PARAMETRIC_MODELS } = useModelConfigs();
  return enabledModelConfigs(data).map(toSelectorConfig);
}

export function useSaveModelConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (config: AiModelConfig) => {
      const payload = {
        model_id: config.modelId,
        display_name: config.displayName,
        description: config.description,
        provider: config.provider,
        base_url: config.baseUrl || null,
        api_key: config.apiKey || null,
        supports_tools: config.supportsTools,
        supports_thinking: config.supportsThinking,
        supports_vision: config.supportsVision,
        enabled: config.enabled,
        sort_order: config.sortOrder,
      };

      const query = supabase
        .from('ai_model_configs')
        .upsert(payload, { onConflict: 'model_id' })
        .select()
        .single();
      const { data, error } = await query.overrideTypes<AiModelConfigRow>();
      if (error) throw error;
      return normalizeModelConfigRow(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useDeleteModelConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (modelId: string) => {
      const { error } = await supabase
        .from('ai_model_configs')
        .delete()
        .eq('model_id', modelId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}
