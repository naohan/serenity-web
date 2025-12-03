'use client';

import { useEffect, useState } from 'react';
import { useGenericCRUD } from '@/hooks/useGenericCRUD';
import { apiRoutes } from '@/lib/apiRoutes';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import type { MeditationSession } from '@/lib/types';

export default function MeditationPage() {
  const {
    items: sessions,
    isLoading,
    error,
    fetchAll: fetchSessions,
    create: createSession,
    update: updateSession,
    remove: deleteSession,
    clearError,
  } = useGenericCRUD<MeditationSession>({
    baseRoute: apiRoutes.meditationSessions,
    resourceName: 'sesión de meditación',
  });

  const [showForm, setShowForm] = useState(false);
  const [editingSession, setEditingSession] = useState<MeditationSession | null>(null);
  const [formData, setFormData] = useState({
    duration: '10',
    sessionType: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const sessionData = {
        duration: parseInt(formData.duration),
        sessionType: formData.sessionType || undefined,
        date: formData.date,
        notes: formData.notes || undefined,
      };

      if (editingSession) {
        await updateSession(editingSession.id, sessionData);
      } else {
        await createSession(sessionData);
      }
      setShowForm(false);
      setEditingSession(null);
      resetForm();
      fetchSessions();
    } catch (err) {
      console.error('Error al guardar sesión:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      duration: '10',
      sessionType: '',
      date: new Date().toISOString().split('T')[0],
      notes: '',
    });
  };

  const handleEdit = (session: MeditationSession) => {
    setEditingSession(session);
    setFormData({
      duration: session.duration.toString(),
      sessionType: session.sessionType || '',
      date: session.date.split('T')[0],
      notes: session.notes || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (session: MeditationSession) => {
    if (confirm('¿Estás seguro de eliminar esta sesión?')) {
      try {
        await deleteSession(session.id);
        fetchSessions();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  const sortedSessions = [...sessions].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const totalMinutes = sessions.reduce((sum, s) => sum + s.duration, 0);
  const totalSessions = sessions.length;
  const averageDuration = totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0;

  if (isLoading && !sessions.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">Sesiones de Meditación</h1>
        <Button onClick={() => { setShowForm(!showForm); setEditingSession(null); resetForm(); }}>
          {showForm ? 'Cancelar' : 'Nueva Sesión'}
        </Button>
      </div>

      {error && (
        <Alert variant="error" className="mb-6" onClose={clearError}>
          {error}
        </Alert>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Total Sesiones</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{totalSessions}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Tiempo Total</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{totalMinutes} min</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Duración Promedio</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{averageDuration} min</p>
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <CardTitle>{editingSession ? 'Editar Sesión' : 'Nueva Sesión de Meditación'}</CardTitle>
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
                  label="Duración (minutos)"
                  type="number"
                  min="1"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  required
                />
                <Input
                  label="Tipo de Sesión"
                  value={formData.sessionType}
                  onChange={(e) => setFormData({ ...formData, sessionType: e.target.value })}
                  placeholder="Ej: Mindfulness, Respiración, Guiada..."
                  className="md:col-span-2"
                />
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Notas (opcional)</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1] focus:border-[#57D2B1] text-[#1E1E1E] placeholder:text-[#9CA3AF]"
                    placeholder="¿Cómo te sentiste durante la meditación?"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" isLoading={isLoading}>
                  {editingSession ? 'Actualizar' : 'Guardar'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingSession(null); resetForm(); }}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {sortedSessions.length === 0 && !isLoading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280] mb-4">No hay sesiones de meditación registradas.</p>
            <Button onClick={() => setShowForm(true)}>Crear Primera Sesión</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedSessions.map((session) => (
            <Card key={session.id} variant="elevated">
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  <span>{session.sessionType || 'Meditación'}</span>
                  <span className="text-sm font-normal text-[#6B7280]">
                    {new Date(session.date).toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <p className="text-2xl font-bold text-[#1E1E1E]">{session.duration} min</p>
                  <p className="text-sm text-[#6B7280]">Duración</p>
                </div>
                {session.notes && (
                  <p className="text-sm text-[#6B7280] mb-4 line-clamp-3">{session.notes}</p>
                )}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(session)}>
                    Editar
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(session)}>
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

