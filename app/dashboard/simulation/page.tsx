'use client';

import { useState, useEffect } from 'react';
import { usePatients } from '@/hooks/usePatients';
import { apiClient } from '@/lib/apiClient';
import { apiRoutes } from '@/lib/apiRoutes';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';

export default function SimulationPage() {
  const { user } = useAuth();
  const { patients, fetchPatients, isLoading: patientsLoading } = usePatients();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    patientId: '',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  // Solo psicólogos y admin pueden usar simulación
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

  const handleSimulate = async (type: 'stress' | 'wellbeing' | 'meditation' | 'fullDay') => {
    if (!formData.patientId) {
      setError('Por favor selecciona un paciente');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      let endpoint = '';
      let data: any = { patientId: parseInt(formData.patientId) };

      switch (type) {
        case 'stress':
          endpoint = apiRoutes.simulation.stress();
          data.stressLevel = 5; // Nivel medio por defecto
          break;
        case 'wellbeing':
          endpoint = apiRoutes.simulation.wellbeing();
          data.wellbeingScore = 7; // Score medio por defecto
          break;
        case 'meditation':
          endpoint = apiRoutes.simulation.meditation();
          data.duration = 20; // 20 minutos por defecto
          break;
        case 'fullDay':
          endpoint = apiRoutes.simulation.fullDay();
          data.date = formData.date;
          break;
      }

      await apiClient.post(endpoint, data);
      setSuccess(`Simulación de ${type === 'fullDay' ? 'día completo' : type} completada exitosamente`);
    } catch (err: any) {
      setError(err?.message || 'Error al ejecutar simulación');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#1E1E1E] mb-6">Simulación de Datos</h1>

      {error && (
        <Alert variant="error" className="mb-6" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert variant="success" className="mb-6" onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      <Card variant="elevated" className="mb-6">
        <CardHeader>
          <CardTitle>Configuración de Simulación</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Paciente *</label>
                {patientsLoading ? (
                  <div className="flex items-center justify-center py-2">
                    <LoadingSpinner size="sm" />
                  </div>
                ) : (
                  <select
                    className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
                    value={formData.patientId || ''}
                    onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                    required
                  >
                    <option value="">Seleccionar paciente</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name || `Paciente #${p.id}`}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <Input
                label="Fecha (para simulación de día completo)"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Simular Niveles de Estrés</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-[#6B7280] mb-4">
              Genera datos simulados de niveles de estrés durante el día para el paciente seleccionado.
            </p>
            <Button
              onClick={() => handleSimulate('stress')}
              isLoading={isLoading}
              disabled={!formData.patientId}
              fullWidth
            >
              Simular Estrés
            </Button>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Simular Bienestar</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-[#6B7280] mb-4">
              Genera métricas simuladas de bienestar mental para el paciente.
            </p>
            <Button
              onClick={() => handleSimulate('wellbeing')}
              isLoading={isLoading}
              disabled={!formData.patientId}
              fullWidth
            >
              Simular Bienestar
            </Button>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Simular Meditación</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-[#6B7280] mb-4">
              Genera sesiones simuladas de meditación para el paciente.
            </p>
            <Button
              onClick={() => handleSimulate('meditation')}
              isLoading={isLoading}
              disabled={!formData.patientId}
              fullWidth
            >
              Simular Meditación
            </Button>
          </CardContent>
        </Card>

        <Card variant="elevated" className="border-2 border-[#57D2B1]">
          <CardHeader>
            <CardTitle className="text-[#57D2B1]">Simulación de Día Completo</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-[#6B7280] mb-4">
              Genera todos los datos simulados (estrés, bienestar, meditación, estados de ánimo) para un día completo.
            </p>
            <Button
              onClick={() => handleSimulate('fullDay')}
              isLoading={isLoading}
              disabled={!formData.patientId}
              fullWidth
              variant="primary"
            >
              Simular Día Completo
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card variant="elevated" className="mt-6">
        <CardHeader>
          <CardTitle>Información</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-[#6B7280]">
            La simulación genera datos de prueba para facilitar el desarrollo y las pruebas del sistema.
            Estos datos se crean en la base de datos y pueden ser utilizados para generar insights con IA.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

