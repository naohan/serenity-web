/**
 * Header component
 */

'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-[#E5E7EB] sticky top-0 z-10">
      <div className="px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1E1E1E]">
            Bienvenido
            {user?.firstName && `, ${user.firstName}`}
          </h1>
        </div>
        <div className="flex items-center gap-4">
          {user && (
            <div className="text-sm text-[#6B7280]">
              {user.email}
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={logout}
          >
            Cerrar Sesión
          </Button>
        </div>
      </div>
    </header>
  );
};

