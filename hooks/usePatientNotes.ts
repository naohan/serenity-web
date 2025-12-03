/**
 * Patient Notes hook for CRUD operations
 */

'use client';

import { useGenericCRUD } from './useGenericCRUD';
import { apiRoutes } from '@/lib/apiRoutes';
import type { PatientNote } from '@/lib/types';

export function usePatientNotes() {
  return useGenericCRUD<PatientNote>({
    baseRoute: apiRoutes.patientNotes,
    resourceName: 'nota',
  });
}

