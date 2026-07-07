import { createFileRoute } from '@tanstack/react-router';
import { ModelConfigView } from '@/views/ModelConfigView';

export const Route = createFileRoute('/_layout/_auth/model-configs')({
  component: ModelConfigView,
});
