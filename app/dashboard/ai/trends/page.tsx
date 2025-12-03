'use client';

import { useEffect, useState } from 'react';
import { useAI } from '@/hooks/useAI';
import { usePatients } from '@/hooks/usePatients';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import type { TrendData } from '@/lib/types';

export default function TrendsPage() {
  const { user } = useAuth();
  const { patients, fetchPatients } = usePatients();
  const {
    isLoading,
    error,
    getTrends,
    clearError,
  } = useAI();

  const [selectedPatient, setSelectedPatient] = useState<number | null>(null);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });
  const [trends, setTrends] = useState<TrendData[]>([]);

  useEffect(() => {
    if (user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) {
      fetchPatients();
    }
  }, [fetchPatients, user]);

  const handleAnalyze = async () => {
    if (!selectedPatient) {
      alert('Por favor selecciona un paciente');
      return;
    }

    try {
      const data = await getTrends(
        selectedPatient,
        dateRange.startDate && dateRange.endDate ? dateRange : undefined
      );
      setTrends(data);
    } catch (err) {
      console.error('Error al obtener tendencias:', err);
    }
  };

  // Solo psicólogos y admin pueden ver esta página
  if (user?.role !== UserRole.PSYCHOLOGIST && user?.role !== UserRole.ADMIN) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280]">No tienes permisos para acceder a esta página.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#1E1E1E] mb-6">Análisis de Tendencias</h1>

      {error && (
        <Alert variant="error" className="mb-6" onClose={clearError}>
          {error}
        </Alert>
      )}

      <Card variant="elevated" className="mb-6">
        <CardHeader>
          <CardTitle>Configuración del Análisis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Paciente *</label>
              <select
                className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
                value={selectedPatient || ''}
                onChange={(e) => setSelectedPatient(e.target.value ? parseInt(e.target.value) : null)}
                required
              >
                <option value="">Seleccionar paciente</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>Paciente #{p.id}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Fecha Inicio (opcional)"
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              />
              <Input
                label="Fecha Fin (opcional)"
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              />
            </div>
            <Button onClick={handleAnalyze} isLoading={isLoading} disabled={!selectedPatient}>
              Analizar Tendencias
            </Button>
          </div>
        </CardContent>
      </Card>

      {trends.length > 0 && (
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Resultados del Análisis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {trends.map((trend, index) => (
                <div key={index} className="p-4 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB]">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-[#1E1E1E]">
                      {new Date(trend.date).toLocaleDateString('es-ES')}
                    </span>
                    <span className="text-xl font-bold text-[#57D2B1]">{trend.value}</span>
                  </div>
                  {trend.category && (
                    <p className="text-sm text-[#6B7280]">Categoría: {trend.category}</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {trends.length === 0 && !isLoading && (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280]">
              Selecciona un paciente y haz clic en "Analizar Tendencias" para ver los resultados.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

