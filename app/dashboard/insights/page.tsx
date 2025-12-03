'use client';

import { useEffect, useState } from 'react';
import { useAI } from '@/hooks/useAI';
import { usePatients } from '@/hooks/usePatients';
import { useGenericCRUD } from '@/hooks/useGenericCRUD';
import { apiRoutes } from '@/lib/apiRoutes';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import type { InsightAndRecommendation } from '@/lib/types';

export default function InsightsPage() {
  const { user } = useAuth();
  const { patients, fetchPatients } = usePatients();
  const {
    isLoading: aiLoading,
    error: aiError,
    generateInsights,
    getInsights,
    clearError: clearAIError,
  } = useAI();

  const {
    items: insights,
    isLoading: insightsLoading,
    error: insightsError,
    fetchAll: fetchInsights,
    clearError: clearInsightsError,
  } = useGenericCRUD<InsightAndRecommendation>({
    baseRoute: apiRoutes.insightsAndRecommendations,
    resourceName: 'insight',
  });

  const [selectedPatient, setSelectedPatient] = useState<number | null>(null);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });
  const [generatedInsights, setGeneratedInsights] = useState<any>(null);

  useEffect(() => {
    fetchInsights();
    if (user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) {
      fetchPatients();
    }
  }, [fetchInsights, fetchPatients, user]);

  const handleGenerateInsights = async () => {
    if (!selectedPatient) {
      alert('Por favor selecciona un paciente');
      return;
    }

    try {
      const result = await generateInsights(
        selectedPatient,
        dateRange.startDate && dateRange.endDate ? dateRange : undefined
      );
      setGeneratedInsights(result);
      fetchInsights(); // Refrescar lista de insights
    } catch (err) {
      console.error('Error al generar insights:', err);
    }
  };

  // Filtrar insights según el rol
  const filteredInsights = insights.filter(insight => {
    if (user?.role === UserRole.PATIENT) {
      return true; // Los pacientes ven sus propios insights
    }
    if (selectedPatient) {
      return insight.patientId === selectedPatient;
    }
    return true;
  });

  const sortedInsights = [...filteredInsights].sort((a, b) => 
    new Date(b.createdAt || b.date || 0).getTime() - new Date(a.createdAt || a.date || 0).getTime()
  );

  const isLoading = aiLoading || insightsLoading;
  const error = aiError || insightsError;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">Insights y Recomendaciones</h1>
        {(user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) && (
          <Button onClick={handleGenerateInsights} isLoading={aiLoading} disabled={!selectedPatient}>
            Generar Insights con IA
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="error" className="mb-6" onClose={() => { clearAIError(); clearInsightsError(); }}>
          {error}
        </Alert>
      )}

      {/* Panel de generación (solo para psicólogos/admin) */}
      {(user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) && (
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <CardTitle>Generar Nuevos Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Paciente *</label>
                <select
                  className="w-full px-4 py-2 border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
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
            </div>
          </CardContent>
        </Card>
      )}

      {/* Insights generados recientemente */}
      {generatedInsights && (
        <Card variant="elevated" className="mb-6 border-2 border-[#57D2B1]">
          <CardHeader>
            <CardTitle className="text-[#57D2B1]">✨ Insights Generados</CardTitle>
          </CardHeader>
          <CardContent>
            {generatedInsights.insights && (
              <div className="mb-4">
                <h3 className="font-semibold text-[#1E1E1E] mb-2">Insights:</h3>
                <p className="text-[#6B7280] whitespace-pre-wrap">{generatedInsights.insights}</p>
              </div>
            )}
            {generatedInsights.recommendations && (
              <div>
                <h3 className="font-semibold text-[#1E1E1E] mb-2">Recomendaciones:</h3>
                <p className="text-[#6B7280] whitespace-pre-wrap">{generatedInsights.recommendations}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Lista de insights */}
      <div>
        <h2 className="text-2xl font-semibold text-[#1E1E1E] mb-4">Insights Guardados</h2>
        {sortedInsights.length === 0 && !isLoading ? (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-[#6B7280]">No hay insights disponibles aún.</p>
              {(user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) && (
                <p className="text-sm text-[#6B7280] mt-2">
                  Genera insights usando IA para ver recomendaciones personalizadas.
                </p>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {sortedInsights.map((insight) => (
              <Card key={insight.id} variant="elevated">
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{insight.title || `Insight #${insight.id}`}</span>
                    <span className="text-sm font-normal text-[#6B7280]">
                      {new Date(insight.createdAt || insight.date || Date.now()).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {insight.priority && (
                    <div className="mb-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        insight.priority === 'Alta' 
                          ? 'bg-[#FEE2E2] text-[#EF4444]'
                          : insight.priority === 'Media'
                          ? 'bg-[#FEF3C7] text-[#F59E0B]'
                          : 'bg-[#E6F9F4] text-[#57D2B1]'
                      }`}>
                        Prioridad: {insight.priority}
                      </span>
                      {insight.type && (
                        <span className="ml-2 px-3 py-1 rounded-full text-xs font-medium bg-[#DBEAFE] text-[#3A86FF]">
                          {insight.type}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="mb-4">
                    <h3 className="font-semibold text-[#1E1E1E] mb-2">💡 Descripción:</h3>
                    <p className="text-[#6B7280] whitespace-pre-wrap">
                      {insight.description || insight.insight || 'Sin descripción disponible'}
                    </p>
                  </div>
                  {insight.recommendation && (
                    <div>
                      <h3 className="font-semibold text-[#1E1E1E] mb-2">💊 Recomendación:</h3>
                      <p className="text-[#6B7280] whitespace-pre-wrap">{insight.recommendation}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

