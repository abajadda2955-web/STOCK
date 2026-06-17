"use client";

import { Users, Package, TrendingUp, FileCheck } from "lucide-react";
import { useGetStatsAdminQuery } from "@/apis/Stats.api";

const statutLabels: Record<string, { label: string; color: string }> = {
  soumise:               { label: "Soumises",           color: "bg-gray-200 text-gray-700" },
  approuvee_responsable: { label: "Approuvées (Resp.)", color: "bg-blue-100 text-blue-700" },
  refusee_responsable:   { label: "Refusées (Resp.)",   color: "bg-red-100 text-red-600" },
  approuvee_admin:       { label: "Approuvées (Admin)", color: "bg-green-100 text-green-700" },
  refusee_admin:         { label: "Refusées (Admin)",   color: "bg-red-100 text-red-600" },
  livree:                { label: "Livrées",            color: "bg-emerald-100 text-emerald-700" },
};

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: any;
  label: string;
  value: number | string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

export default function DashboardAdmin() {
  const { data, isLoading } = useGetStatsAdminQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="ml-3 text-sm text-gray-500">Chargement des statistiques…</span>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">

      {/* Cartes principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Package}
          label="Total matériels"
          value={data.totalMateriels}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          icon={FileCheck}
          label="Total demandes"
          value={data.totalDemandes}
          color="bg-purple-50 text-purple-600"
        />
        <StatCard
          icon={Users}
          label="Utilisateurs"
          value={data.totalUtilisateurs}
          color="bg-amber-50 text-amber-600"
        />
        <StatCard
          icon={TrendingUp}
          label="Mouvements stock"
          value={data.totalMouvements}
          color="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Demandes par statut */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Répartition des demandes</h2>
        <div className="space-y-3">
          {Object.entries(data.demandesParStatut).map(([statut, count]) => {
            const config = statutLabels[statut] ?? { label: statut, color: "bg-gray-100 text-gray-600" };
            const pct = data.totalDemandes > 0
              ? Math.round((Number(count) / data.totalDemandes) * 100)
              : 0;
            return (
              <div key={statut}>
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${config.color}`}>
                    {config.label}
                  </span>
                  <span className="text-sm font-semibold text-gray-700">
                    {count} <span className="text-gray-400 font-normal">({pct}%)</span>
                  </span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}