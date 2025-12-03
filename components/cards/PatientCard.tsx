/**
 * Patient Card component
 */

'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { Patient } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export interface PatientCardProps {
  patient: Patient;
  onView?: (patient: Patient) => void;
  onEdit?: (patient: Patient) => void;
  onDelete?: (patient: Patient) => void;
}

export const PatientCard: React.FC<PatientCardProps> = ({
  patient,
  onView,
  onEdit,
  onDelete,
}) => {
  return (
    <Card variant="elevated" className="hover:shadow-xl transition-shadow duration-200">
      <CardHeader>
        <CardTitle className="text-lg">
          Paciente #{patient.id}
        </CardTitle>
        {patient.dateOfBirth && (
          <p className="text-sm text-[#6B7280]">
            {formatDate(patient.dateOfBirth)}
          </p>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-2 mb-4">
          {patient.phoneNumber && (
            <div className="flex items-center gap-2 text-sm text-[#6B7280]">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              {patient.phoneNumber}
            </div>
          )}
          {patient.gender && (
            <div className="text-sm text-[#6B7280]">
              {patient.gender}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          {onView && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onView(patient)}
              className="flex-1"
            >
              Ver
            </Button>
          )}
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(patient)}
            >
              Editar
            </Button>
          )}
          {onDelete && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => onDelete(patient)}
            >
              Eliminar
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

