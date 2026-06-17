"use client";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      {/* Partie gauche - logo */}
      <div className="w-full lg:w-1/2 bg-primary flex items-center justify-center p-8 lg:p-12">
        <div className="text-center">
          <img
            src="/Frame 2147224092.svg"
            alt="MONARKIT Logo"
            className="w-48 h-48 sm:w-56 sm:h-56 lg:w-80 lg:h-80 mx-auto object-contain mb-6"
          />
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2">
           Gestion de stock
          </h1>

        </div>
      </div>

      {/* Partie droite - formulaire */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 lg:p-12 bg-gray-50">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  );
}