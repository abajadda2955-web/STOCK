"use client";

import { useState } from "react";
import { Plus, Eye, Trash2, TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import { toast } from "react-hot-toast";
import {
  useGetMouvementsQuery,
  useCreateMouvementMutation,
  useDeleteMouvementMutation,
} from "@/apis/MouvementStock.api";
import { useRole } from "@/config/useRole";
import Table from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import Drawer from "@/components/ui/Drawer";
import CanAccess from "@/hooks/CanAccess";
import ConfirmDialog from "@/components/ui/Confirmdialog";
import MouvementForm from "@/components/forms/MouvementForm";

const ITEMS_PER_PAGE = 10;

//  Config types 
const typeConfig: Record<string, { label: string; badge: string; icon: any; statClass: string }> = {
  entree:     { label: "Entrée",     badge: "bg-green-100 text-green-700", icon: TrendingUp,   statClass: "text-green-600" },
  sortie:     { label: "Sortie",     badge: "bg-red-100 text-red-700",     icon: TrendingDown, statClass: "text-red-600"   },
  ajustement: { label: "Ajustement", badge: "bg-blue-100 text-blue-700",   icon: RefreshCw,    statClass: "text-blue-600"  },
};

function TypeBadge({ type }: { type: string }) {
  const c = typeConfig[type] ?? { label: type, badge: "bg-gray-100 text-gray-600" };
  return <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.badge}`}>{c.label}</span>;
}

//  Carte stat 
function StatCard({ label, value, icon: Icon, colorClass }: {
  label: string; value: number; icon: any; colorClass: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-gray-50 ${colorClass}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}

export default function StockPage() {
  const { isResponsable, isAdmin } = useRole();
  const [currentPage, setCurrentPage] = useState(1);
  const [filterType, setFilterType]   = useState<string>("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedMvt, setSelectedMvt]   = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<any>(null);

  // On charge tous les mouvements pour les stats (sans pagination)
  const { data: allData } = useGetMouvementsQuery({ itemsPerPage: 1000 });
  const allItems: any[] = allData && !Array.isArray(allData) && "member" in allData
    ? (allData as any).member
    : [];

  // Stats calculées côté front
  const stats = {
    entrees:     allItems.filter((m) => m.type === "entree").reduce((acc, m) => acc + (m.quantite ?? 0), 0),
    sorties:     allItems.filter((m) => m.type === "sortie").reduce((acc, m) => acc + (m.quantite ?? 0), 0),
    ajustements: allItems.filter((m) => m.type === "ajustement").length,
  };

  // Mouvements paginés + filtrés
  const { data, isLoading, isFetching } = useGetMouvementsQuery({
    page: currentPage,
    itemsPerPage: ITEMS_PER_PAGE,
    type: filterType || undefined,
  });

  const isCollection = data && !Array.isArray(data) && "member" in data;
  const items      = isCollection ? (data as any).member     : (Array.isArray(data) ? data : []);
  const totalItems = isCollection ? (data as any).totalItems : items.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  const [createMouvement, { isLoading: isCreating }] = useCreateMouvementMutation();
  const [deleteMouvement, { isLoading: isDeleting }] = useDeleteMouvementMutation();

  const handleCreate = async (values: any) => {
    try {
      await createMouvement(values).unwrap();
      toast.success("Mouvement enregistré");
      setIsCreateOpen(false);
    } catch { toast.error("Erreur lors de l'enregistrement"); }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteMouvement(confirmDelete.id).unwrap();
      toast.success("Mouvement supprimé");
      setConfirmDelete(null);
      if (items.length === 1 && currentPage > 1) setCurrentPage((p) => p - 1);
    } catch { toast.error("Erreur lors de la suppression"); }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="ml-3 text-sm text-gray-500">Chargement…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/*  Stats  */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total entrées"     value={stats.entrees}     icon={TrendingUp}   colorClass="text-green-600" />
        <StatCard label="Total sorties"     value={stats.sorties}     icon={TrendingDown} colorClass="text-red-600"   />
        <StatCard label="Ajustements"       value={stats.ajustements} icon={RefreshCw}    colorClass="text-blue-600"  />
      </div>

      {/*  Header + filtres  */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">{totalItems} mouvement{totalItems > 1 ? "s" : ""}</span>

          {/* Filtre type */}
          <div className="flex gap-1 ml-2">
            {["", "entree", "sortie", "ajustement"].map((t) => (
              <button
                key={t}
                onClick={() => { setFilterType(t); setCurrentPage(1); }}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                  filterType === t
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {t === "" ? "Tous" : typeConfig[t]?.label}
              </button>
            ))}
          </div>
        </div>

        <CanAccess permission="stock.manage">
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-secondary text-white rounded-lg text-sm hover:opacity-90 transition"
          >
            <Plus size={16} /> Nouveau mouvement
          </button>
        </CanAccess>
      </div>

      {isFetching && <div className="text-center py-1 text-xs text-gray-400">Actualisation…</div>}

      {/*  Table  */}
      <Table headers={["ID", "Type", "Matériel", "Quantité", "Référence", "Date", "Effectué par", "Actions"]}>
        {items.map((item: any) => (
          <tr key={item.id ?? item['@id']} className="border-b border-gray-100 hover:bg-gray-50">
            <td className="px-4 py-3 text-sm text-gray-500">{item.id}</td>
            <td className="px-4 py-3"><TypeBadge type={item.type} /></td>
            <td className="px-4 py-3 text-sm font-medium">{item.materiel?.nom ?? "—"}</td>
            <td className="px-4 py-3 text-sm">
              <span className={
                item.type === "entree" ? "text-green-600 font-semibold" :
                item.type === "sortie" ? "text-red-600 font-semibold"   : "text-blue-600 font-semibold"
              }>
                {item.type === "entree" ? "+" : item.type === "sortie" ? "-" : "~"}{item.quantite}
              </span>
            </td>
            <td className="px-4 py-3 text-sm text-gray-500">{item.reference ?? "—"}</td>
            <td className="px-4 py-3 text-sm">
              {new Date(item.createdAt).toLocaleDateString("fr-FR")}
            </td>
            <td className="px-4 py-3 text-sm">
              {item.effectuePar
                ? `${item.effectuePar.firstname} ${item.effectuePar.lastname}`
                : "—"}
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setSelectedMvt(item); setIsDetailOpen(true); }}
                  className="text-secondary hover:text-primary transition"
                  title="Voir détails"
                >
                  <Eye size={17} />
                </button>
                <CanAccess permission="stock.manage">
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

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(p) => { setCurrentPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }}
        />
      )}

      {/*  Drawer : Créer  */}
      <Drawer open={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Nouveau mouvement de stock">
        <MouvementForm onSubmit={handleCreate} isLoading={isCreating} />
      </Drawer>

      {/*  Drawer : Détails  */}
      <Drawer open={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Détails du mouvement">
        {selectedMvt && (
          <div className="space-y-4 text-sm">
            <div className="border-b pb-3">
              <h3 className="font-semibold text-primary mb-2">Mouvement</h3>
              <div className="grid grid-cols-2 gap-2">
                <p className="text-gray-500">ID :</p>       <p>{selectedMvt.id}</p>
                <p className="text-gray-500">Type :</p>     <TypeBadge type={selectedMvt.type} />
                <p className="text-gray-500">Quantité :</p> <p className="font-semibold">{selectedMvt.quantite}</p>
                <p className="text-gray-500">Date :</p>     <p>{new Date(selectedMvt.createdAt).toLocaleDateString("fr-FR")}</p>
                {selectedMvt.reference && (
                  <><p className="text-gray-500">Référence :</p><p>{selectedMvt.reference}</p></>
                )}
                {selectedMvt.motif && (
                  <><p className="text-gray-500">Motif :</p><p>{selectedMvt.motif}</p></>
                )}
              </div>
            </div>
            <div className="border-b pb-3">
              <h3 className="font-semibold text-primary mb-2">Matériel</h3>
              <div className="grid grid-cols-2 gap-2">
                <p className="text-gray-500">Nom :</p> <p className="font-medium">{selectedMvt.materiel?.nom ?? "—"}</p>
              </div>
            </div>
            {selectedMvt.effectuePar && (
              <div>
                <h3 className="font-semibold text-primary mb-2">Effectué par</h3>
                <div className="grid grid-cols-2 gap-2">
                  <p className="text-gray-500">Nom :</p>
                  <p>{selectedMvt.effectuePar.firstname} {selectedMvt.effectuePar.lastname}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/*  Confirm suppression  */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="Supprimer le mouvement"
        message={`Supprimer le mouvement #${confirmDelete?.id} (${confirmDelete?.type} de ${confirmDelete?.quantite} unité(s)) ?`}
        confirmLabel="Supprimer"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}