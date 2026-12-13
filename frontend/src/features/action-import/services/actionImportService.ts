import type { ActionDraft } from '@/features/climate-actions';
import { apiClient } from '@/services/api/apiClient';

export const actionImportService = {
  extract: (text: string) =>
    apiClient.post<ActionDraft>('/action-drafts', { text }),
};
