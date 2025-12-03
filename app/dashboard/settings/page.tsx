'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@/lib/apiClient';
import { apiRoutes } from '@/lib/apiRoutes';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function SettingsPage() {
  const { user, logout, refreshUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (user) {
      // Dividir el nombre completo en firstName y lastName si existe
      const fullName = user.firstName && user.lastName 
        ? `${user.firstName} ${user.lastName}` 
        : (user.firstName || '');
      const nameParts = fullName.split(' ');
      
      setFormData({
        email: user.email || '',
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    if (!user?.id) {
      setError('No se pudo obtener la información del usuario');
      setIsLoading(false);
      return;
    }

    try {
      // Combinar firstName y lastName en Name para el backend
      const name = `${formData.firstName} ${formData.lastName}`.trim() || formData.firstName || formData.email.split('@')[0];
      
      const updateData = {
        name: name,
        email: formData.email,
        role: user.role || 0,
        isActive: true,
      };

      await apiClient.put(
        apiRoutes.users.update(user.id),
        updateData
      );

      setSuccess('Perfil actualizado correctamente');
      // Refrescar datos del usuario
      await refreshUser();
    } catch (err: any) {
      setError(err?.message || 'Error al actualizar perfil');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPasswordLoading(true);
    setError(null);
    setSuccess(null);

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      setIsPasswordLoading(false);
      return;
    }

    if (formData.newPassword.length < 6) {
      setError('La nueva contraseña debe tener al menos 6 caracteres');
      setIsPasswordLoading(false);
      return;
    }

    if (!user?.id) {
      setError('No se pudo obtener la información del usuario');
      setIsPasswordLoading(false);
      return;
    }

    try {
      // Combinar firstName y lastName en Name para el backend
      const name = `${formData.firstName} ${formData.lastName}`.trim() || formData.firstName || formData.email.split('@')[0];
      
      const updateData = {
        name: name,
        email: formData.email,
        role: user.role || 0,
        isActive: true,
        password: formData.newPassword, // El backend actualizará el password si se proporciona
      };

      await apiClient.put(
        apiRoutes.users.update(user.id),
        updateData
      );

      setSuccess('Contraseña actualizada correctamente');
      setFormData({
        ...formData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (err: any) {
      setError(err?.message || 'Error al cambiar contraseña');
    } finally {
      setIsPasswordLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#1E1E1E] mb-6">Configuración</h1>

      {error && (
        <Alert variant="error" className="mb-6" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert variant="success" className="mb-6" onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      <div className="space-y-6">
        {/* Perfil */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Información del Perfil</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled
                />
                <Input
                  label="Nombre"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                />
                <Input
                  label="Apellido"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="md:col-span-2"
                />
              </div>
              <Button type="submit" isLoading={isLoading}>
                Actualizar Perfil
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Cambiar Contraseña */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Cambiar Contraseña</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <Input
                label="Contraseña Actual"
                type="password"
                value={formData.currentPassword}
                onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                required
              />
              <Input
                label="Nueva Contraseña"
                type="password"
                value={formData.newPassword}
                onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                required
                helperText="Mínimo 6 caracteres"
              />
              <Input
                label="Confirmar Nueva Contraseña"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
              />
              <Button type="submit" isLoading={isPasswordLoading}>
                Cambiar Contraseña
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Cerrar Sesión */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Zona de Peligro</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-[#1E1E1E] mb-2">Cerrar Sesión</h3>
                <p className="text-sm text-[#6B7280] mb-4">
                  Cierra tu sesión actual y vuelve a la página de inicio de sesión.
                </p>
                <Button variant="outline" onClick={logout}>
                  Cerrar Sesión
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

