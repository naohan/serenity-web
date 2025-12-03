'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && user) {
      // Redirigir según el rol del usuario
      switch (user.role) {
        case UserRole.ADMIN:
          router.replace('/dashboard/admin-home');
          break;
        case UserRole.PSYCHOLOGIST:
          router.replace('/dashboard/psychologist-home');
          break;
        case UserRole.PATIENT:
          router.replace('/dashboard/patient-home');
          break;
        case UserRole.TRAINER:
          router.replace('/dashboard/trainer-home');
          break;
        default:
          // Si no tiene rol definido, redirigir al dashboard del paciente por defecto
          router.replace('/dashboard/patient-home');
          break;
      }
    } else if (!isLoading && !user) {
      // Si no hay usuario, redirigir al login
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  // Mostrar spinner mientras se determina la redirección
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB]">
      <LoadingSpinner size="lg" />
    </div>
  );
}

