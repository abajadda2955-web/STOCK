import Link from "next/link";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Image de fond */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/ImageApplication.PNG')",
        }}
      />

      {/* Overlay sombre */}
     <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-black/20 z-0" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-8 py-6">
        <div>
          <h1 className="text-3xl font-bold text-white">
            MONARKIT CORE
          </h1>
          <p className="text-sm text-gray-200">
            Système de gestion de stock
          </p>
        </div>


      </header>
        {/* Contenu principal */}
    <main className="relative z-10 flex items-center min-h-screen px-10 md:px-20">
      <div className="max-w-xl">
        <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
          Gestion du stock
        </h2>

        <p className="text-lg md:text-xl text-gray-200 mb-8 leading-relaxed">
          Gérez efficacement les matériels, les demandes,
          les attributions, les mouvements de stock et les
          signalements au sein de votre organisation.
        </p>

        <div className="flex flex-wrap gap-4">
          <Link
            href="/login"
            className="px-8 py-3 rounded-xl bg-secondary text-white font-semibold hover:opacity-90 transition"
          >
            Commencer
          </Link>

          <Link
            href="/register"
            className="px-8 py-3 rounded-xl border border-white text-white font-semibold hover:bg-white/10 transition"
          >
            Créer un compte
          </Link>
        </div>
      </div>
    </main>
      
    </div>
  );
}