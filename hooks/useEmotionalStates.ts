/**
 * Emotional States hook for CRUD operations
 */

'use client';

import { useGenericCRUD } from './useGenericCRUD';
import { apiRoutes } from '@/lib/apiRoutes';
import type { EmotionalState } from '@/lib/types';

export function useEmotionalStates() {
  return useGenericCRUD<EmotionalState>({
    baseRoute: apiRoutes.emotionalStates,
    resourceName: 'estado emocional',
  });
}

