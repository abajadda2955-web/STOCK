"use client";

import { FileText, Package } from "lucide-react";
import { useGetStatsEmployeQuery } from "@/apis/Stats.api";

const WORKFLOW_STEPS = [
  { key: "soumise", label: "Soumise" },
  { key: "responsable", label: "Responsable" },
  { key: "admin", label: "Admin" },
  { key: "livree", label: "Livrée" },
];

const prioriteColor: Record<string, string> = {
  basse:   "bg-gray-100 text-gray-500",
  normale: "bg-blue-50 text-blue-500",
  haute:   "bg-orange-50 text-orange-500",
  urgente: "bg-red-50 text-red-500",
};

// Timeline demande 

function TimelineDemande({
  demande,
}: {
  demande: {
    id: number;
    statut: string;
    priorite: string;
    created_at: string;
  };
}) {
  const { statut } = demande;

  const getStepState = (step: number) => {
    switch (statut) {
      case "soumise":
        return step === 0 ? "yellow" : "gray";

      case "approuvee_responsable":
        if (step === 0) return "green";
        if (step === 1) return "blue";
        return "gray";

      case "refusee_responsable":
        if (step === 0) return "green";
        if (step === 1) return "red";
        return "gray";

      case "approuvee_admin":
        if (step === 0) return "green";
        if (step === 1) return "blue";
        if (step === 2) return "green";
        return "gray";

      case "refusee_admin":
        if (step === 0) return "green";
        if (step === 1) return "blue";
        if (step === 2) return "red";
        return "gray";

      case "livree":
        return "green";

      default:
        return "gray";
    }
  };

  const getCircle = (state: string) => {
    switch (state) {
      case "yellow":
        return "bg-yellow-500 border-yellow-500";

      case "blue":
        return "bg-blue-500 border-blue-500";

      case "green":
        return "bg-green-500 border-green-500";

      case "red":
        return "bg-red-500 border-red-500";

      default:
        return "bg-white border-gray-300";
    }
  };

  const getLineColor = (index: number) => {
    const state = getStepState(index);

    switch (state) {
      case "yellow":
        return "#eab308";

      case "blue":
        return "#3b82f6";

      case "green":
        return "#22c55e";

      case "red":
        return "#ef4444";

      default:
        return "#e5e7eb";
    }
  };

  return (
    <div className="bg-white rounded-xl border p-4">

      <div className="flex justify-between items-center mb-6">
        <span className="font-semibold text-gray-700">
          Demande #{demande.id}
        </span>

        <span className="text-xs text-gray-400">
          {new Date(demande.created_at).toLocaleDateString("fr-FR")}
        </span>
      </div>

      <div className="flex items-center justify-between">

        {WORKFLOW_STEPS.map((step, index) => {
          const state = getStepState(index);
          let displayLabel = step.label;

            if (index === 1) {
              if (statut === "approuvee_responsable") {
                displayLabel = "Approuvée (Resp.)";
              }

              if (statut === "refusee_responsable") {
                displayLabel = "Refusée (Resp.)";
              }
            }

            if (index === 2) {
              if (statut === "approuvee_admin") {
                displayLabel = "Approuvée (Admin)";
              }

              if (statut === "refusee_admin") {
                displayLabel = "Refusée (Admin)";
              }

              if (statut === "livree") {
                displayLabel = "Approuvée (Admin)";
              }
            }
          return (
            <div
              key={step.key}
              className="flex items-center flex-1"
            >
              <div className="flex flex-col items-center z-10">
                <div
                  className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-white text-xs font-bold ${getCircle(
                    state
                  )}`}
                >
                  {state === "red"
                    ? "✕"
                    : state !== "gray"
                    ? "✓"
                    : ""}
                </div>

                <span
                  className={`mt-2 text-[11px] text-center ${
                    state === "red"
                      ? "text-red-500 font-semibold"
                      : state === "blue"
                      ? "text-blue-500 font-semibold"
                      : state === "green"
                      ? "text-green-500 font-semibold"
                      : state === "yellow"
                      ? "text-yellow-600 font-semibold"
                      : "text-gray-400"
                  }`}
                >
                  {displayLabel}
                </span>
              </div>

              {index < WORKFLOW_STEPS.length - 1 && (
                <div
                  className="flex-1 h-1 mx-2 rounded"
                  style={{
                    backgroundColor: getLineColor(index),
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

//  Page employé 

export default function DashboardEmploye() {
  const { data, isLoading } = useGetStatsEmployeQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="ml-3 text-sm text-gray-500">Chargement…</span>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-5">
      {/* Cartes résumé */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-500 flex items-center justify-center">
            <FileText size={20} />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">{data.totalDemandes}</p>
            <p className="text-xs text-gray-500">Mes demandes</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center">
            <Package size={20} />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">{data.attributionsActives}</p>
            <p className="text-xs text-gray-500">Équipements attribués</p>
          </div>
        </div>
      </div>

      {/* Liste des demandes récentes */}
      {data.dernieresDemandes.length > 0 ? (
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">
            Suivi de mes demandes récentes
          </h2>
          <div className="space-y-2">
            {data.dernieresDemandes.map((d) => (
              <TimelineDemande key={d.id} demande={d} />
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
          <FileText size={32} className="mx-auto text-gray-200 mb-3" />
          <p className="text-sm text-gray-500">Aucune demande pour l'instant.</p>
          <p className="text-xs text-gray-400 mt-1">Créez votre première demande depuis la page Demandes.</p>
        </div>
      )}
    </div>
  );
}