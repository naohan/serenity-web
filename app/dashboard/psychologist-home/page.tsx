'use client';

import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { usePatients } from '@/hooks/usePatients';
import { useAppointments } from '@/hooks/useAppointments';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import Link from 'next/link';

export default function PsychologistHomePage() {
  const { patients, isLoading: patientsLoading, fetchPatients } = usePatients();
  const { appointments, isLoading: appointmentsLoading, fetchAppointments } = useAppointments();

  useEffect(() => {
    fetchPatients();
    fetchAppointments();
  }, []);

  const todayAppointments = appointments.filter(a => {
    const today = new Date().toISOString().split('T')[0];
    return a.appointmentDate.startsWith(today);
  });

  if (patientsLoading || appointmentsLoading) {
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
          Bienvenido, Psicólogo
        </h1>
        <Link href="/dashboard/appointments">
          <Button variant="primary">Nueva Cita</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card variant="elevated">
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-2">Mis Pacientes</p>
            <p className="text-3xl font-bold text-[#57D2B1]">{patients.length}</p>
          </CardContent>
        </Card>
        <Card variant="elevated">
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-2">Citas de Hoy</p>
            <p className="text-3xl font-bold text-[#3A86FF]">{todayAppointments.length}</p>
          </CardContent>
        </Card>
        <Card variant="elevated">
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-2">Total Citas</p>
            <p className="text-3xl font-bold text-[#F59E0B]">{appointments.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Appointments */}
      <Card variant="elevated" className="mb-6">
        <CardHeader>
          <CardTitle>Citas de Hoy</CardTitle>
        </CardHeader>
        <CardContent>
          {todayAppointments.length === 0 ? (
            <p className="text-[#6B7280] text-center py-8">No hay citas programadas para hoy</p>
          ) : (
            <div className="space-y-3">
              {todayAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="p-4 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] hover:bg-[#E6F9F4] transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-[#1E1E1E]">
                        Cita #{appointment.id}
                      </p>
                      <p className="text-sm text-[#6B7280]">
                        Paciente ID: {appointment.patientId}
                      </p>
                      <p className="text-sm text-[#6B7280]">
                        {new Date(appointment.appointmentDate).toLocaleString('es-ES')}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      appointment.status === 'confirmed' 
                        ? 'bg-[#E6F9F4] text-[#57D2B1]'
                        : 'bg-[#FEE2E2] text-[#EF4444]'
                    }`}>
                      {appointment.status || 'Pendiente'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/dashboard/patients">
          <Card variant="elevated" className="hover:shadow-xl transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#E6F9F4] flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-[#57D2B1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-[#1E1E1E]">Mis Pacientes</h3>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/notes">
          <Card variant="elevated" className="hover:shadow-xl transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#E6F9F4] flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-[#57D2B1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="font-semibold text-[#1E1E1E]">Notas Clínicas</h3>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/insights">
          <Card variant="elevated" className="hover:shadow-xl transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#E6F9F4] flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-[#57D2B1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="font-semibold text-[#1E1E1E]">Insights IA</h3>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/reports">
          <Card variant="elevated" className="hover:shadow-xl transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#E6F9F4] flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-[#57D2B1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="font-semibold text-[#1E1E1E]">Reportes</h3>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}

