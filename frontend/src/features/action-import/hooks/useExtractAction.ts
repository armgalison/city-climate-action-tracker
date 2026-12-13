import { useMutation } from '@tanstack/react-query';
import { actionImportService } from '../services/actionImportService';

export function useExtractAction() {
  return useMutation({ mutationFn: actionImportService.extract });
}
