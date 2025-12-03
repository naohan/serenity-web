'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/Card';
import { getDashboardRoute } from '@/lib/roles';
import { GoogleButton } from '@/components/auth/GoogleButton';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading, error, clearError } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    try {
      const response = await login({
        email: formData.email,
        password: formData.password,
      });

      // Redirigir según el rol del usuario
      // Verificar que la respuesta tenga la estructura esperada
      if (response && response.user && response.user.role !== undefined) {
        const dashboardRoute = getDashboardRoute(response.user.role);
        router.push(dashboardRoute);
      } else if (response && response.token) {
        // Si solo tenemos el token, redirigir al dashboard por defecto
        router.push('/dashboard');
      } else {
        // Si no hay información suficiente, mostrar error
        console.error('Respuesta de login inválida:', response);
      }
    } catch (err) {
      // El error ya se maneja en el hook useAuth
      console.error('Error de login:', err);
    }
  };

  return (
    <Card variant="elevated" className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl text-center">Iniciar Sesión</CardTitle>
        <CardDescription className="text-center">
          Ingresa tus credenciales para acceder a tu cuenta
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="error" onClose={clearError}>
              {error}
            </Alert>
          )}

          <Input
            label="Email"
            type="email"
            placeholder="tu@email.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            disabled={isLoading}
          />

          <Input
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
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
            Iniciar Sesión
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

        {/* Google Login Button */}
        <GoogleButton
          clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '371514308058-48ai75qomr76gaa8hbd12s843s0eljh4.apps.googleusercontent.com'}
          onSuccess={(response) => {
            console.log('Google login success:', response);
          }}
          onError={(error) => {
            console.error('Google login error:', error);
          }}
        />
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
        <p className="text-sm text-[#6B7280] text-center">
          ¿No tienes una cuenta?{' '}
          <Link href="/register" className="text-[#57D2B1] font-medium hover:underline">
            Regístrate aquí
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

