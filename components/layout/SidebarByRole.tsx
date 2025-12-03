'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { UserRole } from '@/lib/types';

interface NavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
  roles?: number[]; // Roles permitidos para ver este item
}

const allNavItems: NavItem[] = [
  // ADMIN
  { label: 'Dashboard', href: '/dashboard/admin-home', roles: [UserRole.ADMIN] },
  { label: 'Analytics', href: '/dashboard/analytics', roles: [UserRole.ADMIN] },
  { label: 'Usuarios', href: '/dashboard/users', roles: [UserRole.ADMIN] },
  { label: 'Pacientes', href: '/dashboard/patients', roles: [UserRole.ADMIN] },
  { label: 'Psicólogos', href: '/dashboard/psychologists', roles: [UserRole.ADMIN] },
  { label: 'Entrenadores', href: '/dashboard/trainers', roles: [UserRole.ADMIN] },
  { label: 'Citas', href: '/dashboard/appointments', roles: [UserRole.ADMIN] },
  { label: 'Métricas de Ánimo', href: '/dashboard/mood-metrics', roles: [UserRole.ADMIN] },
  { label: 'Métricas de Bienestar', href: '/dashboard/wellbeing-metrics', roles: [UserRole.ADMIN] },
  { label: 'Simulación', href: '/dashboard/simulation', roles: [UserRole.ADMIN] },
  { label: 'Configuración', href: '/dashboard/settings', roles: [UserRole.ADMIN] },
  
  // PSYCHOLOGIST
  { label: 'Dashboard', href: '/dashboard/psychologist-home', roles: [UserRole.PSYCHOLOGIST] },
  { label: 'Mis Pacientes', href: '/dashboard/patients', roles: [UserRole.PSYCHOLOGIST] },
  { label: 'Citas', href: '/dashboard/appointments', roles: [UserRole.PSYCHOLOGIST] },
  { label: 'Notas Clínicas', href: '/dashboard/notes', roles: [UserRole.PSYCHOLOGIST] },
  { label: 'Prescripciones', href: '/dashboard/prescriptions', roles: [UserRole.PSYCHOLOGIST] },
  { label: 'Reportes', href: '/dashboard/reports', roles: [UserRole.PSYCHOLOGIST] },
  { label: 'Insights IA', href: '/dashboard/insights', roles: [UserRole.PSYCHOLOGIST] },
  { label: 'Chat', href: '/dashboard/chat', roles: [UserRole.PSYCHOLOGIST] },
  { label: 'Simulación', href: '/dashboard/simulation', roles: [UserRole.PSYCHOLOGIST] },
  { label: 'Configuración', href: '/dashboard/settings', roles: [UserRole.PSYCHOLOGIST] },
  
  // PATIENT - Todo en una sola página
  { label: 'Inicio', href: '/dashboard/patient-home', roles: [UserRole.PATIENT] },
  { label: 'Chat', href: '/dashboard/chat', roles: [UserRole.PATIENT] },
  { label: 'Perfil', href: '/dashboard/settings', roles: [UserRole.PATIENT] },
  
  // TRAINER
  { label: 'Dashboard', href: '/dashboard/trainer-home', roles: [UserRole.TRAINER] },
  { label: 'Pacientes', href: '/dashboard/patients', roles: [UserRole.TRAINER] },
  { label: 'Citas', href: '/dashboard/appointments', roles: [UserRole.TRAINER] },
  { label: 'Chat', href: '/dashboard/chat', roles: [UserRole.TRAINER] },
  { label: 'Configuración', href: '/dashboard/settings', roles: [UserRole.TRAINER] },
];

export const SidebarByRole: React.FC = () => {
  const pathname = usePathname();
  const { user } = useAuth();
  
  // Filtrar items según el rol del usuario
  const navItems = allNavItems.filter(item => 
    !item.roles || (user?.role !== undefined && item.roles.includes(user.role))
  );

  return (
    <aside className="w-64 bg-white border-r border-[#E5E7EB] min-h-screen sticky top-0">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#57D2B1] to-[#3A86FF] flex items-center justify-center">
            <span className="text-white font-bold text-lg">S</span>
          </div>
          <span className="text-xl font-bold text-[#1E1E1E]">Serenity</span>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200',
                  isActive
                    ? 'bg-[#E6F9F4] text-[#57D2B1] font-medium'
                    : 'text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#1E1E1E]'
                )}
              >
                {item.icon || (
                  <div className={cn(
                    'w-5 h-5 rounded',
                    isActive ? 'bg-[#57D2B1]' : 'bg-[#D1D5DB]'
                  )} />
                )}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

