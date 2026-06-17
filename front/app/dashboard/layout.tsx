import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
          <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <main className="ml-[240px]">
        {/* Header intégré dans le main */}
        <Header />
        
        {/* Contenu de la page */}
        <div className="p-6 pt-0">
          {children}
        </div>
      </main>
    </div>
    </ProtectedRoute>

  );
}