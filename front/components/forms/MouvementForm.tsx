"use client";

import { useFormik } from "formik";
import * as Yup from "yup";
import Button from "@/components/ui/Button";
import { useGetMaterielsQuery } from "@/apis/Materiel.api";
import { useAppSelector } from "@/store/hooks";
import { selectUser } from "@/store/authSlice";

const schema = Yup.object({
  type:      Yup.string().required("Type requis"),
  materiel:  Yup.string().required("Matériel requis"),
  quantite:  Yup.number().min(1, "Min 1").required("Quantité requise"),
  motif:     Yup.string().nullable(),
  reference: Yup.string().nullable(),
});

const typeConfig = [
  { value: "entree",      label: "Entrée",      class: "border-green-400 bg-green-50 text-green-700"  },
  { value: "sortie",      label: "Sortie",      class: "border-red-400 bg-red-50 text-red-700"        },
  { value: "ajustement",  label: "Ajustement",  class: "border-blue-400 bg-blue-50 text-blue-700"     },
];

export default function MouvementForm({
  onSubmit,
  isLoading = false,
}: {
  onSubmit: (values: any) => void;
  isLoading?: boolean;
}) {
  const user = useAppSelector(selectUser);
  const { data: materielsData } = useGetMaterielsQuery({ itemsPerPage: 100 });
  const materiels: any[] = materielsData?.member ?? [];

  const formik = useFormik({
    initialValues: {
      type:      "",
      materiel:  "",
      quantite:  1,
      motif:     "",
      reference: "",
    },
    validationSchema: schema,
    onSubmit: (values) => {
      onSubmit({
        type:        values.type,
        materiel:    values.materiel,
        quantite:    Number(values.quantite),
        motif:       values.motif     || null,
        reference:   values.reference || null,
        effectuePar: `/api/users/${user?.id}`,
      });
    },
  });

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4">

      {/* Type de mouvement */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Type <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {typeConfig.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => formik.setFieldValue("type", t.value)}
              className={`p-2.5 rounded-lg border-2 text-sm font-medium transition ${
                formik.values.type === t.value
                  ? t.class
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {formik.touched.type && formik.errors.type && (
          <p className="text-red-500 text-xs mt-1">{formik.errors.type as string}</p>
        )}
      </div>

      {/* Matériel */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Matériel <span className="text-red-500">*</span>
        </label>
        <select
          name="materiel"
          value={formik.values.materiel}
          onChange={formik.handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-secondary focus:border-secondary"
        >
          <option value="">— Sélectionner —</option>
          {materiels.map((m: any) => (
            <option key={m.id} value={m["@id"] ?? `/api/materiels/${m.id}`}>
              {m.nom} ({m.categorie})
            </option>
          ))}
        </select>
        {formik.touched.materiel && formik.errors.materiel && (
          <p className="text-red-500 text-xs mt-1">{formik.errors.materiel as string}</p>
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

      {/* Référence */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Référence</label>
        <input
          type="text" name="reference"
          value={formik.values.reference}
          onChange={formik.handleChange}
          placeholder="N° bon de livraison, commande…"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
      </div>

      {/* Motif */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Motif</label>
        <textarea
          name="motif" rows={2}
          value={formik.values.motif}
          onChange={formik.handleChange}
          placeholder="Raison du mouvement…"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
        />
      </div>

      <Button disabled={isLoading}>
        {isLoading ? "Enregistrement…" : "Enregistrer le mouvement"}
      </Button>
    </form>
  );
}