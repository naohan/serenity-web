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
import type { Prescription } from '@/lib/types';

export default function PrescriptionsPage() {
  const { user } = useAuth();
  const {
    items: prescriptions,
    isLoading,
    error,
    fetchAll: fetchPrescriptions,
    create: createPrescription,
    update: updatePrescription,
    remove: deletePrescription,
    clearError,
  } = useGenericCRUD<Prescription>({
    baseRoute: apiRoutes.prescriptions,
    resourceName: 'prescripción',
  });

  const { patients, fetchPatients } = usePatients();
  const [showForm, setShowForm] = useState(false);
  const [editingPrescription, setEditingPrescription] = useState<Prescription | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    patientId: '',
    medication: '',
    dosage: '',
    instructions: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
  });

  useEffect(() => {
    fetchPrescriptions();
    if (user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) {
      fetchPatients();
    }
  }, [fetchPrescriptions, fetchPatients, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const prescriptionData = {
        patientId: parseInt(formData.patientId),
        medication: formData.medication,
        dosage: formData.dosage || undefined,
        instructions: formData.instructions || undefined,
        startDate: formData.startDate,
        endDate: formData.endDate || undefined,
      };

      if (editingPrescription) {
        await updatePrescription(editingPrescription.id, prescriptionData);
      } else {
        await createPrescription(prescriptionData);
      }
      setShowForm(false);
      setEditingPrescription(null);
      resetForm();
      fetchPrescriptions();
    } catch (err) {
      console.error('Error al guardar prescripción:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      medication: '',
      dosage: '',
      instructions: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
    });
  };

  const handleEdit = (prescription: Prescription) => {
    setEditingPrescription(prescription);
    setFormData({
      patientId: prescription.patientId.toString(),
      medication: prescription.medication,
      dosage: prescription.dosage || '',
      instructions: prescription.instructions || '',
      startDate: prescription.startDate.split('T')[0],
      endDate: prescription.endDate?.split('T')[0] || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (prescription: Prescription) => {
    if (confirm('¿Estás seguro de eliminar esta prescripción?')) {
      try {
        await deletePrescription(prescription.id);
        fetchPrescriptions();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  const canModify = user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN;

  // Filtrar prescripciones según búsqueda y paciente seleccionado
  const filteredPrescriptions = prescriptions.filter(prescription => {
    // Filtro por paciente
    if (selectedPatient && prescription.patientId !== selectedPatient) {
      return false;
    }
    // Filtro por búsqueda
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        (prescription.medication || '').toLowerCase().includes(searchLower) ||
        (prescription.dosage || '').toLowerCase().includes(searchLower) ||
        (prescription.instructions || '').toLowerCase().includes(searchLower) ||
        prescription.patientId.toString().includes(searchLower)
      );
    }
    return true;
  });

  // Filtrar prescripciones activas
  const activePrescriptions = filteredPrescriptions.filter(p => {
    if (!p.endDate) return true;
    return new Date(p.endDate) >= new Date();
  });

  const sortedPrescriptions = [...filteredPrescriptions].sort((a, b) => 
    new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  );

  if (isLoading && !prescriptions.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">Prescripciones</h1>
        {canModify && (
          <Button onClick={() => { setShowForm(!showForm); setEditingPrescription(null); resetForm(); }}>
            {showForm ? 'Cancelar' : 'Nueva Prescripción'}
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="error" className="mb-6" onClose={clearError}>
          {error}
        </Alert>
      )}

      {/* Filtros y búsqueda */}
      <Card variant="elevated" className="mb-6">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Buscar"
              placeholder="Buscar por medicamento, dosis o instrucciones..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {(user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) && (
              <div>
                <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Filtrar por Paciente</label>
                <select
                  className="w-full px-4 py-2 border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
                  value={selectedPatient || ''}
                  onChange={(e) => setSelectedPatient(e.target.value ? parseInt(e.target.value) : null)}
                >
                  <option value="">Todos los pacientes</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name || `Paciente #${p.id}`}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {showForm && canModify && (
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <CardTitle>{editingPrescription ? 'Editar Prescripción' : 'Nueva Prescripción'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Paciente *</label>
                  <select
                    className="w-full px-4 py-2 border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
                    value={formData.patientId}
                    onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                    required
                  >
                    <option value="">Seleccionar paciente</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name || `Paciente #${p.id}`}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Medicamento *"
                  value={formData.medication}
                  onChange={(e) => setFormData({ ...formData, medication: e.target.value })}
                  required
                />
                <Input
                  label="Dosis"
                  value={formData.dosage}
                  onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                  placeholder="Ej: 10mg, 1 tableta..."
                />
                <Input
                  label="Fecha de Inicio *"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  required
                />
                <Input
                  label="Fecha de Fin"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Instrucciones</label>
                  <textarea
                    value={formData.instructions}
                    onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1] focus:border-[#57D2B1] text-[#1E1E1E] placeholder:text-[#9CA3AF]"
                    placeholder="Instrucciones de uso..."
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" isLoading={isLoading}>
                  {editingPrescription ? 'Actualizar' : 'Guardar'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingPrescription(null); resetForm(); }}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Total Prescripciones</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{prescriptions.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Prescripciones Activas</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{activePrescriptions.length}</p>
          </CardContent>
        </Card>
      </div>

      {sortedPrescriptions.length === 0 && !isLoading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280]">No hay prescripciones registradas.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sortedPrescriptions.map((prescription) => {
            const isActive = !prescription.endDate || new Date(prescription.endDate) >= new Date();
            return (
              <Card key={prescription.id} variant="elevated" className={isActive ? 'border-l-4 border-l-[#57D2B1]' : ''}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{prescription.medication}</span>
                    <span className={`text-xs px-3 py-1 rounded-full ${isActive ? 'bg-[#E6F9F4] text-[#57D2B1]' : 'bg-[#F3F4F6] text-[#6B7280]'}`}>
                      {isActive ? 'Activa' : 'Finalizada'}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-[#6B7280] mb-1">Paciente</p>
                      <p className="font-medium text-[#1E1E1E]">#{prescription.patientId}</p>
                    </div>
                    {prescription.dosage && (
                      <div>
                        <p className="text-sm text-[#6B7280] mb-1">Dosis</p>
                        <p className="font-medium text-[#1E1E1E]">{prescription.dosage}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-[#6B7280] mb-1">Fecha de Inicio</p>
                      <p className="font-medium text-[#1E1E1E]">
                        {new Date(prescription.startDate).toLocaleDateString('es-ES')}
                      </p>
                    </div>
                    {prescription.endDate && (
                      <div>
                        <p className="text-sm text-[#6B7280] mb-1">Fecha de Fin</p>
                        <p className="font-medium text-[#1E1E1E]">
                          {new Date(prescription.endDate).toLocaleDateString('es-ES')}
                        </p>
                      </div>
                    )}
                  </div>
                  {prescription.instructions && (
                    <div className="mb-4">
                      <p className="text-sm text-[#6B7280] mb-1">Instrucciones</p>
                      <p className="text-[#1E1E1E]">{prescription.instructions}</p>
                    </div>
                  )}
                  {canModify && (
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(prescription)}>
                        Editar
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(prescription)}>
                        Eliminar
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

