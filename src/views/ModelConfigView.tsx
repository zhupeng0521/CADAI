import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  useDeleteModelConfig,
  useModelConfigs,
  useSaveModelConfig,
} from '@/services/modelConfigService';
import type { AiModelConfig, AiModelProvider } from '@shared/modelConfig';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

const emptyConfig = (): AiModelConfig => ({
  modelId: '',
  displayName: '',
  description: '',
  provider: 'openai-compatible',
  baseUrl: '',
  apiKey: '',
  supportsTools: true,
  supportsThinking: false,
  supportsVision: true,
  enabled: true,
  sortOrder: 100,
});

const providers: AiModelProvider[] = [
  'openai-compatible',
  'openrouter',
  'anthropic',
  'google',
];

export function ModelConfigView() {
  const { data: configs = [], isLoading } = useModelConfigs();
  const saveModel = useSaveModelConfig();
  const deleteModel = useDeleteModelConfig();
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const selectedConfig = useMemo(
    () => configs.find((config) => config.modelId === selectedModelId),
    [configs, selectedModelId],
  );
  const [draft, setDraft] = useState<AiModelConfig>(emptyConfig);

  const startCreate = () => {
    setSelectedModelId('');
    setDraft(emptyConfig());
  };

  const startEdit = (config: AiModelConfig) => {
    setSelectedModelId(config.modelId);
    setDraft(config);
  };

  const updateDraft = <K extends keyof AiModelConfig>(
    key: K,
    value: AiModelConfig[K],
  ) => setDraft((current) => ({ ...current, [key]: value }));

  const save = () => {
    if (!draft.modelId.trim() || !draft.displayName.trim()) return;
    saveModel.mutate(draft, {
      onSuccess: (saved) => {
        setSelectedModelId(saved.modelId);
        setDraft(saved);
      },
    });
  };

  return (
    <div className="h-full overflow-auto bg-adam-bg-secondary-dark p-6 text-adam-text-primary">
      <div className="mx-auto flex max-w-6xl gap-6">
        <aside className="w-80 shrink-0">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold">Model Configs</h1>
            <Button size="icon" variant="ghost" onClick={startCreate}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="space-y-2">
            {isLoading && (
              <div className="text-sm text-adam-text-secondary">Loading...</div>
            )}
            {configs.map((config) => (
              <button
                key={config.modelId}
                type="button"
                onClick={() => startEdit(config)}
                className={`w-full rounded-lg border p-3 text-left transition-colors ${
                  selectedConfig?.modelId === config.modelId
                    ? 'border-adam-blue bg-adam-blue/10'
                    : 'border-adam-neutral-700 bg-adam-background-1 hover:bg-adam-neutral-800'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-medium">
                    {config.displayName}
                  </span>
                  <span className="text-xs text-adam-text-secondary">
                    {config.enabled ? 'Enabled' : 'Off'}
                  </span>
                </div>
                <div className="mt-1 truncate text-xs text-adam-text-secondary">
                  {config.provider} · {config.modelId}
                </div>
              </button>
            ))}
          </div>
        </aside>

        <main className="min-w-0 flex-1 rounded-lg border border-adam-neutral-700 bg-adam-background-1 p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                {selectedModelId ? 'Edit Model' : 'New Model'}
              </h2>
              <p className="mt-1 text-sm text-adam-text-secondary">
                Add OpenAI-compatible providers such as Qwen Bailian or Azure
                OpenAI.
              </p>
            </div>
            <div className="flex gap-2">
              {selectedModelId && (
                <Button
                  variant="ghost"
                  onClick={() =>
                    deleteModel.mutate(selectedModelId, {
                      onSuccess: startCreate,
                    })
                  }
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              )}
              <Button onClick={save} disabled={saveModel.isPending}>
                <Save className="mr-2 h-4 w-4" />
                Save
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Display name">
              <Input
                value={draft.displayName}
                onChange={(event) =>
                  updateDraft('displayName', event.target.value)
                }
              />
            </Field>
            <Field label="Model ID">
              <Input
                value={draft.modelId}
                onChange={(event) => updateDraft('modelId', event.target.value)}
                placeholder="qwen-max or azure deployment name"
              />
            </Field>
            <Field label="Provider">
              <Select
                value={draft.provider}
                onValueChange={(value) =>
                  updateDraft('provider', value as AiModelProvider)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {providers.map((provider) => (
                    <SelectItem key={provider} value={provider}>
                      {provider}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Sort order">
              <Input
                type="number"
                value={draft.sortOrder}
                onChange={(event) =>
                  updateDraft('sortOrder', Number(event.target.value))
                }
              />
            </Field>
            <Field label="Base URL">
              <Input
                value={draft.baseUrl ?? ''}
                onChange={(event) => updateDraft('baseUrl', event.target.value)}
                placeholder="https://.../v1"
              />
            </Field>
            <Field label="API key">
              <Input
                type="password"
                value={draft.apiKey ?? ''}
                onChange={(event) => updateDraft('apiKey', event.target.value)}
              />
            </Field>
            <Field label="Description">
              <Input
                value={draft.description}
                onChange={(event) =>
                  updateDraft('description', event.target.value)
                }
              />
            </Field>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
            <Toggle
              label="Enabled"
              checked={draft.enabled}
              onCheckedChange={(checked) => updateDraft('enabled', checked)}
            />
            <Toggle
              label="Supports tools"
              checked={draft.supportsTools}
              onCheckedChange={(checked) =>
                updateDraft('supportsTools', checked)
              }
            />
            <Toggle
              label="Supports vision"
              checked={draft.supportsVision}
              onCheckedChange={(checked) =>
                updateDraft('supportsVision', checked)
              }
            />
            <Toggle
              label="Supports thinking"
              checked={draft.supportsThinking}
              onCheckedChange={(checked) =>
                updateDraft('supportsThinking', checked)
              }
            />
          </div>
        </main>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function Toggle({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between rounded-lg border border-adam-neutral-700 p-3">
      <span className="text-sm">{label}</span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </label>
  );
}
