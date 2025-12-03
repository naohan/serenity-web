'use client';

import { useEffect, useState } from 'react';
import { useDailyMoods } from '@/hooks/useDailyMoods';
import { usePatients } from '@/hooks/usePatients';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import type { DailyMood } from '@/lib/types';

// Mapeo de estados de ánimo a valores numéricos (sbyte: -128 a 127)
const MOOD_OPTIONS = [
  { value: '😊 Feliz', emoji: '😊', label: 'Feliz', moodValue: 1 },
  { value: '😌 Tranquilo', emoji: '😌', label: 'Tranquilo', moodValue: 2 },
  { value: '😢 Triste', emoji: '😢', label: 'Triste', moodValue: 3 },
  { value: '😰 Ansioso', emoji: '😰', label: 'Ansioso', moodValue: 4 },
  { value: '😴 Cansado', emoji: '😴', label: 'Cansado', moodValue: 5 },
  { value: '😡 Enojado', emoji: '😡', label: 'Enojado', moodValue: 6 },
  { value: '😎 Relajado', emoji: '😎', label: 'Relajado', moodValue: 7 },
  { value: '🤔 Pensativo', emoji: '🤔', label: 'Pensativo', moodValue: 8 },
];

export default function MoodPage() {
  const { user } = useAuth();
  const {
    dailyMoods,
    isLoading,
    error,
    fetchDailyMoods,
    createDailyMood,
    updateDailyMood,
    deleteDailyMood,
    clearError,
  } = useDailyMoods();
  const { patients, fetchPatients } = usePatients();

  const [showForm, setShowForm] = useState(false);
  const [editingMood, setEditingMood] = useState<DailyMood | null>(null);
  const [formData, setFormData] = useState({
    mood: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);

  useEffect(() => {
    fetchDailyMoods();
    if (user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) {
      fetchPatients();
    } else if (user?.role === UserRole.PATIENT) {
      // Para pacientes, buscar su propio registro de paciente
      fetchPatients().then(() => {
        // El backend debería filtrar automáticamente, pero por si acaso buscamos por userId
        const patient = patients.find(p => p.userId === user.id);
        if (patient) {
          setSelectedPatientId(patient.id);
        }
      });
    }
  }, [fetchDailyMoods, fetchPatients, user]);

  // Obtener patientId: para pacientes usar el suyo, para psicólogos/admin seleccionar
  const getPatientId = (): number | null => {
    if (user?.role === UserRole.PATIENT) {
      const patient = patients.find(p => p.userId === user.id);
      return patient?.id || null;
    }
    return selectedPatientId;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const patientId = getPatientId();
    if (!patientId) {
      alert('No se pudo identificar el paciente. Por favor, asegúrate de tener un perfil de paciente asociado.');
      return;
    }

    const selectedMood = MOOD_OPTIONS.find(m => m.value === formData.mood);
    if (!selectedMood) {
      alert('Por favor selecciona un estado de ánimo');
      return;
    }

    try {
      // El backend espera: PatientId, Date (DateOnly), Mood (sbyte), Note (string?)
      const moodData = {
        patientId: patientId,
        date: formData.date, // El backend convertirá a DateOnly
        mood: selectedMood.moodValue as number, // sbyte: número del 1 al 8
        note: formData.notes || undefined, // Nota en singular, no notes
      };

      if (editingMood) {
        await updateDailyMood(editingMood.id, moodData);
      } else {
        await createDailyMood(moodData);
      }
      setShowForm(false);
      setEditingMood(null);
      resetForm();
      fetchDailyMoods();
    } catch (err: any) {
      const errorMessage = err?.message || err?.response?.data?.message || 'Error al guardar estado de ánimo';
      console.error('Error al guardar estado de ánimo:', err);
      alert(errorMessage);
    }
  };

  const resetForm = () => {
    setFormData({
      mood: '',
      date: new Date().toISOString().split('T')[0],
      notes: '',
    });
  };

  const handleEdit = (mood: DailyMood) => {
    setEditingMood(mood);
    // El backend devuelve mood como número, necesitamos convertirlo a string para el formulario
    const moodValue = typeof mood.mood === 'number' ? mood.mood : (typeof mood.mood === 'string' ? parseInt(mood.mood) : 0);
    const moodOption = MOOD_OPTIONS.find(m => m.moodValue === moodValue);
    setFormData({
      mood: moodOption?.value || moodValue.toString(),
      date: mood.date.split('T')[0],
      notes: mood.note || mood.notes || '', // Usar note (backend) o notes (legacy)
    });
    if (mood.patientId) {
      setSelectedPatientId(mood.patientId);
    }
    setShowForm(true);
  };

  const handleDelete = async (mood: DailyMood) => {
    if (confirm('¿Estás seguro de eliminar este registro?')) {
      try {
        await deleteDailyMood(mood.id);
        fetchDailyMoods();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  // Obtener el mood de hoy
  const today = new Date().toISOString().split('T')[0];
  const todayMood = dailyMoods.find(m => m.date.startsWith(today));

  // Ordenar por fecha (más recientes primero)
  const sortedMoods = [...dailyMoods].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  if (isLoading && !dailyMoods.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">Mi Estado de Ánimo</h1>
        <Button onClick={() => { setShowForm(!showForm); setEditingMood(null); resetForm(); }}>
          {showForm ? 'Cancelar' : todayMood ? 'Actualizar Hoy' : 'Registrar Hoy'}
        </Button>
      </div>

      {error && (
        <Alert variant="error" className="mb-6" onClose={clearError}>
          {error}
        </Alert>
      )}

      {/* Estado de Ánimo de Hoy */}
      {todayMood && !showForm && (
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <CardTitle>Estado de Ánimo de Hoy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-6">
              <div className="w-24 h-24 rounded-full bg-[#E6F9F4] flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">
                  {(() => {
                    const moodValue = typeof todayMood.mood === 'number' ? todayMood.mood : (typeof todayMood.mood === 'string' ? parseInt(todayMood.mood) : 0);
                    return MOOD_OPTIONS.find(m => m.moodValue === moodValue)?.emoji || '😊';
                  })()}
                </span>
              </div>
              <p className="text-2xl font-semibold text-[#1E1E1E] mb-2">
                {(() => {
                  const moodValue = typeof todayMood.mood === 'number' ? todayMood.mood : (typeof todayMood.mood === 'string' ? parseInt(todayMood.mood) : 0);
                  return MOOD_OPTIONS.find(m => m.moodValue === moodValue)?.value || `Estado ${moodValue}`;
                })()}
              </p>
              {(todayMood.note || todayMood.notes) && (
                <p className="text-[#6B7280] text-sm">{todayMood.note || todayMood.notes}</p>
              )}
              <div className="mt-4">
                <Button variant="outline" onClick={() => handleEdit(todayMood)}>
                  Editar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Formulario */}
      {showForm && (
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <CardTitle>{editingMood ? 'Editar Estado de Ánimo' : 'Registrar Estado de Ánimo'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {(user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) && (
                <div>
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Paciente *</label>
                  <select
                    className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
                    value={selectedPatientId || ''}
                    onChange={(e) => setSelectedPatientId(e.target.value ? parseInt(e.target.value) : null)}
                    required
                  >
                    <option value="">Seleccionar paciente</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>Paciente #{p.id}</option>
                    ))}
                  </select>
                </div>
              )}

              <Input
                label="Fecha"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Estado de Ánimo *</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {MOOD_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, mood: option.value })}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        formData.mood === option.value
                          ? 'border-[#57D2B1] bg-[#E6F9F4]'
                          : 'border-[#E5E7EB] hover:border-[#57D2B1]'
                      }`}
                    >
                      <div className="text-3xl mb-2">{option.emoji}</div>
                      <div className="text-sm font-medium">{option.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Notas (opcional)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="¿Qué te hace sentir así?"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1] focus:border-[#57D2B1] text-[#1E1E1E] placeholder:text-[#9CA3AF]"
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" isLoading={isLoading} disabled={!formData.mood}>
                  {editingMood ? 'Actualizar' : 'Guardar'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingMood(null); resetForm(); }}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Historial */}
      <div>
        <h2 className="text-2xl font-semibold text-[#1E1E1E] mb-4">Historial</h2>
        {sortedMoods.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-[#6B7280]">
              No hay registros de estado de ánimo
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedMoods.map((mood) => (
              <Card key={mood.id} variant="elevated">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-4xl">
                      {(() => {
                        const moodValue = typeof mood.mood === 'number' ? mood.mood : (typeof mood.mood === 'string' ? parseInt(mood.mood) : 0);
                        return MOOD_OPTIONS.find(m => m.moodValue === moodValue)?.emoji || '😊';
                      })()}
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-[#6B7280]">
                        {new Date(mood.date).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <h3 className="font-semibold text-[#1E1E1E] mb-2">
                    {(() => {
                      const moodValue = typeof mood.mood === 'number' ? mood.mood : (typeof mood.mood === 'string' ? parseInt(mood.mood) : 0);
                      return MOOD_OPTIONS.find(m => m.moodValue === moodValue)?.value || `Estado ${moodValue}`;
                    })()}
                  </h3>
                  {(mood.note || mood.notes) && (
                    <p className="text-sm text-[#6B7280] mb-4">{mood.note || mood.notes}</p>
                  )}
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(mood)}>
                      Editar
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(mood)}>
                      Eliminar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

