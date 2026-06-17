"use client";

import { useState } from "react";
import { Eye, Plus, CheckCircle, XCircle, Truck } from "lucide-react";
import { toast } from "react-hot-toast";
import {
  useGetDemandesQuery,
  useActionDemandeMutation,
  useCreateDemandeMutation,
} from "@/apis/Demande.api";
import { useRole } from "@/config/useRole";
import Table from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import Drawer from "@/components/ui/Drawer";
import CanAccess from "@/hooks/CanAccess";
import DemandeForm from "@/components/forms/demandes/DemandeForm";
import DemandeDetails from "@/components/forms/demandes/DemandeDetails";
import ActionModal from "@/components/forms/demandes/ActionModal";

const ITEMS_PER_PAGE = 10;

// ─── Config statuts ───────────────────────────────────────────────────────────

const statutBadge: Record<string, { label: string; class: string }> = {
  soumise:               { label: "Soumise",           class: "bg-gray-100 text-gray-700" },
  approuvee_responsable: { label: "Approuvée (Resp.)", class: "bg-blue-100 text-blue-700" },
  refusee_responsable:   { label: "Refusée (Resp.)",   class: "bg-red-100 text-red-700" },
  approuvee_admin:       { label: "Approuvée (Admin)", class: "bg-green-100 text-green-700" },
  refusee_admin:         { label: "Refusée (Admin)",   class: "bg-red-100 text-red-700" },
  livree:                { label: "Livrée",            class: "bg-emerald-100 text-emerald-700" },
};

// Filtres disponibles selon le rôle
const FILTRES_ADMIN = [
  { key: "",                     label: "Tous" },
  { key: "approuvee_responsable", label: "À traiter" },
  { key: "approuvee_admin",       label: "Approuvées" },
  { key: "refusee_admin",         label: "Refusées" },
  { key: "livree",                label: "Livrées" },
  { key: "soumise",               label: "Soumises (Resp.)" },
];

const FILTRES_RESPONSABLE = [
  { key: "",                     label: "Tous" },
  { key: "soumise",              label: "Soumises" },
  { key: "approuvee_responsable", label: "Approuvées" },
  { key: "refusee_responsable",  label: "Refusées" },
  { key: "approuvee_admin",      label: "Validées (Admin)" },
  { key: "livree",               label: "Livrées" },
];

const FILTRES_EMPLOYE = [
  { key: "",                     label: "Tous" },
  { key: "soumise",              label: "En attente" },
  { key: "approuvee_responsable", label: "Approuvées" },
  { key: "approuvee_admin",      label: "Validées" },
  { key: "refusee_responsable",  label: "Refusées (Resp.)" },
  { key: "refusee_admin",        label: "Refusées (Admin)" },
  { key: "livree",               label: "Livrées" },
];

