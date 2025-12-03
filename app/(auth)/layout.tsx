/**
 * Layout for authentication pages
 */

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E6F9F4] via-white to-[#E6F9F4] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#57D2B1] to-[#3A86FF] flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-2xl">S</span>
          </div>
          <span className="text-3xl font-bold text-[#1E1E1E]">Serenity</span>
        </div>
        {children}
      </div>
    </div>
  );
}

