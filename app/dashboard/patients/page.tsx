'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePatients } from '@/hooks/usePatients';
import { PatientCard } from '@/components/cards/PatientCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import type { Patient } from '@/lib/types';

export default function PatientsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    patients,
    isLoading,
    error,
    fetchPatients,
    createPatient,
    updatePatient,
    deletePatient,
    clearError,
  } = usePatients();

  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [formData, setFormData] = useState({
    userId: '',
    dateOfBirth: '',
    gender: '',
    phoneNumber: '',
    address: '',
  });

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const patientData = {
        ...formData,
        userId: formData.userId ? parseInt(formData.userId) : undefined,
      };
      
      if (editingPatient) {
        await updatePatient(editingPatient.id, patientData);
      } else {
        await createPatient(patientData);
      }
      setShowForm(false);
      setEditingPatient(null);
      setFormData({
        userId: '',
        dateOfBirth: '',
        gender: '',
        phoneNumber: '',
        address: '',
      });
      fetchPatients();
    } catch (err) {
      console.error('Error al guardar paciente:', err);
    }
  };

  const handleView = (patient: Patient) => {
    router.push(`/dashboard/patients/${patient.id}`);
  };

  const handleEdit = (patient: Patient) => {
    setEditingPatient(patient);
    setFormData({
      userId: patient.userId?.toString() || '',
      dateOfBirth: patient.dateOfBirth || '',
      gender: patient.gender || '',
      phoneNumber: patient.phoneNumber || '',
      address: patient.address || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (patient: Patient) => {
    if (confirm(`¿Estás seguro de eliminar al paciente #${patient.id}?`)) {
      try {
        await deletePatient(patient.id);
        fetchPatients();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  // Verificar permisos para crear/editar/eliminar
  const canModify = user?.role === UserRole.ADMIN || user?.role === UserRole.PSYCHOLOGIST;

  if (isLoading && !patients.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">
          {user?.role === UserRole.PATIENT ? 'Mi Perfil' : 'Pacientes'}
        </h1>
        {canModify && (
          <Button
            onClick={() => {
              setShowForm(!showForm);
              setEditingPatient(null);
              setFormData({
                userId: '',
                dateOfBirth: '',
                gender: '',
                phoneNumber: '',
                address: '',
              });
            }}
          >
            {showForm ? 'Cancelar' : 'Nuevo Paciente'}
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
            <CardTitle>
              {editingPatient ? 'Editar Paciente' : 'Nuevo Paciente'}
            </CardTitle>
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
                  label="Fecha de Nacimiento"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                />
                <Input
                  label="Género"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  placeholder="M, F, Otro"
                />
                <Input
                  label="Teléfono"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                />
                <Input
                  label="Dirección"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="md:col-span-2"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" isLoading={isLoading}>
                  {editingPatient ? 'Actualizar' : 'Crear'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowForm(false);
                    setEditingPatient(null);
                  }}
                >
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
            <p className="text-sm text-[#6B7280] mb-1">Total Pacientes</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{patients.length}</p>
          </CardContent>
        </Card>
      </div>

      {isLoading && patients.length > 0 && (
        <div className="flex justify-center mb-4">
          <LoadingSpinner />
        </div>
      )}

      {patients.length === 0 && !isLoading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280]">No hay pacientes registrados aún.</p>
            {canModify && (
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setShowForm(true)}
              >
                Crear Primer Paciente
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {patients.map((patient) => (
            <PatientCard
              key={patient.id}
              patient={patient}
              onView={handleView}
              onEdit={canModify ? handleEdit : undefined}
              onDelete={canModify ? handleDelete : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