function StatutBadge({ statut }: { statut: string }) {
  const s = statutBadge[statut] ?? { label: statut, class: "bg-gray-100 text-gray-600" };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.class}`}>
      {s.label}
    </span>
  );
}

function LignesResume({ lignes }: { lignes: any[] }) {
  if (!lignes?.length) return <span className="text-gray-400">—</span>;
  const premier = lignes[0].materiel?.nom ?? lignes[0].nomLibre ?? "—";
  const reste   = lignes.length - 1;
  return (
    <span className="text-sm text-gray-700">
      {premier}
      {reste > 0 && <span className="ml-1 text-xs text-gray-400 font-medium">+{reste}</span>}
    </span>
  );
}

function demandeurEstResponsable(item: any): boolean {
  return Array.isArray(item.demandeur?.roles) &&
    item.demandeur.roles.includes("ROLE_RESPONSABLE");
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DemandesPage() {
  const { isAdmin, isResponsable, isEmploye, user } = useRole();
  const [currentPage, setCurrentPage] = useState(1);
  const [filterStatut, setFilterStatut] = useState("");

  const [selectedDemande, setSelectedDemande] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen]       = useState(false);
  const [isCreateOpen, setIsCreateOpen]       = useState(false);
  const [actionModal, setActionModal] = useState<{
    open: boolean;
    demande: any | null;
    type: "approuver_responsable" | "refuser_responsable" | "approuver_admin" | "refuser_admin" | "livrer" | null;
  }>({ open: false, demande: null, type: null });

  const { data, isLoading, isFetching } = useGetDemandesQuery({
    page: currentPage,
    itemsPerPage: ITEMS_PER_PAGE,
    statut: filterStatut || undefined,
  });

  const [createDemande, { isLoading: isCreating }] = useCreateDemandeMutation();
  const [actionDemande, { isLoading: isActioning }] = useActionDemandeMutation();

  const isCollection = data && !Array.isArray(data) && "member" in data;
  const items        = isCollection ? (data as any).member     : (Array.isArray(data) ? data : []);
  const totalItems   = isCollection ? (data as any).totalItems : items.length;
  const totalPages   = Math.ceil(totalItems / ITEMS_PER_PAGE);

  const isOwnDemande = (item: any): boolean =>
    !!user?.id && item.demandeur?.id === user.id;

  const handleFilterChange = (statut: string) => {
    setFilterStatut(statut);
    setCurrentPage(1);
  };

  const handleCreate = async (values: any) => {
    try {
      await createDemande(values).unwrap();
      toast.success("Demande créée avec succès");
      setIsCreateOpen(false);
    } catch {
      toast.error("Erreur lors de la création");
    }
  };

  const handleAction = async (commentaire?: string) => {
    if (!actionModal.demande || !actionModal.type) return;
    try {
      await actionDemande({
        id: actionModal.demande.id,
        action: actionModal.type,
        commentaire,
      }).unwrap();
      toast.success("Action effectuée avec succès");
      setActionModal({ open: false, demande: null, type: null });
    } catch {
      toast.error("Erreur lors de l'action");
    }
  };

  const headers = [
    "ID", "Date", "Matériels", "Priorité", "Statut",
    ...(isResponsable || isAdmin ? ["Demandeur"] : []),
    "Actions",
  ];

  // Filtres selon le rôle
  const filtres = isAdmin
    ? FILTRES_ADMIN
    : isResponsable
    ? FILTRES_RESPONSABLE
    : FILTRES_EMPLOYE;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="ml-3 text-sm text-gray-500">Chargement des demandes…</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">
          {totalItems} demande{totalItems > 1 ? "s" : ""}
          {isAdmin ? " à traiter" : ""}
        </p>
        <CanAccess permission="demandes.create">
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-secondary text-white rounded-lg text-sm hover:opacity-90 transition"
          >
            <Plus size={16} />
            Nouvelle demande
          </button>
        </CanAccess>
      </div>

      {/* Filtres statut */}
      <div className="flex flex-wrap items-center gap-1.5">
        {filtres.map((f) => (
          <button
            key={f.key}
            onClick={() => handleFilterChange(f.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              filterStatut === f.key
                ? "bg-primary text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isFetching && (
        <div className="text-center py-1 text-xs text-gray-400">Actualisation…</div>
      )}

      {/* Table */}
      <Table headers={headers}>
        {items.map((item: any) => {
          const ownDemande     = isOwnDemande(item);
          const demandeDeRespo = demandeurEstResponsable(item);

          return (
            <tr key={item.id ?? item['@id']} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="px-4 py-3 text-sm text-gray-500">{item.id}</td>
              <td className="px-4 py-3 text-sm text-gray-700">
                {new Date(item.createdAt).toLocaleDateString("fr-FR")}
              </td>
              <td className="px-4 py-3">
                <LignesResume lignes={item.lignes ?? []} />
              </td>
              <td className="px-4 py-3 text-sm capitalize text-gray-700">{item.priorite}</td>
              <td className="px-4 py-3">
                <StatutBadge statut={item.statut} />
              </td>
              {(isResponsable || isAdmin) && (
                <td className="px-4 py-3 text-sm text-gray-700">
                  {item.demandeur?.firstname} {item.demandeur?.lastname}
                </td>
              )}
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setSelectedDemande(item); setIsDetailOpen(true); }}
                    className="text-secondary hover:text-primary transition"
                    title="Voir les détails"
                  >
                    <Eye size={17} />
                  </button>

                  <CanAccess permission="demandes.process_level1">
                    {item.statut === "soumise" && !ownDemande && !demandeDeRespo && (
                      <>
                        <button
                          onClick={() => setActionModal({ open: true, demande: item, type: "approuver_responsable" })}
                          className="text-green-500 hover:text-green-700 transition"
                          title="Approuver"
                        >
                          <CheckCircle size={17} />
                        </button>
                        <button
                          onClick={() => setActionModal({ open: true, demande: item, type: "refuser_responsable" })}
                          className="text-red-500 hover:text-red-700 transition"
                          title="Refuser"
                        >
                          <XCircle size={17} />
                        </button>
                      </>
                    )}
                    {item.statut === "approuvee_admin" && (
                      <button
                        onClick={() => setActionModal({ open: true, demande: item, type: "livrer" })}
                        className="text-emerald-500 hover:text-emerald-700 transition"
                        title="Marquer comme livrée"
                      >
                        <Truck size={17} />
                      </button>
                    )}
                  </CanAccess>

                  <CanAccess permission="demandes.process_level2">
                    {(
                      item.statut === "approuvee_responsable" ||
                      (item.statut === "soumise" && demandeDeRespo)
                    ) && (
                      <>
                        <button
                          onClick={() => setActionModal({ open: true, demande: item, type: "approuver_admin" })}
                          className="text-green-500 hover:text-green-700 transition"
                          title="Valider"
                        >
                          <CheckCircle size={17} />
                        </button>
                        <button
                          onClick={() => setActionModal({ open: true, demande: item, type: "refuser_admin" })}
                          className="text-red-500 hover:text-red-700 transition"
                          title="Refuser"
                        >
                          <XCircle size={17} />
                        </button>
                      </>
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

      <Drawer open={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Nouvelle demande">
        <DemandeForm onSubmit={handleCreate} isLoading={isCreating} />
      </Drawer>

      <Drawer open={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Détails de la demande">
        {selectedDemande && <DemandeDetails demande={selectedDemande} />}
      </Drawer>

      <ActionModal
        open={actionModal.open}
        type={actionModal.type}
        isLoading={isActioning}
        onConfirm={handleAction}
        onCancel={() => setActionModal({ open: false, demande: null, type: null })}
      />
    </div>
  );
}