"use client";

import { useFormik } from "formik";
import * as Yup from "yup";
import { useAppSelector } from "@/store/hooks";
import { selectUser } from "@/store/authSlice";
import { useGetAttributionsQuery } from "@/apis/Attribution.api";
import Button from "@/components/ui/Button";

interface SignalementFormProps {
  onSubmit: (values: any) => void;
  isLoading?: boolean;
}

const schema = Yup.object({
  equipement: Yup.string().required("Équipement requis"),
  description: Yup.string().required("Description requise"),
  priorite: Yup.string().required("Priorité requise"),
});

export default function SignalementForm({ onSubmit, isLoading = false }: SignalementFormProps) {
  const user = useAppSelector(selectUser);

  // Récupérer les attributions actives de l'employé connecté
  const { data: attributionsData } = useGetAttributionsQuery({ page: 1, itemsPerPage: 100 });
  const attributions = (attributionsData?.member ?? []).filter(
    (a: any) =>
      a.employe?.id === user?.id &&
      a.statut !== 'restituee' &&
      a.equipement
  );

  const formik = useFormik({
    initialValues: {
      equipement: "",
      description: "",
      priorite: "normale",
    },
    validationSchema: schema,
    onSubmit: (values) => {
      onSubmit({
        equipement: values.equipement,
        description: values.description,
        priorite: values.priorite,
        signalePar: `/api/users/${user?.id}`,
        statut: "signalee",
      });
    },
  });

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4">

      {/* Équipement */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Équipement concerné <span className="text-red-500">*</span>
        </label>
        {attributions.length === 0 ? (
          <p className="text-sm text-gray-400 italic">
            Aucun équipement attribué. Contactez votre responsable.
          </p>
        ) : (
          <select
            name="equipement"
            value={formik.values.equipement}
            onChange={formik.handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
          >
            <option value="">Sélectionner un équipement</option>
            {attributions.map((a: any) => (
              <option key={a.equipement['@id']} value={a.equipement['@id']}>
                {a.equipement.nom} {a.equipement.marque ? `— ${a.equipement.marque}` : ""} {a.equipement.modele ? `(${a.equipement.modele})` : ""}
              </option>
            ))}
          </select>
        )}
        {formik.touched.equipement && formik.errors.equipement && (
          <p className="text-red-500 text-xs mt-1">{formik.errors.equipement as string}</p>
        )}
      </div>

      {/* Priorité */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Priorité <span className="text-red-500">*</span>
        </label>
        <select
          name="priorite"
          value={formik.values.priorite}
          onChange={formik.handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
        >
          <option value="basse">Basse</option>
          <option value="normale">Normale</option>
          <option value="haute">Haute</option>
          <option value="urgente">Urgente</option>
        </select>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          name="description"
          value={formik.values.description}
          onChange={formik.handleChange}
          rows={4}
          placeholder="Décrivez le problème rencontré…"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
        />
        {formik.touched.description && formik.errors.description && (
          <p className="text-red-500 text-xs mt-1">{formik.errors.description as string}</p>
        )}
      </div>

      <Button disabled={isLoading || attributions.length === 0}>
        {isLoading ? "Envoi…" : "Soumettre le signalement"}
      </Button>
    </form>
  );
}