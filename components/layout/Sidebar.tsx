/**
 * Sidebar navigation component
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Pacientes', href: '/dashboard/patients' },
  { label: 'Psicólogos', href: '/dashboard/psychologists' },
  { label: 'Citas', href: '/dashboard/appointments' },
  { label: 'Chat', href: '/dashboard/chat' },
  { label: 'Insights', href: '/dashboard/insights' },
  { label: 'Reportes', href: '/dashboard/reports' },
  { label: 'Configuración', href: '/dashboard/settings' },
];

export const Sidebar: React.FC = () => {
  const pathname = usePathname();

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

