'use client';

import { useEffect, useState } from 'react';
import { useGenericCRUD } from '@/hooks/useGenericCRUD';
import { apiRoutes } from '@/lib/apiRoutes';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import type { MentalWellbeingMetric } from '@/lib/types';

export default function WellbeingMetricsPage() {
  const {
    items: metrics,
    isLoading,
    error,
    fetchAll: fetchMetrics,
    create: createMetric,
    update: updateMetric,
    remove: deleteMetric,
    clearError,
  } = useGenericCRUD<MentalWellbeingMetric>({
    baseRoute: apiRoutes.mentalWellbeingMetrics,
    resourceName: 'métrica de bienestar',
  });

  const [showForm, setShowForm] = useState(false);
  const [editingMetric, setEditingMetric] = useState<MentalWellbeingMetric | null>(null);
  const [formData, setFormData] = useState({
    metricType: '',
    value: '50',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const metricData = {
        metricType: formData.metricType,
        value: parseInt(formData.value),
        date: formData.date,
      };

      if (editingMetric) {
        await updateMetric(editingMetric.id, metricData);
      } else {
        await createMetric(metricData);
      }
      setShowForm(false);
      setEditingMetric(null);
      resetForm();
      fetchMetrics();
    } catch (err) {
      console.error('Error al guardar métrica:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      metricType: '',
      value: '50',
      date: new Date().toISOString().split('T')[0],
    });
  };

  const handleEdit = (metric: MentalWellbeingMetric) => {
    setEditingMetric(metric);
    setFormData({
      metricType: metric.metricType,
      value: metric.value.toString(),
      date: metric.date.split('T')[0],
    });
    setShowForm(true);
  };

  const handleDelete = async (metric: MentalWellbeingMetric) => {
    if (confirm('¿Estás seguro de eliminar esta métrica?')) {
      try {
        await deleteMetric(metric.id);
        fetchMetrics();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  const sortedMetrics = [...metrics].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  // Tipos de métricas de bienestar según el backend
  const metricTypes = [
    'stressLevel',
    'energyLevel',
    'concentrationLevel',
    'satisfactionLevel',
    'sleepDuration',
    'sleepQuality',
  ];

  // Agrupar por tipo
  const metricsByType = sortedMetrics.reduce((acc, metric) => {
    if (!acc[metric.metricType]) acc[metric.metricType] = [];
    acc[metric.metricType].push(metric);
    return acc;
  }, {} as Record<string, MentalWellbeingMetric[]>);

  if (isLoading && !metrics.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">Métricas de Bienestar Mental</h1>
        <Button onClick={() => { setShowForm(!showForm); setEditingMetric(null); resetForm(); }}>
          {showForm ? 'Cancelar' : 'Nueva Métrica'}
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
            <CardTitle>{editingMetric ? 'Editar Métrica' : 'Nueva Métrica de Bienestar'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Tipo de Métrica *</label>
                  <select
                    className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
                    value={formData.metricType}
                    onChange={(e) => setFormData({ ...formData, metricType: e.target.value })}
                    required
                  >
                    <option value="">Seleccionar tipo</option>
                    <option value="stressLevel">Nivel de Estrés</option>
                    <option value="energyLevel">Nivel de Energía</option>
                    <option value="concentrationLevel">Nivel de Concentración</option>
                    <option value="satisfactionLevel">Nivel de Satisfacción</option>
                    <option value="sleepDuration">Duración del Sueño (horas)</option>
                    <option value="sleepQuality">Calidad del Sueño</option>
                  </select>
                </div>
                <Input
                  label="Fecha"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">
                    Valor: {formData.value}
                    {formData.metricType === 'sleepDuration' ? ' horas' : '/10'}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max={formData.metricType === 'sleepDuration' ? '24' : '10'}
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    className="w-full"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" isLoading={isLoading}>
                  {editingMetric ? 'Actualizar' : 'Guardar'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingMetric(null); resetForm(); }}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {sortedMetrics.length === 0 && !isLoading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280]">No hay métricas registradas.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(metricsByType).map(([type, typeMetrics]) => (
            <Card key={type} variant="elevated">
              <CardHeader>
                <CardTitle>
                  {type === 'stressLevel' ? 'Nivel de Estrés' :
                   type === 'energyLevel' ? 'Nivel de Energía' :
                   type === 'concentrationLevel' ? 'Nivel de Concentración' :
                   type === 'satisfactionLevel' ? 'Nivel de Satisfacción' :
                   type === 'sleepDuration' ? 'Duración del Sueño' :
                   type === 'sleepQuality' ? 'Calidad del Sueño' : type}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {typeMetrics.map((metric) => (
                    <div key={metric.id} className="p-4 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB]">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-[#6B7280]">
                          {new Date(metric.date).toLocaleDateString('es-ES')}
                        </span>
                        <span className="text-xl font-bold text-[#57D2B1]">
                          {metric.value}{type === 'sleepDuration' ? 'h' : '/10'}
                        </span>
                      </div>
                      <div className="w-full bg-[#E5E7EB] rounded-full h-2">
                        <div
                          className="bg-[#57D2B1] h-2 rounded-full"
                          style={{ width: `${(metric.value / (type === 'sleepDuration' ? 24 : 10)) * 100}%` }}
                        />
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(metric)}>
                          Editar
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(metric)}>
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

