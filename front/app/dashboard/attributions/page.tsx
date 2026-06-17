"use client";

import { useState } from "react";
import { Plus, Eye, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import {
  useGetAttributionsQuery,
  useCreateAttributionMutation,
  useUpdateAttributionMutation,
  useRestituerAttributionMutation,
  useDeleteAttributionMutation,
} from "@/apis/Attribution.api";
import { useRole } from "@/config/useRole";
import { useAppSelector } from "@/store/hooks";
import { selectUser } from "@/store/authSlice";
import Table from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import Drawer from "@/components/ui/Drawer";
import CanAccess from "@/hooks/CanAccess";
import ConfirmDialog from "@/components/ui/Confirmdialog";
import AttributionForm from "@/components/forms/AttributionForm";

const ITEMS_PER_PAGE = 10;

//  Badges statut 
const statutConfig: Record<string, { label: string; class: string }> = {
  active:    { label: "Active",     class: "bg-green-100 text-green-700" },
  restituee: { label: "Restituée",  class: "bg-gray-100 text-gray-600"  },
};

function StatutBadge({ statut }: { statut: string | null }) {
  const s = statut ? (statutConfig[statut] ?? { label: statut, class: "bg-gray-100 text-gray-500" }) : { label: "—", class: "bg-gray-50 text-gray-400" };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.class}`}>
      {s.label}
    </span>
  );
}

export default function AttributionsPage() {
  const { isResponsable, isAdmin, isEmploye, can } = useRole();
  const user = useAppSelector(selectUser);
  const [currentPage, setCurrentPage] = useState(1);

  // Drawers
  const [isCreateOpen, setIsCreateOpen]     = useState(false);
  const [isEditOpen, setIsEditOpen]         = useState(false);
  const [isDetailOpen, setIsDetailOpen]     = useState(false);
  const [selected, setSelected]             = useState<any>(null);
  const [toEdit, setToEdit]                 = useState<any>(null);

  // Confirm restitution / suppression
  const [confirmRestitution, setConfirmRestitution] = useState<any>(null);
  const [confirmDelete, setConfirmDelete]           = useState<any>(null);

  const { data, isLoading, isFetching } = useGetAttributionsQuery({
    page: currentPage,
    itemsPerPage: ITEMS_PER_PAGE,
  });

  const isCollection = data && !Array.isArray(data) && "member" in data;
  const items      = isCollection ? (data as any).member     : (Array.isArray(data) ? data : []);
  const totalItems = isCollection ? (data as any).totalItems : items.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  const [createAttribution, { isLoading: isCreating }]     = useCreateAttributionMutation();
  const [updateAttribution, { isLoading: isUpdating }]     = useUpdateAttributionMutation();
  const [restituerAttribution, { isLoading: isRestituant }] = useRestituerAttributionMutation();
  const [deleteAttribution, { isLoading: isDeleting }]     = useDeleteAttributionMutation();

  //  Handlers 
  const handleCreate = async (values: any) => {
    try {
      await createAttribution(values).unwrap();
      toast.success("Attribution créée avec succès");
      setIsCreateOpen(false);
    } catch { toast.error("Erreur lors de la création"); }
  };

  const handleUpdate = async (values: any) => {
    if (!toEdit) return;
    try {
      await updateAttribution({ id: toEdit.id, data: values }).unwrap();
      toast.success("Attribution modifiée");
      setIsEditOpen(false); setToEdit(null);
    } catch { toast.error("Erreur lors de la modification"); }
  };

  const handleRestitution = async () => {
    if (!confirmRestitution) return;
    try {
      await restituerAttribution(confirmRestitution.id).unwrap();
      toast.success("Équipement restitué");
      setConfirmRestitution(null);
    } catch { toast.error("Erreur lors de la restitution"); }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteAttribution(confirmDelete.id).unwrap();
      toast.success("Attribution supprimée");
      setConfirmDelete(null);
      if (items.length === 1 && currentPage > 1) setCurrentPage((p) => p - 1);
    } catch { toast.error("Erreur lors de la suppression"); }
  };

  // Colonnes selon le rôle
  const headers = [
    "ID",
    ...(isResponsable || isAdmin ? ["Employé"] : []),
    "Équipement", "Quantité", "Date", "Statut", "Actions"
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
          {totalItems} attribution{totalItems > 1 ? "s" : ""}
        </p>
        <CanAccess permission="attributions.manage">
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-secondary text-white rounded-lg text-sm hover:opacity-90 transition"
          >
            <Plus size={16} /> Nouvelle attribution
          </button>
        </CanAccess>
      </div>

      {isFetching && <div className="text-center py-2 text-xs text-gray-400">Actualisation…</div>}

      {/* Table */}
      <Table headers={headers}>
        {items.map((item: any) => (
         <tr key={item.id ?? item['@id']} className="border-b border-gray-100 hover:bg-gray-50">
            <td className="px-4 py-3 text-sm text-gray-500">{item.id}</td>

            {/* Colonne employé : RESPONSABLE + ADMIN */}
            {(isResponsable || isAdmin) && (
              <td className="px-4 py-3 text-sm">
                {item.employe?.firstname} {item.employe?.lastname}
              </td>
            )}

            <td className="px-4 py-3 text-sm font-medium">
              {item.equipement?.nom ?? "—"}
              {item.equipement?.marque && (
                <span className="text-gray-400 font-normal"> — {item.equipement.marque}</span>
              )}
            </td>
            <td className="px-4 py-3 text-sm">{item.quantite ?? 1}</td>
            <td className="px-4 py-3 text-sm">
              {new Date(item.dateAttribution).toLocaleDateString("fr-FR")}
            </td>
            <td className="px-4 py-3">
              <StatutBadge statut={item.statut} />
            </td>

            {/* Actions */}
            <td className="px-4 py-3">
              <div className="flex items-center gap-2">
                {/* Voir détails */}
                <button
                  onClick={() => { setSelected(item); setIsDetailOpen(true); }}
                  className="text-secondary hover:text-primary transition"
                  title="Voir détails"
                >
                  <Eye size={17} />
                </button>

                {/* Modifier — RESPONSABLE seulement */}
                <CanAccess permission="attributions.manage">
                  {item.statut !== "restituee" && (
                    <button
                      onClick={() => { setToEdit(item); setIsEditOpen(true); }}
                      className="text-amber-500 hover:text-amber-700 transition"
                      title="Modifier"
                    >
                      <Pencil size={17} />
                    </button>
                  )}

                  {/* Restituer */}
                  {item.statut === "active" && (
                    <button
                      onClick={() => setConfirmRestitution(item)}
                      className="text-blue-500 hover:text-blue-700 transition"
                      title="Marquer comme restituée"
                    >
                      <RotateCcw size={17} />
                    </button>
                  )}

                  {/* Supprimer */}
                  <button
                    onClick={() => setConfirmDelete(item)}
                    className="text-red-500 hover:text-red-700 transition"
                    title="Supprimer"
                  >
                    <Trash2 size={17} />
                  </button>
                </CanAccess>
              </div>
            </td>
          </tr>
        ))}
      </Table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => { setCurrentPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }}
          />
        </div>
      )}

      {/* Drawer : Créer */}
      <Drawer open={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Nouvelle attribution">
        <AttributionForm onSubmit={handleCreate} isLoading={isCreating} />
      </Drawer>

      {/* Drawer : Modifier */}
      <Drawer
        open={isEditOpen}
        onClose={() => { setIsEditOpen(false); setToEdit(null); }}
        title={`Modifier — Attribution #${toEdit?.id ?? ""}`}
      >
        {toEdit && (
          <AttributionForm
            mode="edit"
            initialValues={toEdit}
            onSubmit={handleUpdate}
            isLoading={isUpdating}
          />
        )}
      </Drawer>

      {/* Drawer : Détails */}
      <Drawer open={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Détails de l'attribution">
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="border-b pb-3">
              <h3 className="font-semibold text-primary mb-2">Équipement</h3>
              <div className="grid grid-cols-2 gap-2">
                <p className="text-gray-500">Nom :</p>       <p className="font-medium">{selected.equipement?.nom ?? "—"}</p>
                <p className="text-gray-500">Marque :</p>    <p>{selected.equipement?.marque ?? "—"}</p>
                <p className="text-gray-500">Modèle :</p>    <p>{selected.equipement?.modele ?? "—"}</p>
                <p className="text-gray-500">État :</p>      <p className="capitalize">{selected.equipement?.etat ?? "—"}</p>
                <p className="text-gray-500">Quantité :</p>  <p>{selected.quantite ?? 1}</p>
              </div>
            </div>

            {(isResponsable || isAdmin) && selected.employe && (
              <div className="border-b pb-3">
                <h3 className="font-semibold text-primary mb-2">Employé</h3>
                <div className="grid grid-cols-2 gap-2">
                  <p className="text-gray-500">Nom :</p>   <p>{selected.employe.firstname} {selected.employe.lastname}</p>
                  <p className="text-gray-500">Email :</p> <p>{selected.employe.email}</p>
                </div>
              </div>
            )}

            <div className="border-b pb-3">
              <h3 className="font-semibold text-primary mb-2">Dates</h3>
              <div className="grid grid-cols-2 gap-2">
                <p className="text-gray-500">Attribution :</p>
                <p>{new Date(selected.dateAttribution).toLocaleDateString("fr-FR")}</p>
                <p className="text-gray-500">Restitution :</p>
                <p>{selected.dateRestitution ? new Date(selected.dateRestitution).toLocaleDateString("fr-FR") : "—"}</p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-primary mb-2">Informations</h3>
              <div className="grid grid-cols-2 gap-2">
                <p className="text-gray-500">Statut :</p>      <StatutBadge statut={selected.statut} />
                <p className="text-gray-500">Motif :</p>       <p>{selected.motif ?? "—"}</p>
                <p className="text-gray-500">Observation :</p> <p>{selected.observation ?? "—"}</p>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Confirm : Restitution */}
      <ConfirmDialog
        open={!!confirmRestitution}
        title="Confirmer la restitution"
        message={`Marquer l'équipement "${confirmRestitution?.equipement?.nom}" comme restitué par ${confirmRestitution?.employe?.firstname} ${confirmRestitution?.employe?.lastname} ?`}
        confirmLabel="Restituer"
        isLoading={isRestituant}
        onConfirm={handleRestitution}
        onCancel={() => setConfirmRestitution(null)}
      />

      {/* Confirm : Suppression */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="Supprimer l'attribution"
        message={`Êtes-vous sûr de vouloir supprimer l'attribution #${confirmDelete?.id} ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}