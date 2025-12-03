'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Alert } from '@/components/ui/Alert';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/Card';
import { getDashboardRoute } from '@/lib/roles';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { UserRole } from '@/lib/types';

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading, error, clearError } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    role: UserRole.PATIENT.toString(), // Por defecto paciente
  });
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setValidationError(null);

    // Validaciones
    if (!formData.firstName || !formData.firstName.trim()) {
      setValidationError('El nombre es obligatorio');
      return;
    }

    if (!formData.email || !formData.email.trim()) {
      setValidationError('El email es obligatorio');
      return;
    }

    if (!formData.role) {
      setValidationError('Debes seleccionar un tipo de usuario');
      return;
    }

    if (!formData.password || formData.password.length < 6) {
      setValidationError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setValidationError('Las contraseñas no coinciden');
      return;
    }

    try {
      const response = await register({
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName || undefined,
        lastName: formData.lastName || undefined,
        role: parseInt(formData.role),
      });

      // Redirigir según el rol del usuario
      // Verificar que la respuesta tenga la estructura esperada
      if (response && response.user && response.user.role !== undefined) {
        const dashboardRoute = getDashboardRoute(response.user.role);
        router.push(dashboardRoute);
      } else if (response && response.token) {
        // Si solo tenemos el token, redirigir al dashboard por defecto
        // El usuario puede completar su perfil después
        router.push('/dashboard');
      } else {
        // Si no hay información suficiente, redirigir al login
        router.push('/login');
      }
    } catch (err) {
      console.error('Error de registro:', err);
    }
  };

  return (
    <Card variant="elevated" className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl text-center">Crear Cuenta</CardTitle>
        <CardDescription className="text-center">
          Regístrate para comenzar tu camino hacia el bienestar
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {(error || validationError) && (
            <Alert variant="error" onClose={() => { clearError(); setValidationError(null); }}>
              {validationError || error}
            </Alert>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Nombre"
              type="text"
              placeholder="Juan"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              required
              disabled={isLoading}
            />
            <Input
              label="Apellido"
              type="text"
              placeholder="Pérez"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              disabled={isLoading}
            />
          </div>

          <Input
            label="Email"
            type="email"
            placeholder="tu@email.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            disabled={isLoading}
          />

          <Select
            label="Tipo de Usuario"
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            required
            disabled={isLoading}
            options={[
              { value: UserRole.PATIENT, label: '👤 Paciente' },
              { value: UserRole.PSYCHOLOGIST, label: '🧠 Psicólogo' },
              { value: UserRole.TRAINER, label: '💪 Entrenador' },
            ]}
            helperText="Selecciona el tipo de cuenta que deseas crear"
          />

          <Input
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            disabled={isLoading}
            helperText="Mínimo 6 caracteres"
          />

          <Input
            label="Confirmar Contraseña"
            type="password"
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            required
            disabled={isLoading}
          />

          <Button
            type="submit"
            variant="primary"
            fullWidth
            isLoading={isLoading}
            disabled={isLoading}
          >
            Crear Cuenta
          </Button>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E5E7EB]"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-[#6B7280]">O continúa con</span>
          </div>
        </div>

        {/* Google Login/Register Button */}
        <GoogleButton
          clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '371514308058-48ai75qomr76gaa8hbd12s843s0eljh4.apps.googleusercontent.com'}
          onSuccess={(response) => {
            console.log('Google registration success:', response);
          }}
          onError={(error) => {
            console.error('Google registration error:', error);
          }}
        />
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
        <p className="text-sm text-[#6B7280] text-center">
          ¿Ya tienes una cuenta?{' '}
          <Link href="/login" className="text-[#57D2B1] font-medium hover:underline">
            Inicia sesión aquí
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

