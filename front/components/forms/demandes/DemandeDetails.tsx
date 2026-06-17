"use client";

import { Check, Clock, X, FileText, User, Calendar } from "lucide-react";

const statutLabels: Record<string, string> = {
  soumise:               "Soumise",
  approuvee_responsable: "Approuvée par le responsable",
  refusee_responsable:   "Refusée par le responsable",
  approuvee_admin:       "Approuvée par l'admin",
  refusee_admin:         "Refusée par l'admin",
  livree:                "Livrée",
};

export default function DemandeDetails({ demande }: { demande: any }) {
  
  // Construction dynamique des étapes de la timeline
  const steps = [
    {
      key: "soumission",
      label: "Soumission de la demande",
      status: "completed", // Toujours validé à l'affichage du détail
      date: new Date(demande.createdAt).toLocaleDateString("fr-FR"),
      subtitle: demande.demandeur ? `Par ${demande.demandeur.firstname} ${demande.demandeur.lastname}` : null,
    },
    {
      key: "responsable",
      label: "Validation Responsable ",
      status: 
        demande.statut === "soumise" ? "active" :
        demande.statut === "refusee_responsable" ? "failed" :
        ["approuvee_responsable", "approuvee_admin", "refusee_admin", "livree"].includes(demande.statut) ? "completed" : "pending",
      date: ["approuvee_responsable", "approuvee_admin", "refusee_admin", "livree", "refusee_responsable"].includes(demande.statut) && demande.dateValidation
        ? new Date(demande.dateValidation).toLocaleDateString("fr-FR")
        : null,
      subtitle: 
        demande.statut === "refusee_responsable" 
          ? `Refusé : "${demande.motifRefus || 'Aucun motif spécifié'}"` 
          : (demande.traiteParResponsable 
              ? `Validé par ${demande.traiteParResponsable.firstname} ${demande.traiteParResponsable.lastname}` 
              : (demande.statut === "soumise" ? "En attente de traitement..." : null)),
    },
    {
      key: "admin",
      label: "Approbation Administrative",
      status:
        ["soumise", "refusee_responsable"].includes(demande.statut) ? "pending" :
        demande.statut === "approuvee_responsable" ? "active" :
        demande.statut === "refusee_admin" ? "failed" :
        ["approuvee_admin", "livree"].includes(demande.statut) ? "completed" : "pending",
      date: ["approuvee_admin", "refusee_admin", "livree"].includes(demande.statut) && demande.dateValidation
        ? new Date(demande.dateValidation).toLocaleDateString("fr-FR")
        : null,
      subtitle:
        demande.statut === "refusee_admin" 
          ? `Refusé : "${demande.motifRefus || 'Aucun motif spécifié'}"` 
          : (demande.traiteParAdmin 
              ? `Validé par ${demande.traiteParAdmin.firstname} ${demande.traiteParAdmin.lastname}` 
              : (demande.statut === "approuvee_responsable" ? "En attente d'approbation..." : null)),
    },
    {
      key: "livraison",
      label: "Livraison du matériel",
      status:
        demande.statut === "livree" ? "completed" :
        demande.statut === "approuvee_admin" ? "active" : "pending",
      date: demande.statut === "livree" && demande.dateLivraison
        ? new Date(demande.dateLivraison).toLocaleDateString("fr-FR")
        : null,
      subtitle:
        demande.statut === "livree" 
          ? "Matériel livré et remis" 
          : (demande.statut === "approuvee_admin" ? "En cours de livraison..." : null),
    },
  ];

  return (
    <div className="space-y-6 text-sm">
      
      {/* TIMELINE DE SUIVI DU STATUT */}
      <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-100 space-y-4">
        <h3 className="font-bold text-slate-800 text-xs tracking-wider uppercase">Suivi de la demande</h3>
        
        <div className="relative pl-6 space-y-6">
          {/* Ligne verticale de liaison */}
          <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-slate-200" />

          {steps.map((step) => {
            const isCompleted = step.status === "completed";
            const isActive = step.status === "active";
            const isFailed = step.status === "failed";
            
            let iconNode = <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />;
            let iconBg = "bg-slate-100 border-slate-200";
            
            if (isCompleted) {
              iconNode = <Check className="w-3 h-3 text-emerald-600" />;
              iconBg = "bg-emerald-50 border-emerald-200";
            } else if (isActive) {
              iconNode = <Clock className="w-3 h-3 text-amber-600 animate-pulse" />;
              iconBg = "bg-amber-50 border-amber-200";
            } else if (isFailed) {
              iconNode = <X className="w-3 h-3 text-rose-600" />;
              iconBg = "bg-rose-50 border-rose-200";
            }

            return (
              <div key={step.key} className="relative flex items-start gap-4 text-xs">
                {/* Bulle / Icône de l'étape */}
                <div className={`absolute -left-[27px] w-6 h-6 rounded-full flex items-center justify-center border ${iconBg} bg-white shadow-sm z-10`}>
                  {iconNode}
                </div>
                
                {/* Libellés de l'étape */}
                <div className="flex-1 space-y-0.5">
                  <div className="flex justify-between items-center">
                    <span className={`font-bold ${isActive ? "text-slate-800 text-[13px]" : "text-slate-700"}`}>
                      {step.label}
                    </span>
                    {step.date && (
                      <span className="text-slate-400 font-semibold">{step.date}</span>
                    )}
                  </div>
                  {step.subtitle && (
                    <p className={`text-[11px] font-medium leading-relaxed ${isFailed ? "text-rose-600 font-bold" : "text-slate-500"}`}>
                      {step.subtitle}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* INFORMATIONS COMPLÉMENTAIRES */}
      <div className="border-t border-slate-100 pt-5 space-y-5">
        
        {/* Infos Générales */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
          <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-slate-400" /> Informations générales
          </h4>
          <div className="grid grid-cols-2 gap-y-2 text-xs font-medium text-slate-600">
            <span className="text-slate-400">Demande ID</span> 
            <span className="text-slate-800 font-bold">#{demande.id}</span>
            
            <span className="text-slate-400">Priorité</span> 
            <span className={`capitalize ${demande.priorite === 'urgente' ? 'text-rose-600 font-bold' : 'text-slate-800'}`}>
              {demande.priorite}
            </span>
            
            <span className="text-slate-400">Date d'émission</span> 
            <span className="text-slate-800">{new Date(demande.createdAt).toLocaleDateString("fr-FR")}</span>
            
            {demande.note && (
              <>
                <span className="text-slate-400">Note</span> 
                <span className="text-slate-800 bg-slate-50 p-2 rounded-xl border border-slate-100 block">{demande.note}</span>
              </>
            )}
          </div>
        </div>

        {/* Matériels demandés */}
        {demande.lignes?.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
            <h4 className="font-bold text-slate-800">Matériels demandés</h4>
            <div className="overflow-hidden border border-slate-100 rounded-xl">
              <table className="w-full text-xs text-left text-slate-600">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                    <th className="px-3 py-2 text-left">Matériel</th>
                    <th className="px-3 py-2 text-center">Quantité</th>
                    <th className="px-3 py-2 text-left">Unité</th>
                  </tr>
                </thead>
                <tbody>
                  {demande.lignes.map((ligne: any, i: number) => (
                    <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50">
                      <td className="px-3 py-2.5 font-bold text-slate-700">
                        {ligne.materiel?.nom ?? ligne.nomLibre ?? "—"}
                      </td>
                      <td className="px-3 py-2.5 text-center font-extrabold text-slate-800">
                        {ligne.quantiteDemandee}
                      </td>
                      <td className="px-3 py-2.5 text-slate-500 font-semibold">{ligne.unite ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Demandeur */}
        {demande.demandeur && (
          <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
              <User className="w-4 h-4 text-slate-400" /> Émise par
            </h4>
            <div className="grid grid-cols-2 gap-y-1.5 text-xs font-semibold text-slate-600">
              <span className="text-slate-400 font-medium">Nom</span>
              <span className="text-slate-800">{demande.demandeur.firstname} {demande.demandeur.lastname}</span>
              <span className="text-slate-400 font-medium">Adresse Email</span>
              <span className="text-slate-800">{demande.demandeur.email}</span>
            </div>
          </div>
        )}
        
      </div>
    </div>
  );
}
