'use client';

import { useEffect, useState } from 'react';
import { useDailyMoods } from '@/hooks/useDailyMoods';
import { usePatients } from '@/hooks/usePatients';
import { usePsychologists } from '@/hooks/usePsychologists';
import { useTrainers } from '@/hooks/useTrainers';
import { useAppointments } from '@/hooks/useAppointments';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import type { DailyMood } from '@/lib/types';

// Mapeo de valores de mood a nombres
const MOOD_NAMES: Record<number, string> = {
  1: 'Feliz',
  2: 'Tranquilo',
  3: 'Triste',
  4: 'Ansioso',
  5: 'Cansado',
  6: 'Enojado',
  7: 'Relajado',
  8: 'Pensativo',
};

export default function AnalyticsPage() {
  const { user } = useAuth();
  const { dailyMoods, fetchDailyMoods, isLoading: moodsLoading } = useDailyMoods();
  const { patients, fetchPatients, isLoading: patientsLoading } = usePatients();
  const { items: psychologists, fetchAll: fetchPsychologists, isLoading: psychologistsLoading } = usePsychologists();
  const { items: trainers, fetchAll: fetchTrainers, isLoading: trainersLoading } = useTrainers();
  const { appointments, fetchAppointments, isLoading: appointmentsLoading } = useAppointments();

  const [selectedPeriod, setSelectedPeriod] = useState<'7' | '30' | '90' | 'all'>('30');

  useEffect(() => {
    if (user?.role === UserRole.ADMIN) {
      fetchDailyMoods();
      fetchPatients();
      fetchPsychologists();
      fetchTrainers();
      fetchAppointments();
    }
  }, [fetchDailyMoods, fetchPatients, fetchPsychologists, fetchTrainers, fetchAppointments, user]);

  // Solo admin puede ver esta página
  if (user?.role !== UserRole.ADMIN) {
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

  if (moodsLoading || patientsLoading || psychologistsLoading || trainersLoading || appointmentsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Filtrar estados de ánimo por período
  const getFilteredMoods = () => {
    if (selectedPeriod === 'all') return dailyMoods;
    const days = parseInt(selectedPeriod);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    return dailyMoods.filter(mood => new Date(mood.date) >= cutoffDate);
  };

  const filteredMoods = getFilteredMoods();

  // Agrupar estados de ánimo por tipo
  const moodDistribution = filteredMoods.reduce((acc, mood) => {
    const moodValue = typeof mood.mood === 'number' ? mood.mood : (typeof mood.mood === 'string' ? parseInt(mood.mood) : 0);
    const moodName = MOOD_NAMES[moodValue] || `Estado ${moodValue}`;
    acc[moodName] = (acc[moodName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const moodEntries = Object.entries(moodDistribution).sort((a, b) => b[1] - a[1]);
  const maxMoodCount = Math.max(...Object.values(moodDistribution), 1);

  // Distribución de pacientes por psicólogo
  const patientsByPsychologist = psychologists.reduce((acc, psychologist) => {
    const patientCount = patients.filter(p => p.psychologistId === psychologist.id).length;
    if (patientCount > 0) {
      acc[psychologist.id] = {
        name: `Psicólogo #${psychologist.id}${psychologist.specialization ? ` - ${psychologist.specialization}` : ''}`,
        count: patientCount,
      };
    }
    return acc;
  }, {} as Record<number, { name: string; count: number }>);

  // También contar pacientes sin psicólogo asignado
  const patientsWithoutPsychologist = patients.filter(p => !p.psychologistId).length;

  const psychologistEntries = Object.entries(patientsByPsychologist)
    .map(([id, data]) => ({ id: parseInt(id), ...data }))
    .sort((a, b) => b.count - a.count);
  
  if (patientsWithoutPsychologist > 0) {
    psychologistEntries.push({
      id: 0,
      name: 'Sin psicólogo asignado',
      count: patientsWithoutPsychologist,
    });
  }
  
  const maxPsychologistCount = Math.max(...psychologistEntries.map(p => p.count), 1);

  // Distribución de pacientes por entrenador
  const patientsByTrainer = trainers.reduce((acc, trainer) => {
    const patientCount = patients.filter(p => p.trainerId === trainer.id).length;
    if (patientCount > 0) {
      acc[trainer.id] = {
        name: `Entrenador #${trainer.id}${trainer.specialization ? ` - ${trainer.specialization}` : ''}`,
        count: patientCount,
      };
    }
    return acc;
  }, {} as Record<number, { name: string; count: number }>);

  // También contar pacientes sin entrenador asignado
  const patientsWithoutTrainer = patients.filter(p => !p.trainerId).length;

  const trainerEntries = Object.entries(patientsByTrainer)
    .map(([id, data]) => ({ id: parseInt(id), ...data }))
    .sort((a, b) => b.count - a.count);
  
  if (patientsWithoutTrainer > 0) {
    trainerEntries.push({
      id: 0,
      name: 'Sin entrenador asignado',
      count: patientsWithoutTrainer,
    });
  }
  
  const maxTrainerCount = Math.max(...trainerEntries.map(t => t.count), 1);

  // Estadísticas generales
  const totalPatients = patients.length;
  const totalPsychologists = psychologists.length;
  const totalTrainers = trainers.length;
  const totalMoods = filteredMoods.length;
  const averageMoodsPerPatient = totalPatients > 0 ? (totalMoods / totalPatients).toFixed(1) : '0';

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">Analytics y Estadísticas</h1>
        <div>
          <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Período</label>
          <select
            className="px-4 py-2 border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as '7' | '30' | '90' | 'all')}
          >
            <option value="7">Últimos 7 días</option>
            <option value="30">Últimos 30 días</option>
            <option value="90">Últimos 90 días</option>
            <option value="all">Todo el tiempo</option>
          </select>
        </div>
      </div>

      {/* Estadísticas Generales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Total Pacientes</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{totalPatients}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Psicólogos</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{totalPsychologists}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Entrenadores</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{totalTrainers}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Estados de Ánimo</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{totalMoods}</p>
            <p className="text-xs text-[#6B7280] mt-1">Promedio: {averageMoodsPerPatient} por paciente</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Gráfico de Estados de Ánimo */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Distribución de Estados de Ánimo</CardTitle>
          </CardHeader>
          <CardContent>
            {moodEntries.length === 0 ? (
              <p className="text-center text-[#6B7280] py-8">No hay datos de estados de ánimo</p>
            ) : (
              <div className="space-y-4">
                {moodEntries.map(([moodName, count]) => {
                  const percentage = (count / maxMoodCount) * 100;
                  return (
                    <div key={moodName} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-[#1E1E1E]">{moodName}</span>
                        <span className="text-sm text-[#6B7280]">{count} registros</span>
                      </div>
                      <div className="w-full bg-[#E5E7EB] rounded-full h-6 relative overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#57D2B1] to-[#3A86FF] h-6 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                          style={{ width: `${percentage}%` }}
                        >
                          <span className="text-xs font-medium text-white">{count}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Gráfico de Pacientes por Psicólogo */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Pacientes por Psicólogo</CardTitle>
          </CardHeader>
          <CardContent>
            {psychologistEntries.length === 0 ? (
              <p className="text-center text-[#6B7280] py-8">No hay psicólogos registrados</p>
            ) : (
              <div className="space-y-4">
                {psychologistEntries.map(({ id, name, count }) => {
                  const percentage = maxPsychologistCount > 0 ? (count / maxPsychologistCount) * 100 : 0;
                  return (
                    <div key={id} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-[#1E1E1E]">{name}</span>
                        <span className="text-sm text-[#6B7280]">{count} pacientes</span>
                      </div>
                      <div className="w-full bg-[#E5E7EB] rounded-full h-6 relative overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#3A86FF] to-[#57D2B1] h-6 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                          style={{ width: `${percentage}%` }}
                        >
                          <span className="text-xs font-medium text-white">{count}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de Pacientes por Entrenador */}
      <Card variant="elevated" className="mb-6">
        <CardHeader>
          <CardTitle>Pacientes por Entrenador</CardTitle>
        </CardHeader>
        <CardContent>
          {trainerEntries.length === 0 ? (
            <p className="text-center text-[#6B7280] py-8">No hay entrenadores registrados</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trainerEntries.map(({ id, name, count }) => {
                const percentage = maxTrainerCount > 0 ? (count / maxTrainerCount) * 100 : 0;
                return (
                  <div key={id} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-[#1E1E1E]">{name}</span>
                      <span className="text-sm text-[#6B7280]">{count} pacientes</span>
                    </div>
                    <div className="w-full bg-[#E5E7EB] rounded-full h-6 relative overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-[#F59E0B] to-[#EF4444] h-6 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                        style={{ width: `${percentage}%` }}
                      >
                        <span className="text-xs font-medium text-white">{count}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Resumen de Distribución */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Resumen Psicólogos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-[#6B7280]">Total de psicólogos: <span className="font-semibold text-[#1E1E1E]">{totalPsychologists}</span></p>
              <p className="text-sm text-[#6B7280]">Total pacientes asignados: <span className="font-semibold text-[#1E1E1E]">{psychologistEntries.reduce((sum, p) => sum + p.count, 0)}</span></p>
              <p className="text-sm text-[#6B7280]">Promedio por psicólogo: <span className="font-semibold text-[#1E1E1E]">{totalPsychologists > 0 ? (psychologistEntries.reduce((sum, p) => sum + p.count, 0) / totalPsychologists).toFixed(1) : '0'}</span></p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Resumen Entrenadores</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-[#6B7280]">Total de entrenadores: <span className="font-semibold text-[#1E1E1E]">{totalTrainers}</span></p>
              <p className="text-sm text-[#6B7280]">Total pacientes asignados: <span className="font-semibold text-[#1E1E1E]">{trainerEntries.reduce((sum, t) => sum + t.count, 0)}</span></p>
              <p className="text-sm text-[#6B7280]">Promedio por entrenador: <span className="font-semibold text-[#1E1E1E]">{totalTrainers > 0 ? (trainerEntries.reduce((sum, t) => sum + t.count, 0) / totalTrainers).toFixed(1) : '0'}</span></p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Resumen Estados de Ánimo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-[#6B7280]">Total registros: <span className="font-semibold text-[#1E1E1E]">{totalMoods}</span></p>
              <p className="text-sm text-[#6B7280]">Estado más común: <span className="font-semibold text-[#1E1E1E]">{moodEntries[0]?.[0] || 'N/A'}</span></p>
              <p className="text-sm text-[#6B7280]">Tipos diferentes: <span className="font-semibold text-[#1E1E1E]">{moodEntries.length}</span></p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

