'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useDailyMoods } from '@/hooks/useDailyMoods';
import { useEmotionalStates } from '@/hooks/useEmotionalStates';
import { useAppointments } from '@/hooks/useAppointments';
import { apiClient } from '@/lib/apiClient';
import { apiRoutes } from '@/lib/apiRoutes';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { UserRole } from '@/lib/types';

const MOOD_OPTIONS = [
  { value: 1, label: '😢 Muy Triste', color: 'bg-red-100 text-red-700' },
  { value: 2, label: '😞 Triste', color: 'bg-orange-100 text-orange-700' },
  { value: 3, label: '😐 Neutral', color: 'bg-gray-100 text-gray-700' },
  { value: 4, label: '🙂 Bien', color: 'bg-yellow-100 text-yellow-700' },
  { value: 5, label: '😊 Feliz', color: 'bg-green-100 text-green-700' },
  { value: 6, label: '😄 Muy Feliz', color: 'bg-emerald-100 text-emerald-700' },
  { value: 7, label: '🤩 Excelente', color: 'bg-blue-100 text-blue-700' },
  { value: 8, label: '🌟 Perfecto', color: 'bg-purple-100 text-purple-700' },
];

const EMOTION_OPTIONS = [
  'Alegría', 'Tristeza', 'Ansiedad', 'Calma', 'Estrés', 'Energía', 'Frustración', 'Gratitud', 'Miedo', 'Esperanza'
];

