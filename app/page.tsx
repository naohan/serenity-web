import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E6F9F4] via-white to-[#E6F9F4]">
      {/* Header */}
      <header className="container mx-auto px-6 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#57D2B1] to-[#3A86FF] flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <span className="text-2xl font-bold text-[#1E1E1E]">Serenity</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Iniciar Sesión
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="primary" size="sm">
                Registrarse
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-[#1E1E1E] mb-6 leading-tight">
            Tu Bienestar Mental
            <span className="block text-[#57D2B1]">es Nuestra Prioridad</span>
          </h1>
          
          <p className="text-xl text-[#6B7280] mb-8 max-w-2xl mx-auto leading-relaxed">
            Serenity es tu compañero digital para el cuidado de la salud mental. 
            Accede a terapia, seguimiento de emociones y herramientas de bienestar 
            diseñadas para ti.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link href="/register">
              <Button variant="primary" size="lg" className="min-w-[200px]">
                Comenzar Ahora
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" size="lg" className="min-w-[200px]">
                Ver Demo
              </Button>
            </Link>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-200 border border-[#E5E7EB]">
              <div className="w-12 h-12 rounded-xl bg-[#E6F9F4] flex items-center justify-center mb-4 mx-auto">
                <svg className="w-6 h-6 text-[#57D2B1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-[#1E1E1E] mb-2">
                Terapia Profesional
              </h3>
              <p className="text-[#6B7280]">
                Conecta con psicólogos certificados y recibe atención personalizada
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-200 border border-[#E5E7EB]">
              <div className="w-12 h-12 rounded-xl bg-[#E6F9F4] flex items-center justify-center mb-4 mx-auto">
                <svg className="w-6 h-6 text-[#57D2B1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-[#1E1E1E] mb-2">
                Seguimiento de Emociones
              </h3>
              <p className="text-[#6B7280]">
                Registra y analiza tus estados de ánimo con IA para obtener insights valiosos
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-200 border border-[#E5E7EB]">
              <div className="w-12 h-12 rounded-xl bg-[#E6F9F4] flex items-center justify-center mb-4 mx-auto">
                <svg className="w-6 h-6 text-[#57D2B1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-[#1E1E1E] mb-2">
                Bienestar Integral
              </h3>
              <p className="text-[#6B7280]">
                Meditación, ejercicios y herramientas para tu desarrollo personal
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E5E7EB] mt-20 py-8">
        <div className="container mx-auto px-6 text-center text-[#6B7280]">
          <p>© 2024 Serenity. Cuidando tu bienestar mental.</p>
        </div>
      </footer>
    </div>
  );
}
