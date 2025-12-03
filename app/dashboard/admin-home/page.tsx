'use client';

import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { usePatients } from '@/hooks/usePatients';
import { useAppointments } from '@/hooks/useAppointments';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function AdminHomePage() {
  const { patients, isLoading: patientsLoading, fetchPatients } = usePatients();
  const { appointments, isLoading: appointmentsLoading, fetchAppointments } = useAppointments();

  useEffect(() => {
    fetchPatients();
    fetchAppointments();
  }, []);

  const stats = [
    {
      title: 'Total Pacientes',
      value: patients.length,
      color: 'text-[#57D2B1]',
      bgColor: 'bg-[#E6F9F4]',
    },
    {
      title: 'Total Citas',
      value: appointments.length,
      color: 'text-[#3A86FF]',
      bgColor: 'bg-[#DBEAFE]',
    },
    {
      title: 'Citas Hoy',
      value: appointments.filter(a => {
        const today = new Date().toISOString().split('T')[0];
        return a.appointmentDate.startsWith(today);
      }).length,
      color: 'text-[#F59E0B]',
      bgColor: 'bg-[#FEF3C7]',
    },
    {
      title: 'Pendientes',
      value: appointments.filter(a => a.status === 'pending').length,
      color: 'text-[#EF4444]',
      bgColor: 'bg-[#FEE2E2]',
    },
  ];

  if (patientsLoading || appointmentsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#1E1E1E] mb-6">
        Panel de Administración
      </h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <Card key={index} variant="elevated">
            <CardContent className="p-6">
              <p className="text-sm text-[#6B7280] mb-2">{stat.title}</p>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Accesos Rápidos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <a
                href="/dashboard/users"
                className="block p-4 rounded-xl bg-[#F9FAFB] hover:bg-[#E6F9F4] transition-colors"
              >
                <h3 className="font-semibold text-[#1E1E1E]">Gestionar Usuarios</h3>
                <p className="text-sm text-[#6B7280]">Ver y administrar todos los usuarios del sistema</p>
              </a>
              <a
                href="/dashboard/patients"
                className="block p-4 rounded-xl bg-[#F9FAFB] hover:bg-[#E6F9F4] transition-colors"
              >
                <h3 className="font-semibold text-[#1E1E1E]">Gestionar Pacientes</h3>
                <p className="text-sm text-[#6B7280]">Administrar información de pacientes</p>
              </a>
              <a
                href="/dashboard/metrics"
                className="block p-4 rounded-xl bg-[#F9FAFB] hover:bg-[#E6F9F4] transition-colors"
              >
                <h3 className="font-semibold text-[#1E1E1E]">Ver Métricas Globales</h3>
                <p className="text-sm text-[#6B7280]">Estadísticas y análisis del sistema</p>
              </a>
            </div>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Actividad Reciente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {appointments.slice(0, 5).map((appointment) => (
                <div
                  key={appointment.id}
                  className="p-3 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB]"
                >
                  <p className="text-sm font-medium text-[#1E1E1E]">
                    Cita #{appointment.id}
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    {new Date(appointment.appointmentDate).toLocaleDateString('es-ES')}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

