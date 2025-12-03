'use client';

import { useEffect, useState } from 'react';
import { useGenericCRUD } from '@/hooks/useGenericCRUD';
import { apiRoutes } from '@/lib/apiRoutes';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import type { StressLevelByTime } from '@/lib/types';

export default function StressPage() {
  const {
    items: stressLevels,
    isLoading,
    error,
    fetchAll: fetchStressLevels,
    create: createStressLevel,
    update: updateStressLevel,
    remove: deleteStressLevel,
    clearError,
  } = useGenericCRUD<StressLevelByTime>({
    baseRoute: apiRoutes.stressLevelsByTime,
    resourceName: 'nivel de estrés',
  });

  const [showForm, setShowForm] = useState(false);
  const [editingLevel, setEditingLevel] = useState<StressLevelByTime | null>(null);
  const [formData, setFormData] = useState({
    stressLevel: '5',
    timeOfDay: '',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchStressLevels();
  }, [fetchStressLevels]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const levelData = {
        stressLevel: parseInt(formData.stressLevel),
        timeOfDay: formData.timeOfDay,
        date: formData.date,
      };

      if (editingLevel) {
        await updateStressLevel(editingLevel.id, levelData);
      } else {
        await createStressLevel(levelData);
      }
      setShowForm(false);
      setEditingLevel(null);
      resetForm();
      fetchStressLevels();
    } catch (err) {
      console.error('Error al guardar nivel de estrés:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      stressLevel: '5',
      timeOfDay: '',
      date: new Date().toISOString().split('T')[0],
    });
  };

  const handleEdit = (level: StressLevelByTime) => {
    setEditingLevel(level);
    setFormData({
      stressLevel: level.stressLevel.toString(),
      timeOfDay: level.timeOfDay,
      date: level.date.split('T')[0],
    });
    setShowForm(true);
  };

  const handleDelete = async (level: StressLevelByTime) => {
    if (confirm('¿Estás seguro de eliminar este registro?')) {
      try {
        await deleteStressLevel(level.id);
        fetchStressLevels();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  const sortedLevels = [...stressLevels].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  // Agrupar por fecha
  const levelsByDate = sortedLevels.reduce((acc, level) => {
    const date = level.date.split('T')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(level);
    return acc;
  }, {} as Record<string, StressLevelByTime[]>);

  if (isLoading && !stressLevels.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">Niveles de Estrés</h1>
        <Button onClick={() => { setShowForm(!showForm); setEditingLevel(null); resetForm(); }}>
          {showForm ? 'Cancelar' : 'Registrar Nivel'}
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
            <CardTitle>{editingLevel ? 'Editar Nivel de Estrés' : 'Registrar Nivel de Estrés'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Fecha"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
                <Input
                  label="Hora del Día"
                  value={formData.timeOfDay}
                  onChange={(e) => setFormData({ ...formData, timeOfDay: e.target.value })}
                  placeholder="Ej: Mañana, Tarde, Noche"
                  required
                />
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">
                    Nivel de Estrés: {formData.stressLevel}/10
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={formData.stressLevel}
                    onChange={(e) => setFormData({ ...formData, stressLevel: e.target.value })}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-[#6B7280] mt-1">
                    <span>Bajo</span>
                    <span>Medio</span>
                    <span>Alto</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" isLoading={isLoading}>
                  {editingLevel ? 'Actualizar' : 'Guardar'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingLevel(null); resetForm(); }}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {sortedLevels.length === 0 && !isLoading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280]">No hay registros de niveles de estrés.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(levelsByDate).map(([date, levels]) => (
            <Card key={date} variant="elevated">
              <CardHeader>
                <CardTitle>
                  {new Date(date).toLocaleDateString('es-ES', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {levels.map((level) => (
                    <div key={level.id} className="p-4 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB]">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-[#1E1E1E]">{level.timeOfDay}</span>
                        <span className="text-2xl font-bold text-[#57D2B1]">{level.stressLevel}/10</span>
                      </div>
                      <div className="w-full bg-[#E5E7EB] rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            level.stressLevel <= 3 ? 'bg-green-500' :
                            level.stressLevel <= 6 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${(level.stressLevel / 10) * 100}%` }}
                        />
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(level)}>
                          Editar
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(level)}>
                          Eliminar
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

