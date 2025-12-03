'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { googleLogin } from '@/lib/authGoogle';
import { getDashboardRoute } from '@/lib/roles';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          renderButton: (element: HTMLElement, config: any) => void;
          prompt: (notification: any) => void;
        };
      };
    };
  }
}

interface GoogleButtonProps {
  clientId: string;
  onSuccess?: (response: any) => void;
  onError?: (error: any) => void;
}

export const GoogleButton: React.FC<GoogleButtonProps> = ({
  clientId,
  onSuccess,
  onError,
}) => {
  const router = useRouter();
  const buttonRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  
  // Usar Client ID del prop o el hardcodeado como fallback
  const effectiveClientId = clientId || '371514308058-48ai75qomr76gaa8hbd12s843s0eljh4.apps.googleusercontent.com';

  // Detectar cuando el componente está montado en el cliente
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const initializeGoogleSignIn = () => {
    if (typeof window === 'undefined' || !window.google?.accounts?.id || !buttonRef.current || !effectiveClientId) return;

    try {
      // Inicializar Google Identity Services
      window.google.accounts.id.initialize({
        client_id: effectiveClientId,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      // Renderizar el botón
      window.google.accounts.id.renderButton(buttonRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'signin_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width: buttonRef.current.offsetWidth || 300,
      });
    } catch (err) {
      console.error('Error initializing Google Sign In:', err);
      setError('Error al inicializar Google Sign In');
    }
  };

  // Cargar el script de Google Identity Services
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    // Verificar si el script ya está cargado
    if (window.google?.accounts?.id) {
      setScriptLoaded(true);
      return;
    }

    // Verificar si el script ya está en el DOM
    const existingScript = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
    if (existingScript) {
      // Esperar a que se cargue
      existingScript.addEventListener('load', () => {
        setScriptLoaded(true);
        // Pequeño delay para asegurar que Google está listo
        setTimeout(() => {
          if (buttonRef.current) {
            initializeGoogleSignIn();
          }
        }, 100);
      });
      return;
    }

    // Cargar el script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      setScriptLoaded(true);
      // Pequeño delay para asegurar que Google está listo
      setTimeout(() => {
        if (buttonRef.current) {
          initializeGoogleSignIn();
        }
      }, 100);
    };
    script.onerror = () => {
      setError('Error al cargar Google Sign In');
    };
    document.body.appendChild(script);

    return () => {
      // Cleanup si es necesario
    };
  }, []);

  // Inicializar Google Sign In cuando el script esté listo
  useEffect(() => {
    if (typeof window !== 'undefined' && scriptLoaded && buttonRef.current && window.google?.accounts?.id) {
      initializeGoogleSignIn();
    }
  }, [scriptLoaded, effectiveClientId]);

  const handleCredentialResponse = async (response: any) => {
    if (!response.credential) {
      setError('No se recibió credencial de Google');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Enviar el token al backend
      const authResponse = await googleLogin(response.credential);

      // Ejecutar callback personalizado si existe
      if (onSuccess) {
        onSuccess(authResponse);
      }

      // Redirigir según el rol del usuario
      if (authResponse && authResponse.user && authResponse.user.role !== undefined) {
        const dashboardRoute = getDashboardRoute(authResponse.user.role);
        router.push(dashboardRoute);
      } else if (authResponse && authResponse.token) {
        router.push('/dashboard');
      } else {
        setError('Error: Respuesta de autenticación inválida');
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al autenticar con Google';
      setError(errorMessage);
      if (onError) {
        onError(err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Botón personalizado estilo Serenity (fallback si Google no carga)
  const CustomGoogleButton = () => (
    <button
      type="button"
      onClick={() => {
        setError('Google Sign In no está disponible. Verifica tu configuración.');
      }}
      className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-xl border-2 border-[#E5E7EB] bg-white hover:bg-[#F9FAFB] transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
      disabled={isLoading}
    >
      {isLoading ? (
        <>
          <LoadingSpinner size="sm" />
          <span className="text-[#1E1E1E] font-medium">Cargando...</span>
        </>
      ) : (
        <>
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span className="text-[#1E1E1E] font-medium">Continuar con Google</span>
        </>
      )}
    </button>
  );

  return (
    <div className="w-full">
      {error && (
        <Alert variant="error" className="mb-4" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="relative">
        {/* Botón de Google (se renderiza aquí) - Solo en el cliente */}
        {isMounted && (
          <div
            ref={buttonRef}
            className="w-full flex justify-center"
            style={{ minHeight: '40px' }}
          />
        )}

        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 rounded-xl">
            <LoadingSpinner size="sm" />
          </div>
        )}

        {/* Fallback si el script no carga o estamos en SSR */}
        {isMounted && !scriptLoaded && !window.google?.accounts?.id && effectiveClientId && (
          <CustomGoogleButton />
        )}
        
        {/* Placeholder mientras se monta (evita error de hidratación) */}
        {!isMounted && (
          <div className="w-full py-3 text-center text-[#6B7280]" style={{ minHeight: '40px' }}>
            Cargando Google Sign In...
          </div>
        )}
      </div>
    </div>
  );
};

