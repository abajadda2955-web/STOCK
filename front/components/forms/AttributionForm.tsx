"use client";

import { useFormik } from "formik";
import * as Yup from "yup";
import Button from "@/components/ui/Button";
import { useGetMaterielsQuery } from "@/apis/Materiel.api";
import { useGetUsersQuery } from "@/apis/User.api";

interface AttributionFormProps {
  onSubmit: (values: any) => void;
  isLoading?: boolean;
  initialValues?: any;
  mode?: "create" | "edit";
}

const schema = Yup.object({
  employe:  Yup.string().required("Employé requis"),
  equipement: Yup.string().required("Équipement requis"),
  quantite: Yup.number().min(1, "Min 1").required("Quantité requise"),
  motif:    Yup.string().nullable(),
});

export default function AttributionForm({
  onSubmit,
  isLoading = false,
  initialValues,
  mode = "create",
}: AttributionFormProps) {
  // Équipements depuis le stock
  const { data: materielsData } = useGetMaterielsQuery({ itemsPerPage: 100 });
  const equipements = (materielsData?.member ?? []).filter(
    (m: any) => m.categorie === "equipement"
  );

  // Employés
  const { data: usersData } = useGetUsersQuery({ itemsPerPage: 100 });
  const employes = (usersData?.member ?? usersData ?? []).filter(
    (u: any) => u.roles?.includes("ROLE_EMPLOYE")
  );

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      employe:    initialValues?.employe?.["@id"] ?? initialValues?.employe ?? "",
      equipement: initialValues?.equipement?.["@id"] ?? initialValues?.equipement ?? "",
      quantite:   initialValues?.quantite   ?? 1,
      motif:      initialValues?.motif      ?? "",
      observation: initialValues?.observation ?? "",
      statut:     initialValues?.statut     ?? "active",
    },
    validationSchema: schema,
    onSubmit: (values) => {
      onSubmit({
        employe:     values.employe,
        equipement:  values.equipement,
        quantite:    Number(values.quantite),
        motif:       values.motif   || null,
        observation: values.observation || null,
        statut:      values.statut,
      });
    },
  });

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4">

      {/* Employé */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Employé <span className="text-red-500">*</span>
        </label>
        <select
          name="employe"
          value={formik.values.employe}
          onChange={formik.handleChange}
          disabled={mode === "edit"}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-secondary focus:border-secondary disabled:bg-gray-100"
        >
          <option value="">— Sélectionner un employé —</option>
          {employes.map((u: any) => (
            <option key={u.id} value={u["@id"] ?? `/api/users/${u.id}`}>
              {u.firstname} {u.lastname}
            </option>
          ))}
        </select>
        {formik.touched.employe && formik.errors.employe && (
          <p className="text-red-500 text-xs mt-1">{formik.errors.employe as string}</p>
        )}
      </div>

      {/* Équipement */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Équipement <span className="text-red-500">*</span>
        </label>
        <select
          name="equipement"
          value={formik.values.equipement}
          onChange={formik.handleChange}
          disabled={mode === "edit"}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-secondary focus:border-secondary disabled:bg-gray-100"
        >
          <option value="">— Sélectionner un équipement —</option>
          {equipements.map((e: any) => (
            <option key={e.id} value={e["@id"] ?? `/api/equipements/${e.id}`}>
              {e.nom} {e.marque ? `— ${e.marque}` : ""}
            </option>
          ))}
        </select>
        {formik.touched.equipement && formik.errors.equipement && (
          <p className="text-red-500 text-xs mt-1">{formik.errors.equipement as string}</p>
        )}
      </div>

      {/* Quantité */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Quantité <span className="text-red-500">*</span>
        </label>
        <input
          type="number" name="quantite" min={1}
          value={formik.values.quantite}
          onChange={formik.handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-secondary focus:border-secondary"
        />
        {formik.touched.quantite && formik.errors.quantite && (
          <p className="text-red-500 text-xs mt-1">{formik.errors.quantite as string}</p>
        )}
      </div>

      {/* Motif */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Motif</label>
        <input
          type="text" name="motif"
          value={formik.values.motif}
          onChange={formik.handleChange}
          placeholder="Raison de l'attribution…"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
      </div>

      {/* Observation */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Observation</label>
        <textarea
          name="observation" rows={2}
          value={formik.values.observation}
          onChange={formik.handleChange}
          placeholder="Notes complémentaires…"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
        />
      </div>

      <Button disabled={isLoading}>
        {isLoading
          ? (mode === "edit" ? "Modification…" : "Attribution…")
          : (mode === "edit" ? "Enregistrer" : "Attribuer l'équipement")}
      </Button>
    </form>
  );
}