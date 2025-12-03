/**
 * Chat Messages hook for CRUD operations
 */

'use client';

import { useGenericCRUD } from './useGenericCRUD';
import { apiRoutes } from '@/lib/apiRoutes';
import type { ChatMessage } from '@/lib/types';

export function useChatMessages() {
  return useGenericCRUD<ChatMessage>({
    baseRoute: apiRoutes.chatMessages,
    resourceName: 'mensaje',
  });
}

