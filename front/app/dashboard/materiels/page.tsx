"use client";

import { useState } from "react";
import { useGetMaterielsQuery,
        useUpdateMaterielMutation,
        useDeleteMaterielMutation
} from "@/apis/Materiel.api";
import { useCreateEquipementMutation } from "@/apis/Equipement.api";
import { useCreateFournitureMutation } from "@/apis/Fourniture.api";
import { useCreateCuisineMutation } from "@/apis/Cuisine.api";
import { useCreateMenageMutation } from "@/apis/Menage.api";
import Table from "../../../components/ui/Table";
import Pagination from "../../../components/ui/Pagination";
import Drawer from "../../../components/ui/Drawer";
import MaterielForm from "../../../components/forms/MaterielForm";
import ConfirmDialog from "../../../components/ui/Confirmdialog";
import { useRole } from "@/config/useRole";
import { toast } from "react-hot-toast";
import { Eye, Trash2, NotebookPen } from "lucide-react";

const ITEMS_PER_PAGE = 10;

const categorieLabels: Record<string, string> = {
  equipement: "Équipement",
  fourniture: "Fourniture",
  cuisine:    "Cuisine",
  menage:     "Ménage",
};

//  Détails spécifiques par catégorie 

function DetailsEquipement({ item }: { item: any }) {
  return (
    <div className="border-t pt-3">
      <h3 className="font-semibold text-primary mb-2 text-sm">Caractéristiques techniques</h3>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <p className="text-gray-500">Modèle :</p>            <p>{item.modele || "—"}</p>
        <p className="text-gray-500">Marque :</p>            <p>{item.marque || "—"}</p>
        <p className="text-gray-500">Numéro de série :</p>   <p>{item.numeroSerie || "—"}</p>
        <p className="text-gray-500">État :</p>              <p className="capitalize">{item.etat || "—"}</p>
        <p className="text-gray-500">Date d'achat :</p>      <p>{item.dateAchat ? new Date(item.dateAchat).toLocaleDateString("fr-FR") : "—"}</p>
        <p className="text-gray-500">Fin de garantie :</p>   <p>{item.dateFinGarantie ? new Date(item.dateFinGarantie).toLocaleDateString("fr-FR") : "—"}</p>
      </div>
    </div>
  );
}

function DetailsFourniture({ item }: { item: any }) {
  return (
    <div className="border-t pt-3">
      <h3 className="font-semibold text-primary mb-2 text-sm">Informations complémentaires</h3>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <p className="text-gray-500">Unité :</p>             <p>{item.unite || "—"}</p>
        <p className="text-gray-500">Quantité :</p>          <p>{item.quantity ?? "—"}</p>
        <p className="text-gray-500">Date d'expiration :</p> <p>{item.dateExpiration ? new Date(item.dateExpiration).toLocaleDateString("fr-FR") : "—"}</p>
      </div>
    </div>
  );
}

function DetailsCuisine({ item }: { item: any }) {
  return (
    <div className="border-t pt-3">
      <h3 className="font-semibold text-primary mb-2 text-sm">Informations complémentaires</h3>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <p className="text-gray-500">Unité :</p>    <p>{item.unite || "—"}</p>
        <p className="text-gray-500">Quantité :</p> <p>{item.quantity ?? "—"}</p>
      </div>
    </div>
  );
}

function DetailsMenage({ item }: { item: any }) {
  return (
    <div className="border-t pt-3">
      <h3 className="font-semibold text-primary mb-2 text-sm">Informations complémentaires</h3>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <p className="text-gray-500">Type d'usage :</p>      <p>{item.typeUsage || "—"}</p>
        <p className="text-gray-500">Volume :</p>            <p>{item.volume ? `${item.volume} L` : "—"}</p>
        <p className="text-gray-500">Quantité :</p>          <p>{item.quantity ?? "—"}</p>
        <p className="text-gray-500">Date d'expiration :</p> <p>{item.dateExpiration ? new Date(item.dateExpiration).toLocaleDateString("fr-FR") : "—"}</p>
      </div>
    </div>
  );
}

//  Page principale 

