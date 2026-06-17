"use client";

import { Clock, CheckCircle } from "lucide-react";
import { useGetStatsResponsableQuery } from "@/apis/Stats.api";

//  Config catégories 

const CATEGORIE_CONFIG: Record<string, { label: string; color: string; bg: string; stroke: string }> = {
  equipement: { label: "Équipements", color: "#6366f1", bg: "#eef2ff", stroke: "#6366f1" },
  fourniture: { label: "Fournitures", color: "#f59e0b", bg: "#fffbeb", stroke: "#f59e0b" },
  cuisine:    { label: "Cuisine",     color: "#ec4899", bg: "#fdf2f8", stroke: "#ec4899" },
  menage:     { label: "Ménage",      color: "#14b8a6", bg: "#f0fdfa", stroke: "#14b8a6" },
};

//  Cercle SVG avec % 

function CircleProgress({
  count,
  total,
  label,
  color,
  bg,
  stroke,
}: {
  count: number;
  total: number;
  label: string;
  color: string;
  bg: string;
  stroke: string;
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
          {/* Piste de fond */}
          <circle
            cx="48" cy="48" r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="8"
          />
          {/* Arc de progression */}
          <circle
            cx="48" cy="48" r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.8s ease" }}
          />
        </svg>
        {/* Contenu central */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-gray-800">{count}</span>
          <span className="text-xs font-medium" style={{ color }}>{pct}%</span>
        </div>
      </div>
      <span className="text-xs font-medium text-gray-600 text-center">{label}</span>
    </div>
  );
}

//  Carte stat simple 

function StatCard({
  icon: Icon,
  label,
  value,
  iconBg,
  iconColor,
  alert,
}: {
  icon: any;
  label: string;
  value: number;
  iconBg: string;
  iconColor: string;
  alert?: boolean;
}) {
  return (
    <div className={`bg-white rounded-2xl p-5 shadow-sm border flex items-center gap-4 ${
      alert && value > 0 ? "border-amber-200" : "border-gray-100"
    }`}>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${iconBg}`}>
        <Icon size={20} className={iconColor} />
      </div>
      <div>
        <p className={`text-2xl font-bold ${alert && value > 0 ? "text-amber-600" : "text-gray-800"}`}>
          {value}
        </p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </div>
  );
}

//  Dashboard responsable 

export default function DashboardResponsable() {
  const { data, isLoading } = useGetStatsResponsableQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="ml-3 text-sm text-gray-500">Chargement…</span>
      </div>
    );
  }

  if (!data) return null;

  const totalMateriels = data.totalMateriels;

  return (
    <div className="space-y-5">

      {/* Cartes stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          icon={Clock}
          label="Demandes à traiter"
          value={data.demandesATraiter}
          iconBg="bg-amber-50"
          iconColor="text-amber-500"
          alert
        />
        <StatCard
          icon={CheckCircle}
          label="Approuvées ce mois"
          value={data.demandesApprouvesMois}
          iconBg="bg-green-50"
          iconColor="text-green-500"
        />
      </div>

      {/* Alerte mes demandes */}
      {data.mesDemandes > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <Clock size={16} className="text-amber-500 shrink-0" />
          <p className="text-sm text-amber-800">
            Vous avez{" "}
            <span className="font-semibold">
              {data.mesDemandes} demande{data.mesDemandes > 1 ? "s" : ""}
            </span>{" "}
            en attente de validation par l'administrateur.
          </p>
        </div>
      )}

      {/* Matériels par catégorie — cercles */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-semibold text-gray-700">Matériels par catégorie</h2>
          <span className="text-xs text-gray-400 font-medium">{totalMateriels} au total</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 justify-items-center">
          {Object.entries(data.materielsParCategorie).map(([cat, count]) => {
            const config = CATEGORIE_CONFIG[cat.toLowerCase()] ?? {
              label: cat,
              color: "#94a3b8",
              bg: "#f8fafc",
              stroke: "#94a3b8",
            };
            return (
              <CircleProgress
                key={cat}
                count={Number(count)}
                total={totalMateriels}
                label={config.label}
                color={config.color}
                bg={config.bg}
                stroke={config.stroke}
              />
            );
          })}
        </div>
      </div>

    </div>
  );
}