'use client';

import { useEffect, useState } from 'react';
import { useGenericCRUD } from '@/hooks/useGenericCRUD';
import { apiRoutes } from '@/lib/apiRoutes';
import { usePatients } from '@/hooks/usePatients';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import type { EmotionalState } from '@/lib/types';

// Opciones de emociones comunes
const EMOTION_OPTIONS = [
  'Alegría', 'Tristeza', 'Miedo', 'Ira', 'Sorpresa', 'Asco',
  'Ansiedad', 'Calma', 'Euforia', 'Melancolía', 'Nerviosismo', 'Serenidad',
  'Frustración', 'Esperanza', 'Desánimo', 'Motivación', 'Preocupación', 'Tranquilidad'
];

export default function EmotionsPage() {
  const { user } = useAuth();
  const {
    items: emotionalStates,
    isLoading,
    error,
    fetchAll: fetchEmotionalStates,
    create: createEmotionalState,
    update: updateEmotionalState,
    remove: deleteEmotionalState,
    clearError,
  } = useGenericCRUD<EmotionalState>({
    baseRoute: apiRoutes.emotionalStates,
    resourceName: 'estado emocional',
  });
  const { patients, fetchPatients } = usePatients();

  const [showForm, setShowForm] = useState(false);
  const [editingState, setEditingState] = useState<EmotionalState | null>(null);
  const [formData, setFormData] = useState({
    emotionalState1: '',
    value: '5',
    date: new Date().toISOString().split('T')[0],
  });
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);

  useEffect(() => {
    fetchEmotionalStates();
    if (user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) {
      fetchPatients();
    } else if (user?.role === UserRole.PATIENT) {
      fetchPatients().then(() => {
        const patient = patients.find(p => p.userId === user.id);
        if (patient) {
          setSelectedPatientId(patient.id);
        }
      });
    }
  }, [fetchEmotionalStates, fetchPatients, user]);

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

    if (!formData.emotionalState1) {
      alert('Por favor selecciona o ingresa una emoción');
      return;
    }

    try {
      // El backend espera: PatientId, Date (DateOnly), EmotionalState1 (string?), Value (decimal?)
      const stateData = {
        patientId: patientId,
        date: formData.date,
        emotionalState1: formData.emotionalState1 || undefined,
        value: parseFloat(formData.value) || undefined,
      };

      if (editingState) {
        await updateEmotionalState(editingState.id, stateData);
      } else {
        await createEmotionalState(stateData);
      }
      setShowForm(false);
      setEditingState(null);
      resetForm();
      fetchEmotionalStates();
    } catch (err: any) {
      const errorMessage = err?.message || err?.response?.data?.message || 'Error al guardar estado emocional';
      console.error('Error al guardar estado emocional:', err);
      alert(errorMessage);
    }
  };

  const resetForm = () => {
    setFormData({
      emotionalState1: '',
      value: '5',
      date: new Date().toISOString().split('T')[0],
    });
  };

  const handleEdit = (state: EmotionalState) => {
    setEditingState(state);
    setFormData({
      emotionalState1: state.emotionalState1 || state.state || '',
      value: (state.value || state.intensity || 5).toString(),
      date: state.date?.split('T')[0] || state.timestamp?.split('T')[0] || new Date().toISOString().split('T')[0],
    });
    if (state.patientId) {
      setSelectedPatientId(state.patientId);
    }
    setShowForm(true);
  };

  const handleDelete = async (state: EmotionalState) => {
    if (confirm('¿Estás seguro de eliminar este registro?')) {
      try {
        await deleteEmotionalState(state.id);
        fetchEmotionalStates();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  const sortedStates = [...emotionalStates].sort((a, b) => {
    const dateA = a.date || a.timestamp || '';
    const dateB = b.date || b.timestamp || '';
    return new Date(dateB).getTime() - new Date(dateA).getTime();
  });

  if (isLoading && !emotionalStates.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#1E1E1E]">Mis Emociones</h1>
          <p className="text-[#6B7280] mt-1">
            Registra emociones específicas con su intensidad (diferente del estado de ánimo general)
          </p>
        </div>
        <Button onClick={() => { setShowForm(!showForm); setEditingState(null); resetForm(); }}>
          {showForm ? 'Cancelar' : 'Registrar Emoción'}
        </Button>
      </div>

      {error && (
        <Alert variant="error" className="mb-6" onClose={clearError}>
          {error}
        </Alert>
      )}

      {showForm && (
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <CardTitle>{editingState ? 'Editar Emoción' : 'Registrar Nueva Emoción'}</CardTitle>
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
                <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Emoción *</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-2">
                  {EMOTION_OPTIONS.map((emotion) => (
                    <button
                      key={emotion}
                      type="button"
                      onClick={() => setFormData({ ...formData, emotionalState1: emotion })}
                      className={`px-3 py-2 rounded-lg border text-sm transition-all ${
                        formData.emotionalState1 === emotion
                          ? 'border-[#57D2B1] bg-[#E6F9F4] text-[#57D2B1] font-medium'
                          : 'border-[#E5E7EB] hover:border-[#57D2B1] text-[#6B7280]'
                      }`}
                    >
                      {emotion}
                    </button>
                  ))}
                </div>
                <Input
                  value={formData.emotionalState1}
                  onChange={(e) => setFormData({ ...formData, emotionalState1: e.target.value })}
                  placeholder="O escribe una emoción personalizada..."
                  className="mt-2"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1E1E1E] mb-2">
                  Intensidad/Valor: {formData.value}/10
                </label>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="0.1"
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  className="w-full"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" isLoading={isLoading}>
                  {editingState ? 'Actualizar' : 'Guardar'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingState(null); resetForm(); }}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {sortedStates.length === 0 && !isLoading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280]">No hay registros de estados emocionales.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedStates.map((state) => (
            <Card key={state.id} variant="elevated">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-semibold text-[#1E1E1E] text-lg">
                    {state.emotionalState1 || state.state || 'Emoción'}
                  </h3>
                  <span className="text-sm text-[#6B7280]">
                    {new Date(state.date || state.timestamp || '').toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                {(state.value || state.intensity) && (
                  <div className="mb-4">
                    <div className="flex justify-between text-sm text-[#6B7280] mb-1">
                      <span>Intensidad/Valor</span>
                      <span>{(state.value || state.intensity || 0).toFixed(1)}/10</span>
                    </div>
                    <div className="w-full bg-[#E5E7EB] rounded-full h-2">
                      <div
                        className="bg-[#57D2B1] h-2 rounded-full"
                        style={{ width: `${((state.value || state.intensity || 0) / 10) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(state)}>
                    Editar
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(state)}>
                    Eliminar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

