"use client";

import { useState } from "react";
import { Eye, Plus, Wrench, CheckCircle, RefreshCw, AlertTriangle } from "lucide-react";
import { toast } from "react-hot-toast";
import {
  useGetSignalementsQuery,
  useCreateSignalementMutation,
  useUpdateSignalementMutation,
  useDeleteSignalementMutation,
} from "@/apis/Signalement.api";
import { useRole } from "@/config/useRole";
import Table from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import Drawer from "@/components/ui/Drawer";
import CanAccess from "@/hooks/CanAccess";
import SignalementForm from "@/components/forms/SignalementForm";

const ITEMS_PER_PAGE = 10;

//  Config statuts 

const statutConfig: Record<string, { label: string; class: string }> = {
  signalee:        { label: "Signalée",        class: "bg-gray-100 text-gray-700" },
  prise_en_charge: { label: "Prise en charge", class: "bg-blue-100 text-blue-700" },
  en_reparation:   { label: "En réparation",   class: "bg-amber-100 text-amber-700" },
  resolue:         { label: "Résolue",         class: "bg-green-100 text-green-700" },
  remplacee:       { label: "Remplacée",       class: "bg-purple-100 text-purple-700" },
};

const prioriteConfig: Record<string, string> = {
  basse:   "bg-gray-100 text-gray-500",
  normale: "bg-blue-50 text-blue-500",
  haute:   "bg-orange-50 text-orange-600",
  urgente: "bg-red-50 text-red-600",
};

// Workflow : statut suivant pour le responsable
const NEXT_STATUT: Record<string, { label: string; statut: string; icon: any; color: string }> = {
  signalee:        { label: "Prendre en charge", statut: "prise_en_charge", icon: Wrench,       color: "text-blue-500 hover:text-blue-700" },
  prise_en_charge: { label: "Envoyer en réparation", statut: "en_reparation", icon: RefreshCw,  color: "text-amber-500 hover:text-amber-700" },
  en_reparation:   { label: "Marquer résolue",   statut: "resolue",         icon: CheckCircle,  color: "text-green-500 hover:text-green-700" },
};

