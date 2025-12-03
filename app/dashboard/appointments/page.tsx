'use client';

import { useEffect, useState } from 'react';
import { useAppointments } from '@/hooks/useAppointments';
import { usePatients } from '@/hooks/usePatients';
import { usePsychologists } from '@/hooks/usePsychologists';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import type { Appointment } from '@/lib/types';

export default function AppointmentsPage() {
  const { user } = useAuth();
  const {
    appointments,
    isLoading,
    error,
    fetchAppointments,
    createAppointment,
    updateAppointment,
    deleteAppointment,
    clearError,
  } = useAppointments();
  const { patients, fetchPatients } = usePatients();
  const { items: psychologists, fetchAll: fetchPsychologists } = usePsychologists();

  const [showForm, setShowForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [formData, setFormData] = useState({
    patientId: '',
    psychologistId: '',
    trainerId: '',
    appointmentDate: '',
    duration: '60',
    status: 'scheduled',
    notes: '',
  });

  useEffect(() => {
    fetchAppointments();
    if (user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) {
      fetchPatients();
      fetchPsychologists();
    } else if (user?.role === UserRole.PATIENT) {
      // Los pacientes solo necesitan cargar sus propios datos
      fetchPatients().then(() => {
        // Obtener el patientId del usuario actual
        const patient = patients.find(p => p.userId === user.id);
        if (patient) {
          setFormData(prev => ({ ...prev, patientId: patient.id.toString() }));
        }
      });
    }
  }, [fetchAppointments, fetchPatients, fetchPsychologists, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Para pacientes, usar su patientId automáticamente
    const patientIdToUse = user?.role === UserRole.PATIENT && currentPatientId
      ? currentPatientId
      : parseInt(formData.patientId);

    if (!patientIdToUse || isNaN(patientIdToUse)) {
      alert('Por favor selecciona un paciente');
      return;
    }

    try {
      const appointmentData = {
        patientId: patientIdToUse,
        psychologistId: formData.psychologistId ? parseInt(formData.psychologistId) : undefined,
        trainerId: formData.trainerId ? parseInt(formData.trainerId) : undefined,
        appointmentDate: formData.appointmentDate,
        duration: parseInt(formData.duration),
        status: formData.status,
        notes: formData.notes || undefined,
      };

      if (editingAppointment) {
        await updateAppointment(editingAppointment.id, appointmentData);
      } else {
        await createAppointment(appointmentData);
      }
      setShowForm(false);
      setEditingAppointment(null);
      resetForm();
      fetchAppointments();
    } catch (err: any) {
      const errorMessage = err?.message || err?.response?.data?.message || 'Error al guardar cita';
      console.error('Error al guardar cita:', err);
      alert(errorMessage);
    }
  };

  const resetForm = () => {
    const defaultPatientId = user?.role === UserRole.PATIENT && currentPatientId
      ? currentPatientId.toString()
      : '';
    
    setFormData({
      patientId: defaultPatientId,
      psychologistId: '',
      trainerId: '',
      appointmentDate: '',
      duration: '60',
      status: 'scheduled',
      notes: '',
    });
  };

  const handleEdit = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setFormData({
      patientId: appointment.patientId.toString(),
      psychologistId: appointment.psychologistId?.toString() || '',
      trainerId: appointment.trainerId?.toString() || '',
      appointmentDate: appointment.appointmentDate.split('T')[0] + 'T' + appointment.appointmentDate.split('T')[1]?.substring(0, 5) || '',
      duration: appointment.duration?.toString() || '60',
      status: appointment.status || 'scheduled',
      notes: appointment.notes || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (appointment: Appointment) => {
    if (confirm(`¿Estás seguro de eliminar esta cita?`)) {
      try {
        await deleteAppointment(appointment.id);
        fetchAppointments();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  const canModify = user?.role === UserRole.ADMIN || user?.role === UserRole.PSYCHOLOGIST;
  const canCreate = canModify || user?.role === UserRole.PATIENT; // Los pacientes pueden crear citas

  // Obtener el patientId del usuario actual si es paciente
  const currentPatientId = user?.role === UserRole.PATIENT 
    ? patients.find(p => p.userId === user.id)?.id 
    : null;

  // Filtrar citas según el rol
  const filteredAppointments = appointments.filter(apt => {
    if (user?.role === UserRole.PATIENT && currentPatientId) {
      // Los pacientes solo ven sus propias citas
      return apt.patientId === currentPatientId;
    }
    return true; // Admin y psicólogos ven todas las citas
  });

  const upcomingAppointments = filteredAppointments
    .filter(a => new Date(a.appointmentDate) >= new Date())
    .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime());

  const pastAppointments = filteredAppointments
    .filter(a => new Date(a.appointmentDate) < new Date())
    .sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime());

  if (isLoading && !appointments.length) {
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
          {user?.role === UserRole.PATIENT ? 'Mis Citas' : 'Citas'}
        </h1>
        {canCreate && (
          <Button onClick={() => { setShowForm(!showForm); setEditingAppointment(null); resetForm(); }}>
            {showForm ? 'Cancelar' : 'Nueva Cita'}
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="error" className="mb-6" onClose={clearError}>
          {error}
        </Alert>
      )}

      {showForm && canCreate && (
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <CardTitle>{editingAppointment ? 'Editar Cita' : 'Nueva Cita'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {user?.role === UserRole.PATIENT ? (
                  <div>
                    <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Paciente</label>
                    <Input
                      value={currentPatientId ? `Paciente #${currentPatientId}` : 'Cargando...'}
                      disabled
                    />
                    <input type="hidden" value={formData.patientId} />
                  </div>
                ) : (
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
                        <option key={p.id} value={p.id}>Paciente #{p.id}</option>
                      ))}
                    </select>
                  </div>
                )}
                {(user?.role === UserRole.ADMIN || user?.role === UserRole.PSYCHOLOGIST) && (
                  <div>
                    <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Psicólogo</label>
                    <select
                      className="w-full px-4 py-2 border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
                      value={formData.psychologistId}
                      onChange={(e) => setFormData({ ...formData, psychologistId: e.target.value })}
                    >
                      <option value="">Sin psicólogo</option>
                      {psychologists.map(p => (
                        <option key={p.id} value={p.id}>Psicólogo #{p.id}</option>
                      ))}
                    </select>
                  </div>
                )}
                <Input
                  label="Fecha y Hora"
                  type="datetime-local"
                  value={formData.appointmentDate}
                  onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
                  required
                />
                <Input
                  label="Duración (minutos)"
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  required
                />
                <div>
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Estado</label>
                  <select
                    className="w-full px-4 py-2 border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="scheduled">Programada</option>
                    <option value="completed">Completada</option>
                    <option value="cancelled">Cancelada</option>
                  </select>
                </div>
                <Input
                  label="Notas"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Notas adicionales..."
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" isLoading={isLoading}>
                  {editingAppointment ? 'Actualizar' : 'Crear'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingAppointment(null); resetForm(); }}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Próximas Citas */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-[#1E1E1E] mb-4">Próximas Citas</h2>
        {upcomingAppointments.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-[#6B7280]">
              No hay citas programadas
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {upcomingAppointments.map((appointment) => (
              <Card key={appointment.id} variant="elevated">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-[#1E1E1E] mb-2">
                        {new Date(appointment.appointmentDate).toLocaleDateString('es-ES', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </h3>
                      <p className="text-sm text-[#6B7280] mb-1">
                        Duración: {appointment.duration} minutos
                      </p>
                      <p className="text-sm text-[#6B7280] mb-1">
                        Estado: <span className="font-medium">{appointment.status}</span>
                      </p>
                      {appointment.notes && (
                        <p className="text-sm text-[#6B7280] mt-2">{appointment.notes}</p>
                      )}
                    </div>
                    {canModify && (
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(appointment)}>
                          Editar
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(appointment)}>
                          Eliminar
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Citas Pasadas */}
      {pastAppointments.length > 0 && (
        <div>
          <h2 className="text-2xl font-semibold text-[#1E1E1E] mb-4">Citas Pasadas</h2>
          <div className="space-y-4">
            {pastAppointments.map((appointment) => (
              <Card key={appointment.id} variant="elevated">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-[#1E1E1E] mb-2">
                        {new Date(appointment.appointmentDate).toLocaleDateString('es-ES', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </h3>
                      <p className="text-sm text-[#6B7280]">
                        Estado: <span className="font-medium">{appointment.status}</span>
                      </p>
                    </div>
                    {canModify && (
                      <Button variant="outline" size="sm" onClick={() => handleEdit(appointment)}>
                        Ver Detalles
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

