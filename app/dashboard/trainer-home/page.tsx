'use client';

import { useEffect, useState } from 'react';
import { usePatients } from '@/hooks/usePatients';
import { useAppointments } from '@/hooks/useAppointments';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function TrainerHomePage() {
  const { user } = useAuth();
  const { patients, fetchPatients, isLoading: patientsLoading } = usePatients();
  const { appointments, fetchAppointments, isLoading: appointmentsLoading } = useAppointments();

  useEffect(() => {
    fetchPatients();
    fetchAppointments();
  }, [fetchPatients, fetchAppointments]);

  const upcomingAppointments = appointments
    .filter(a => new Date(a.appointmentDate) > new Date())
    .slice(0, 5);

  if (patientsLoading || appointmentsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#1E1E1E] mb-2">
        Bienvenido, {user?.firstName || 'Entrenador'}
      </h1>
      <p className="text-[#6B7280] mb-6">
        Gestiona tus pacientes y actividades
      </p>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Total Pacientes</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{patients.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Próximas Citas</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{upcomingAppointments.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Citas Hoy</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">
              {appointments.filter(a => {
                const aptDate = new Date(a.appointmentDate);
                const today = new Date();
                return aptDate.toDateString() === today.toDateString();
              }).length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Acciones Rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Link href="/dashboard/patients">
          <Card variant="elevated" className="hover:shadow-xl transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#E6F9F4] flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">👥</span>
              </div>
              <h3 className="font-semibold text-[#1E1E1E]">Pacientes</h3>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/appointments">
          <Card variant="elevated" className="hover:shadow-xl transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#E6F9F4] flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">📅</span>
              </div>
              <h3 className="font-semibold text-[#1E1E1E]">Citas</h3>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/chat">
          <Card variant="elevated" className="hover:shadow-xl transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#E6F9F4] flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">💬</span>
              </div>
              <h3 className="font-semibold text-[#1E1E1E]">Chat</h3>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/settings">
          <Card variant="elevated" className="hover:shadow-xl transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#E6F9F4] flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">⚙️</span>
              </div>
              <h3 className="font-semibold text-[#1E1E1E]">Configuración</h3>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Próximas Citas */}
      <Card variant="elevated">
        <CardHeader>
          <CardTitle>Próximas Citas</CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingAppointments.length === 0 ? (
            <p className="text-[#6B7280] text-center py-8">
              No tienes citas programadas
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="p-4 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB]"
                >
                  <p className="font-semibold text-[#1E1E1E]">
                    {new Date(appointment.appointmentDate).toLocaleDateString('es-ES', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  <p className="text-sm text-[#6B7280] mt-1">
                    Paciente #{appointment.patientId}
                  </p>
                  {appointment.notes && (
                    <p className="text-sm text-[#6B7280] mt-1">{appointment.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

