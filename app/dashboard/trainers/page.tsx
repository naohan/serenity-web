'use client';

import { useEffect, useState } from 'react';
import { useTrainers } from '@/hooks/useTrainers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import type { Trainer } from '@/lib/types';

export default function TrainersPage() {
  const { user } = useAuth();
  const {
    items: trainers,
    isLoading,
    error,
    fetchAll: fetchTrainers,
    create: createTrainer,
    update: updateTrainer,
    remove: deleteTrainer,
    clearError,
  } = useTrainers();

  const [showForm, setShowForm] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);
  const [formData, setFormData] = useState({
    userId: '',
    certification: '',
    specialization: '',
    yearsOfExperience: '',
    bio: '',
  });

  useEffect(() => {
    fetchTrainers();
  }, [fetchTrainers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const trainerData = {
        userId: formData.userId ? parseInt(formData.userId) : undefined,
        certification: formData.certification || undefined,
        specialization: formData.specialization || undefined,
        yearsOfExperience: formData.yearsOfExperience ? parseInt(formData.yearsOfExperience) : undefined,
        bio: formData.bio || undefined,
      };

      if (editingTrainer) {
        await updateTrainer(editingTrainer.id, trainerData);
      } else {
        await createTrainer(trainerData);
      }
      setShowForm(false);
      setEditingTrainer(null);
      resetForm();
      fetchTrainers();
    } catch (err) {
      console.error('Error al guardar entrenador:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      userId: '',
      certification: '',
      specialization: '',
      yearsOfExperience: '',
      bio: '',
    });
  };

  const handleEdit = (trainer: Trainer) => {
    setEditingTrainer(trainer);
    setFormData({
      userId: trainer.userId?.toString() || '',
      certification: trainer.certification || '',
      specialization: trainer.specialization || '',
      yearsOfExperience: trainer.yearsOfExperience?.toString() || '',
      bio: trainer.bio || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (trainer: Trainer) => {
    if (confirm(`¿Estás seguro de eliminar al entrenador #${trainer.id}?`)) {
      try {
        await deleteTrainer(trainer.id);
        fetchTrainers();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  const canModify = user?.role === UserRole.ADMIN;

  if (isLoading && !trainers.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">Entrenadores</h1>
        {canModify && (
          <Button onClick={() => { setShowForm(!showForm); setEditingTrainer(null); resetForm(); }}>
            {showForm ? 'Cancelar' : 'Nuevo Entrenador'}
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="error" className="mb-6" onClose={clearError}>
          {error}
        </Alert>
      )}

      {showForm && canModify && (
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <CardTitle>{editingTrainer ? 'Editar Entrenador' : 'Nuevo Entrenador'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="User ID"
                  type="number"
                  value={formData.userId}
                  onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                />
                <Input
                  label="Certificación"
                  value={formData.certification}
                  onChange={(e) => setFormData({ ...formData, certification: e.target.value })}
                />
                <Input
                  label="Especialización"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                />
                <Input
                  label="Años de Experiencia"
                  type="number"
                  value={formData.yearsOfExperience}
                  onChange={(e) => setFormData({ ...formData, yearsOfExperience: e.target.value })}
                />
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Biografía</label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1] focus:border-[#57D2B1] text-[#1E1E1E] placeholder:text-[#9CA3AF]"
                    placeholder="Biografía del entrenador..."
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" isLoading={isLoading}>
                  {editingTrainer ? 'Actualizar' : 'Crear'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingTrainer(null); resetForm(); }}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Total Entrenadores</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{trainers.length}</p>
          </CardContent>
        </Card>
      </div>

      {trainers.length === 0 && !isLoading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280]">No hay entrenadores registrados aún.</p>
            {canModify && (
              <Button variant="outline" className="mt-4" onClick={() => setShowForm(true)}>
                Crear Primer Entrenador
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trainers.map((trainer) => (
            <Card key={trainer.id} variant="elevated">
              <CardHeader>
                <CardTitle>Entrenador #{trainer.id}</CardTitle>
              </CardHeader>
              <CardContent>
                {trainer.certification && (
                  <p className="text-sm text-[#6B7280] mb-2">
                    <span className="font-medium">Certificación:</span> {trainer.certification}
                  </p>
                )}
                {trainer.specialization && (
                  <p className="text-sm text-[#6B7280] mb-2">
                    <span className="font-medium">Especialización:</span> {trainer.specialization}
                  </p>
                )}
                {trainer.yearsOfExperience && (
                  <p className="text-sm text-[#6B7280] mb-2">
                    <span className="font-medium">Experiencia:</span> {trainer.yearsOfExperience} años
                  </p>
                )}
                {trainer.bio && (
                  <p className="text-sm text-[#6B7280] mb-4 line-clamp-3">{trainer.bio}</p>
                )}
                {canModify && (
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(trainer)}>
                      Editar
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(trainer)}>
                      Eliminar
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

