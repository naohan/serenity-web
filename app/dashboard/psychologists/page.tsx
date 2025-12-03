'use client';

import { useEffect, useState } from 'react';
import { usePsychologists } from '@/hooks/usePsychologists';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import type { Psychologist } from '@/lib/types';

export default function PsychologistsPage() {
  const { user } = useAuth();
  const {
    items: psychologists,
    isLoading,
    error,
    fetchAll: fetchPsychologists,
    create: createPsychologist,
    update: updatePsychologist,
    remove: deletePsychologist,
    clearError,
  } = usePsychologists();

  const [showForm, setShowForm] = useState(false);
  const [editingPsychologist, setEditingPsychologist] = useState<Psychologist | null>(null);
  const [formData, setFormData] = useState({
    userId: '',
    licenseNumber: '',
    specialization: '',
    yearsOfExperience: '',
    bio: '',
  });

  useEffect(() => {
    fetchPsychologists();
  }, [fetchPsychologists]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const psychologistData = {
        userId: formData.userId ? parseInt(formData.userId) : undefined,
        licenseNumber: formData.licenseNumber || undefined,
        specialization: formData.specialization || undefined,
        yearsOfExperience: formData.yearsOfExperience ? parseInt(formData.yearsOfExperience) : undefined,
        bio: formData.bio || undefined,
      };

      if (editingPsychologist) {
        await updatePsychologist(editingPsychologist.id, psychologistData);
      } else {
        await createPsychologist(psychologistData);
      }
      setShowForm(false);
      setEditingPsychologist(null);
      resetForm();
      fetchPsychologists();
    } catch (err) {
      console.error('Error al guardar psicólogo:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      userId: '',
      licenseNumber: '',
      specialization: '',
      yearsOfExperience: '',
      bio: '',
    });
  };

  const handleEdit = (psychologist: Psychologist) => {
    setEditingPsychologist(psychologist);
    setFormData({
      userId: psychologist.userId?.toString() || '',
      licenseNumber: psychologist.licenseNumber || '',
      specialization: psychologist.specialization || '',
      yearsOfExperience: psychologist.yearsOfExperience?.toString() || '',
      bio: psychologist.bio || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (psychologist: Psychologist) => {
    if (confirm(`¿Estás seguro de eliminar al psicólogo #${psychologist.id}?`)) {
      try {
        await deletePsychologist(psychologist.id);
        fetchPsychologists();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  const canModify = user?.role === UserRole.ADMIN;

  if (isLoading && !psychologists.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">Psicólogos</h1>
        {canModify && (
          <Button onClick={() => { setShowForm(!showForm); setEditingPsychologist(null); resetForm(); }}>
            {showForm ? 'Cancelar' : 'Nuevo Psicólogo'}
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
            <CardTitle>{editingPsychologist ? 'Editar Psicólogo' : 'Nuevo Psicólogo'}</CardTitle>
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
                  label="Número de Licencia"
                  value={formData.licenseNumber}
                  onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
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
                    placeholder="Biografía del psicólogo..."
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" isLoading={isLoading}>
                  {editingPsychologist ? 'Actualizar' : 'Crear'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingPsychologist(null); resetForm(); }}>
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
            <p className="text-sm text-[#6B7280] mb-1">Total Psicólogos</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{psychologists.length}</p>
          </CardContent>
        </Card>
      </div>

      {psychologists.length === 0 && !isLoading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280]">No hay psicólogos registrados aún.</p>
            {canModify && (
              <Button variant="outline" className="mt-4" onClick={() => setShowForm(true)}>
                Crear Primer Psicólogo
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {psychologists.map((psychologist) => (
            <Card key={psychologist.id} variant="elevated">
              <CardHeader>
                <CardTitle>Psicólogo #{psychologist.id}</CardTitle>
              </CardHeader>
              <CardContent>
                {psychologist.licenseNumber && (
                  <p className="text-sm text-[#6B7280] mb-2">
                    <span className="font-medium">Licencia:</span> {psychologist.licenseNumber}
                  </p>
                )}
                {psychologist.specialization && (
                  <p className="text-sm text-[#6B7280] mb-2">
                    <span className="font-medium">Especialización:</span> {psychologist.specialization}
                  </p>
                )}
                {psychologist.yearsOfExperience && (
                  <p className="text-sm text-[#6B7280] mb-2">
                    <span className="font-medium">Experiencia:</span> {psychologist.yearsOfExperience} años
                  </p>
                )}
                {psychologist.bio && (
                  <p className="text-sm text-[#6B7280] mb-4 line-clamp-3">{psychologist.bio}</p>
                )}
                {canModify && (
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(psychologist)}>
                      Editar
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(psychologist)}>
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