export default function MaterielsPage() {
  const { can } = useRole();  // ← hook RBAC

  const [currentPage, setCurrentPage]           = useState(1);
  const [selectedMateriel, setSelectedMateriel] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen]         = useState(false);
  const [isDrawerOpen, setIsDrawerOpen]         = useState(false);
  const [isEditOpen, setIsEditOpen]             = useState(false);
  const [materielToEdit, setMaterielToEdit]     = useState<any>(null);
  const [isConfirmOpen, setIsConfirmOpen]       = useState(false);
  const [materielToDelete, setMaterielToDelete] = useState<any>(null);

  const [nom, setNom] = useState("");
  const [prixMin, setPrixMin] = useState("");
  const [prixMax, setPrixMax] = useState("");

  const { data, isLoading, isFetching } = useGetMaterielsQuery({
    page: currentPage,
    itemsPerPage: ITEMS_PER_PAGE,
    nom,
    prixMin,
    prixMax,
  });
  const [activeTab, setActiveTab] = useState("all");

  const [createEquipement, { isLoading: isCreatingEquipement }] = useCreateEquipementMutation();
  const [createFourniture, { isLoading: isCreatingFourniture }] = useCreateFournitureMutation();
  const [createCuisine,    { isLoading: isCreatingCuisine    }] = useCreateCuisineMutation();
  const [createMenage,     { isLoading: isCreatingMenage     }] = useCreateMenageMutation();
  const isCreating = isCreatingEquipement || isCreatingFourniture || isCreatingCuisine || isCreatingMenage;

  const [updateMateriel, { isLoading: isUpdating }] = useUpdateMaterielMutation();
  const [deleteMateriel, { isLoading: isDeleting }] = useDeleteMaterielMutation();

  const isCollection = data && !Array.isArray(data) && 'member' in data;
  const items      = isCollection ? (data as any).member     : (Array.isArray(data) ? data : []);
  const filteredItems =
  activeTab === "all"
    ? items
    : items.filter((item: any) => item.categorie === activeTab);

  const totalItems = isCollection ? (data as any).totalItems : items.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);



  const handleSubmit = async (categorie: string, values: any) => {
    try {
      switch (categorie) {
        case "equipement": await createEquipement(values).unwrap(); break;
        case "fourniture": await createFourniture(values).unwrap(); break;
        case "cuisine":    await createCuisine(values).unwrap();    break;
        case "menage":     await createMenage(values).unwrap();     break;
        default: return;
      }
      toast.success("Matériel créé avec succès");
      setIsDrawerOpen(false);
    } catch {
      toast.error("Erreur lors de la création");
    }
  };

  const openEditDrawer = (item: any) => {
    setMaterielToEdit(item);
    setIsEditOpen(true);
  };

  const handleEdit = async (categorie: string, values: any) => {
    if (!materielToEdit) return;
    try {
      await updateMateriel({
        id: materielToEdit.id,
        categorie: materielToEdit.categorie,
        data: values,
      }).unwrap();
      toast.success("Matériel mis à jour avec succès");
      setIsEditOpen(false);
    } catch {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const handleDeleteClick   = (item: any) => { setMaterielToDelete(item); setIsConfirmOpen(true); };
  const handleDeleteConfirm = async () => {
    if (!materielToDelete) return;
    try {
      await deleteMateriel({ id: materielToDelete.id, categorie: materielToDelete.categorie }).unwrap();
      toast.success("Matériel supprimé");
      setIsConfirmOpen(false);
      setMaterielToDelete(null);
      if (items.length === 1 && currentPage > 1) setCurrentPage(p => p - 1);
    } catch {
      toast.error("Erreur lors de la suppression");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="ml-3 text-sm text-gray-500">Chargement des matériels…</span>
      </div>
    );
  }
// tabulation 
  const tabs = [
  { key: "all", label: "Tous" },
  { key: "equipement", label: "Équipements" },
  { key: "fourniture", label: "Fournitures" },
  { key: "cuisine", label: "Cuisine" },
  { key: "menage", label: "Ménage" },
];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-gray-500">
          {totalItems} matériel{totalItems > 1 ? "s" : ""} au total
        </p>

        {/*  Bouton visible seulement pour RESPONSABLE */}
        {can("materiels.create") && (
          <button
            onClick={() => setIsDrawerOpen(true)}
            className="px-4 py-2 bg-secondary text-white rounded-lg text-sm hover:opacity-90 transition"
          >
            + Nouveau matériel
          </button>
        )}
      </div>

      {isFetching && (
        <div className="text-center py-2 text-xs text-gray-400">Actualisation…</div>
      )}
      
      <div className="flex gap-2 mb-4 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition
            ${
              activeTab === tab.key
                ? "bg-secondary text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="bg-white p-4 rounded-xl border mb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

          <input
            type="text"
            placeholder="Rechercher par nom..."
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            className="border rounded-lg px-3 py-2"
          />

          <input
            type="number"
            placeholder="Prix min"
            value={prixMin}
            onChange={(e) => setPrixMin(e.target.value)}
            className="border rounded-lg px-3 py-2"
          />

          <input
            type="number"
            placeholder="Prix max"
            value={prixMax}
            onChange={(e) => setPrixMax(e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
        </div>
      </div>


      <Table headers={["ID", "Nom", "Catégorie", "Qté disponible", "Prix (DH)", "Actions"]}>
        {filteredItems.map((item: any) => (
          <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
            <td className="px-4 py-3 text-sm text-gray-500">{item.id}</td>
            <td className="px-4 py-3 font-medium text-sm">{item.nom}</td>
            <td className="px-4 py-3">
              <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">
                {categorieLabels[item.categorie] || item.categorie}
              </span>
            </td>
            <td className="px-4 py-3 text-sm">{item.quantiteDisponible}</td>
            <td className="px-4 py-3 text-sm">{item.prixUnitaire} DH</td>
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">

                {/* Détails : visible par tous (ADMIN + RESPONSABLE) */}
                <button
                  onClick={() => { setSelectedMateriel(item); setIsDetailOpen(true); }}
                  className="text-secondary hover:text-primary transition"
                  title="Voir détails"
                >
                  <Eye size={18} />
                </button>

                {/*  Modifier : RESPONSABLE seulement */}
                {can("materiels.edit") && (
                  <button
                    onClick={() => openEditDrawer(item)}
                    className="text-amber-500 hover:text-amber-700 transition"
                    title="Modifier"
                  >
                    <NotebookPen size={18} />
                  </button>
                )}

                {/* ✅ Supprimer : RESPONSABLE seulement */}
                {can("materiels.delete") && (
                  <button
                    onClick={() => handleDeleteClick(item)}
                    className="text-red-500 hover:text-red-700 transition"
                    title="Supprimer"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </Table>

      {totalPages > 1 && (
        <div className="mt-4">
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={p => { setCurrentPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
        </div>
      )}
      {totalPages > 1 && (
        <p className="text-xs text-gray-400 text-center mt-2">
          Page {currentPage} sur {totalPages} — {(currentPage - 1) * ITEMS_PER_PAGE + 1} à{" "}
          {Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} sur {totalItems}
        </p>
      )}

      {/* Drawer : Créer */}
      <Drawer open={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} title="Nouveau matériel">
        <MaterielForm onSubmit={handleSubmit} isLoading={isCreating} />
      </Drawer>

      {/* Drawer : Modifier */}
      <Drawer open={isEditOpen} onClose={() => { setIsEditOpen(false); setMaterielToEdit(null); }} title={`Modifier — ${materielToEdit?.nom ?? ""}`}>
        {materielToEdit && (
          <MaterielForm mode="edit" initialValues={materielToEdit} onSubmit={handleEdit} isLoading={isUpdating} />
        )}
      </Drawer>

      {/* Drawer : Détails complets */}
      <Drawer open={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Détails du matériel">
        {selectedMateriel && (
          <div className="space-y-4">

            {/* Infos générales */}
            <div className="border-b pb-3">
              <h3 className="font-semibold text-primary mb-2 text-sm">Informations générales</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <p className="text-gray-500">Nom :</p>        <p className="font-medium">{selectedMateriel.nom}</p>
                <p className="text-gray-500">Catégorie :</p>  <p>{categorieLabels[selectedMateriel.categorie] || selectedMateriel.categorie}</p>
                <p className="text-gray-500">Description :</p><p>{selectedMateriel.description || "—"}</p>
                <p className="text-gray-500">Prix unitaire :</p><p>{selectedMateriel.prixUnitaire} DH</p>
                <p className="text-gray-500">Consommable :</p><p>{selectedMateriel.estConsommable ? "Oui" : "Non"}</p>
                <p className="text-gray-500">Date création :</p><p>{new Date(selectedMateriel.createdAt).toLocaleDateString("fr-FR")}</p>
              </div>
            </div>

            {/* Stock */}
            <div className="border-b pb-3">
              <h3 className="font-semibold text-primary mb-2 text-sm">Stock</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <p className="text-gray-500">Quantité totale :</p>     <p>{selectedMateriel.quantiteTotale}</p>
                <p className="text-gray-500">Quantité disponible :</p> <p>{selectedMateriel.quantiteDisponible}</p>
                <p className="text-gray-500">Quantité en usage :</p>   <p>{selectedMateriel.quantiteEnUsage || 0}</p>
                <p className="text-gray-500">Quantité en panne :</p>   <p>{selectedMateriel.quantiteEnPanne || 0}</p>
                <p className="text-gray-500">Seuil d'alerte :</p>      <p>{selectedMateriel.seuilAlerte || 5}</p>
              </div>
            </div>

            {/* Champs spécifiques par catégorie */}
            {selectedMateriel.categorie === "equipement" && <DetailsEquipement item={selectedMateriel} />}
            {selectedMateriel.categorie === "fourniture"  && <DetailsFourniture  item={selectedMateriel} />}
            {selectedMateriel.categorie === "cuisine"     && <DetailsCuisine     item={selectedMateriel} />}
            {selectedMateriel.categorie === "menage"      && <DetailsMenage      item={selectedMateriel} />}

          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Supprimer le matériel"
        message={`Êtes-vous sûr de vouloir supprimer "${materielToDelete?.nom}" ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setIsConfirmOpen(false); setMaterielToDelete(null); }}
      />
    </div>
  );
}