export default function PatientHomePage() {
  const { user } = useAuth();
  const { createDailyMood, isLoading: moodLoading } = useDailyMoods();
  const { create, isLoading: emotionLoading } = useEmotionalStates();
  const { appointments, fetchAppointments, isLoading: appointmentsLoading } = useAppointments();

  const [todayMood, setTodayMood] = useState<number | null>(null);
  const [moodNote, setMoodNote] = useState('');
  const [selectedEmotion, setSelectedEmotion] = useState('');
  const [emotionValue, setEmotionValue] = useState(5);
  const [stressLevel, setStressLevel] = useState(5);
  const [meditationDuration, setMeditationDuration] = useState(0);
  const [wellbeingData, setWellbeingData] = useState({
    energy: 5,
    concentration: 5,
    satisfaction: 5,
    sleepHours: 8,
  });
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role === UserRole.PATIENT) {
      fetchAppointments();
    }
  }, [fetchAppointments, user]);

  const handleSaveMood = async () => {
    if (!todayMood || !user?.id) {
      setError('Por favor selecciona tu estado de ánimo');
      return;
    }

    try {
      setError(null);
      await createDailyMood({
        patientId: user.id,
        mood: todayMood,
        date: new Date().toISOString().split('T')[0],
        note: moodNote || undefined,
      });
      setSuccess('Estado de ánimo guardado correctamente');
      setMoodNote('');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Error al guardar estado de ánimo');
    }
  };

  const handleSaveEmotion = async () => {
    if (!selectedEmotion || !user?.id) {
      setError('Por favor selecciona una emoción');
      return;
    }

    try {
      setError(null);
      await create({
        patientId: user.id,
        date: new Date().toISOString().split('T')[0],
        emotionalState1: selectedEmotion,
        value: emotionValue,
      });
      setSuccess('Emoción registrada correctamente');
      setSelectedEmotion('');
      setEmotionValue(5);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Error al registrar emoción');
    }
  };

  const handleSaveStress = async () => {
    if (!user?.id) return;

    try {
      setError(null);
      const now = new Date();
      const timeOfDay = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      await apiClient.post(apiRoutes.stressLevelsByTime.create(), {
        patientId: user.id,
        stressLevel: stressLevel,
        timeOfDay: timeOfDay,
        date: now.toISOString().split('T')[0],
      });
      setSuccess('Nivel de estrés registrado correctamente');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Error al registrar nivel de estrés');
    }
  };

  const handleSaveMeditation = async () => {
    if (!user?.id || meditationDuration <= 0) {
      setError('Por favor ingresa la duración de la meditación');
      return;
    }

    try {
      setError(null);
      await apiClient.post(apiRoutes.meditationSessions.create(), {
        patientId: user.id,
        duration: meditationDuration,
        date: new Date().toISOString().split('T')[0],
      });
      setSuccess('Sesión de meditación registrada correctamente');
      setMeditationDuration(0);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Error al registrar meditación');
    }
  };

  const handleSaveWellbeing = async () => {
    if (!user?.id) return;

    try {
      setError(null);
      await apiClient.post(apiRoutes.mentalWellbeingMetrics.create(), {
        patientId: user.id,
        stressLevel: stressLevel,
        energyLevel: wellbeingData.energy,
        concentrationLevel: wellbeingData.concentration,
        satisfactionLevel: wellbeingData.satisfaction,
        sleepDuration: wellbeingData.sleepHours,
        sleepQuality: 5, // Valor por defecto
        date: new Date().toISOString().split('T')[0],
      });
      setSuccess('Métricas de bienestar guardadas correctamente');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Error al guardar métricas');
    }
  };

  const todayAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.appointmentDate);
    const today = new Date();
    return aptDate.toDateString() === today.toDateString();
  });

  if (appointmentsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#1E1E1E] mb-2">
          Hola, {user?.firstName || user?.email?.split('@')[0] || 'Usuario'} 👋
        </h1>
        <p className="text-[#6B7280]">
          Registra tu bienestar de hoy
        </p>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Estado de Ánimo */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Mi Estado de Ánimo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {MOOD_OPTIONS.map((mood) => (
                <button
                  key={mood.value}
                  onClick={() => setTodayMood(mood.value)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    todayMood === mood.value
                      ? 'border-[#57D2B1] bg-[#E6F9F4]'
                      : 'border-[#E5E7EB] hover:border-[#57D2B1]'
                  }`}
                >
                  <div className="text-center">
                    <div className="text-2xl mb-1">{mood.label.split(' ')[0]}</div>
                    <div className="text-xs text-[#6B7280]">{mood.label.split(' ').slice(1).join(' ')}</div>
                  </div>
                </button>
              ))}
            </div>
            <Input
              label="Nota (opcional)"
              placeholder="¿Cómo te sientes hoy?"
              value={moodNote}
              onChange={(e) => setMoodNote(e.target.value)}
            />
            <Button onClick={handleSaveMood} isLoading={moodLoading} className="w-full">
              Guardar Estado de Ánimo
            </Button>
          </CardContent>
        </Card>

        {/* Emociones */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Mis Emociones</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Emoción</label>
              <select
                className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
                value={selectedEmotion}
                onChange={(e) => setSelectedEmotion(e.target.value)}
              >
                <option value="">Seleccionar emoción</option>
                {EMOTION_OPTIONS.map(emotion => (
                  <option key={emotion} value={emotion}>{emotion}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1E1E1E] mb-2">
                Intensidad: {emotionValue}/10
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={emotionValue}
                onChange={(e) => setEmotionValue(parseInt(e.target.value))}
                className="w-full"
              />
            </div>
            <Button onClick={handleSaveEmotion} isLoading={emotionLoading} className="w-full">
              Registrar Emoción
            </Button>
          </CardContent>
        </Card>

        {/* Niveles de Estrés */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Niveles de Estrés</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1E1E1E] mb-2">
                Nivel de Estrés: {stressLevel}/10
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={stressLevel}
                onChange={(e) => setStressLevel(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-[#6B7280] mt-1">
                <span>Bajo</span>
                <span>Alto</span>
              </div>
            </div>
            <Button onClick={handleSaveStress} className="w-full">
              Registrar Estrés
            </Button>
          </CardContent>
        </Card>

        {/* Meditación */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Meditación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Duración (minutos)"
              type="number"
              min="1"
              value={meditationDuration || ''}
              onChange={(e) => setMeditationDuration(parseInt(e.target.value) || 0)}
              placeholder="Ej: 15"
            />
            <Button onClick={handleSaveMeditation} className="w-full">
              Registrar Sesión
            </Button>
          </CardContent>
        </Card>

        {/* Métricas de Bienestar */}
        <Card variant="elevated" className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Métricas de Bienestar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
              <div>
                <label className="block text-sm font-medium text-[#1E1E1E] mb-2">
                  Energía: {wellbeingData.energy}/10
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={wellbeingData.energy}
                  onChange={(e) => setWellbeingData({ ...wellbeingData, energy: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1E1E1E] mb-2">
                  Concentración: {wellbeingData.concentration}/10
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={wellbeingData.concentration}
                  onChange={(e) => setWellbeingData({ ...wellbeingData, concentration: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1E1E1E] mb-2">
                  Satisfacción: {wellbeingData.satisfaction}/10
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={wellbeingData.satisfaction}
                  onChange={(e) => setWellbeingData({ ...wellbeingData, satisfaction: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1E1E1E] mb-2">
                  Horas de Sueño: {wellbeingData.sleepHours}h
                </label>
                <input
                  type="range"
                  min="0"
                  max="12"
                  value={wellbeingData.sleepHours}
                  onChange={(e) => setWellbeingData({ ...wellbeingData, sleepHours: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>
            <Button onClick={handleSaveWellbeing} className="w-full">
              Guardar Métricas
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Citas de Hoy */}
      {todayAppointments.length > 0 && (
        <Card variant="elevated" className="mt-6">
          <CardHeader>
            <CardTitle>Mis Citas de Hoy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todayAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="p-4 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB]"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-[#1E1E1E]">
                        {new Date(appointment.appointmentDate).toLocaleTimeString('es-ES', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      {appointment.notes && (
                        <p className="text-sm text-[#6B7280] mt-1">{appointment.notes}</p>
                      )}
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      appointment.status === 'confirmed'
                        ? 'bg-[#E6F9F4] text-[#57D2B1]'
                        : 'bg-[#FEE2E2] text-[#EF4444]'
                    }`}>
                      {appointment.status || 'Pendiente'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