function StatutBadge({ statut }: { statut: string }) {
  const s = statutConfig[statut] ?? { label: statut, class: "bg-gray-100 text-gray-600" };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.class}`}>
      {s.label}
    </span>
  );
}

//  Drawer détails 

function SignalementDetails({ signalement }: { signalement: any }) {
  return (
    <div className="space-y-4 text-sm">
      <div className="border-b pb-3">
        <h3 className="font-semibold text-primary mb-2">Informations</h3>
        <div className="grid grid-cols-2 gap-2">
          <p className="text-gray-500">ID :</p>         <p>{signalement.id}</p>
          <p className="text-gray-500">Statut :</p>     <p>{statutConfig[signalement.statut]?.label ?? signalement.statut}</p>
          <p className="text-gray-500">Priorité :</p>   <p className="capitalize">{signalement.priorite}</p>
          <p className="text-gray-500">Date :</p>       <p>{new Date(signalement.createdAt).toLocaleDateString("fr-FR")}</p>
          {signalement.resolueAt && (
            <><p className="text-gray-500">Résolue le :</p><p>{new Date(signalement.resolueAt).toLocaleDateString("fr-FR")}</p></>
          )}
          {signalement.coutReparation && (
            <><p className="text-gray-500">Coût :</p><p>{signalement.coutReparation} DH</p></>
          )}
        </div>
      </div>

      {signalement.equipement && (
        <div className="border-b pb-3">
          <h3 className="font-semibold text-primary mb-2">Équipement</h3>
          <div className="grid grid-cols-2 gap-2">
            <p className="text-gray-500">Nom :</p>    <p>{signalement.equipement.nom}</p>
            {signalement.equipement.marque && <><p className="text-gray-500">Marque :</p><p>{signalement.equipement.marque}</p></>}
            {signalement.equipement.modele && <><p className="text-gray-500">Modèle :</p><p>{signalement.equipement.modele}</p></>}
          </div>
        </div>
      )}

      {signalement.signalePar && (
        <div className="border-b pb-3">
          <h3 className="font-semibold text-primary mb-2">Signalé par</h3>
          <p>{signalement.signalePar.firstname} {signalement.signalePar.lastname}</p>
          <p className="text-gray-400 text-xs">{signalement.signalePar.email}</p>
        </div>
      )}

      {signalement.description && (
        <div>
          <h3 className="font-semibold text-primary mb-2">Description</h3>
          <p className="text-gray-600 leading-relaxed">{signalement.description}</p>
        </div>
      )}
    </div>
  );
}

//  Page signalements 

export default function SignalementsPage() {
  const { isAdmin, isResponsable, isEmploye } = useRole();
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedItem, setSelectedItem]     = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen]     = useState(false);
  const [isCreateOpen, setIsCreateOpen]     = useState(false);

  const { data, isLoading, isFetching } = useGetSignalementsQuery({
    page: currentPage,
    itemsPerPage: ITEMS_PER_PAGE,
  });

  const [createSignalement, { isLoading: isCreating }] = useCreateSignalementMutation();
  const [updateSignalement] = useUpdateSignalementMutation();
  const [deleteSignalement] = useDeleteSignalementMutation();

  const isCollection = data && !Array.isArray(data) && "member" in data;
  const items      = isCollection ? (data as any).member     : (Array.isArray(data) ? data : []);
  const totalItems = isCollection ? (data as any).totalItems : items.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  //  Handlers 

  const handleCreate = async (values: any) => {
    try {
      await createSignalement(values).unwrap();
      toast.success("Signalement créé avec succès");
      setIsCreateOpen(false);
    } catch {
      toast.error("Erreur lors de la création");
    }
  };

  const handleStatutChange = async (item: any, newStatut: string) => {
    try {
      await updateSignalement({ id: item.id, data: { statut: newStatut } }).unwrap();
      toast.success("Statut mis à jour");
    } catch {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const handleMarquerRemplace = async (item: any) => {
    try {
      await updateSignalement({ id: item.id, data: { statut: "remplacee" } }).unwrap();
      toast.success("Signalement marqué comme remplacé");
    } catch {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer ce signalement ?")) return;
    try {
      await deleteSignalement(id).unwrap();
      toast.success("Signalement supprimé");
    } catch {
      toast.error("Erreur lors de la suppression");
    }
  };

  //  Colonnes 

  const headers = [
    "ID", "Date", "Équipement", "Priorité", "Statut",
    ...(isResponsable || isAdmin ? ["Signalé par"] : []),
    "Actions",
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="ml-3 text-sm text-gray-500">Chargement…</span>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-gray-500">
          {totalItems} signalement{totalItems > 1 ? "s" : ""}
        </p>
        <CanAccess permission="signalements.create">
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-secondary text-white rounded-lg text-sm hover:opacity-90 transition"
          >
            <Plus size={16} />
            Nouveau signalement
          </button>
        </CanAccess>
      </div>

      {isFetching && (
        <div className="text-center py-2 text-xs text-gray-400">Actualisation…</div>
      )}

      <Table headers={headers}>
        {items.map((item: any) => {
          const nextAction = NEXT_STATUT[item.statut];
          const NextIcon = nextAction?.icon;

          return (
            <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="px-4 py-3 text-sm text-gray-400">{item.id}</td>
              <td className="px-4 py-3 text-sm text-gray-700">
                {new Date(item.createdAt).toLocaleDateString("fr-FR")}
              </td>
              <td className="px-4 py-3 text-sm text-gray-700">
                {item.equipement?.nom ?? "—"}
              </td>
              <td className="px-4 py-3">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${prioriteConfig[item.priorite] ?? "bg-gray-100 text-gray-500"}`}>
                  {item.priorite}
                </span>
              </td>
              <td className="px-4 py-3">
                <StatutBadge statut={item.statut} />
              </td>

              {(isResponsable || isAdmin) && (
                <td className="px-4 py-3 text-sm text-gray-700">
                  {item.signalePar?.firstname} {item.signalePar?.lastname}
                </td>
              )}

              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  {/* Voir détails */}
                  <button
                    onClick={() => { setSelectedItem(item); setIsDetailOpen(true); }}
                    className="text-secondary hover:text-primary transition"
                    title="Voir les détails"
                  >
                    <Eye size={17} />
                  </button>

                  {/* Actions responsable : avancer le statut */}
                  <CanAccess permission="signalements.manage">
                    {nextAction && NextIcon && (
                      <button
                        onClick={() => handleStatutChange(item, nextAction.statut)}
                        className={`transition ${nextAction.color}`}
                        title={nextAction.label}
                      >
                        <NextIcon size={17} />
                      </button>
                    )}
                    {/* Bouton remplacer (alternatif à résoudre) */}
                    {item.statut === "en_reparation" && (
                      <button
                        onClick={() => handleMarquerRemplace(item)}
                        className="text-purple-500 hover:text-purple-700 transition"
                        title="Marquer comme remplacé"
                      >
                        <AlertTriangle size={17} />
                      </button>
                    )}
                  </CanAccess>
                </div>
              </td>
            </tr>
          );
        })}
      </Table>

      {totalPages > 1 && (
        <div className="mt-4">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => {
              setCurrentPage(p);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      )}

      {/* Drawer créer */}
      <Drawer open={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Nouveau signalement">
        <SignalementForm onSubmit={handleCreate} isLoading={isCreating} />
      </Drawer>

      {/* Drawer détails */}
      <Drawer open={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Détails du signalement">
        {selectedItem && <SignalementDetails signalement={selectedItem} />}
      </Drawer>
    </div>
  );
}