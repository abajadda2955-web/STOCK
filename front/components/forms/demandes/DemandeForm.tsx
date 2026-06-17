"use client";

import { useFormik } from "formik";
import * as Yup from "yup";
import { Plus, Trash2, Package, PenLine } from "lucide-react";
import Button from "@/components/ui/Button";
import { useAppSelector } from "@/store/hooks";
import { selectUser } from "@/store/authSlice";
import { useRole } from "@/config/useRole";
import { useGetMaterielsQuery } from "@/apis/Materiel.api";

//  Types 

interface Ligne {
  materiel: string | null;    // IRI ex: "/api/materiels/3" — responsable uniquement
  nomLibre: string;           // saisie libre — employé (toujours) + responsable (fallback)
  quantiteDemandee: number;
  unite: string;
  note: string;
}

interface DemandeFormProps {
  onSubmit: (values: any) => void;
  isLoading?: boolean;
}

//  Constantes 

const LIGNE_VIDE: Ligne = {
  materiel: null,
  nomLibre: "",
  quantiteDemandee: 1,
  unite: "",
  note: "",
};

// Catégories accessibles selon le rôle
const CATEGORIES_RESPONSABLE = ["fourniture", "cuisine", "menage"];
const CATEGORIES_EMPLOYE: string[] = []; // employé → saisie libre uniquement

//  Validation 

const schema = Yup.object({
  priorite: Yup.string().required("Priorité requise"),
  note: Yup.string().nullable(),
  lignes: Yup.array()
    .of(
      Yup.object({
        quantiteDemandee: Yup.number()
          .min(1, "La quantité doit être ≥ 1")
          .required("Quantité requise"),
        nomLibre: Yup.string().when("materiel", {
          is: (v: string | null) => !v,
          then: (s) => s.required("Le nom du matériel est obligatoire"),
          otherwise: (s) => s.nullable(),
        }),
      })
    )
    .min(1, "Ajoutez au moins un matériel"),
});

//  Composant 

export default function DemandeForm({ onSubmit, isLoading = false }: DemandeFormProps) {
  const user = useAppSelector(selectUser);
  const { isResponsable } = useRole();

  // Chargement du stock — uniquement pour le responsable
  const { data: materielsData } = useGetMaterielsQuery(
    { page: 1, itemsPerPage: 200 },
    { skip: !isResponsable }
  );

  // Filtrer par catégories autorisées pour le responsable
  const allMateriels: any[] = materielsData?.member ?? [];
  const materielsDisponibles = isResponsable
    ? allMateriels.filter((m) =>
        CATEGORIES_RESPONSABLE.includes(m.categorie?.toLowerCase() ?? "")
      )
    : [];

  //  Formik 

  const formik = useFormik({
    initialValues: {
      priorite: "normale",
      note: "",
      lignes: [{ ...LIGNE_VIDE }] as Ligne[],
    },
    validationSchema: schema,
    onSubmit: (values) => {
      const payload = {
        priorite: values.priorite,
        note: values.note || null,
        demandeur: `/api/users/${user?.id}`,
        lignes: values.lignes.map((l) => ({
          ...(l.materiel ? { materiel: l.materiel } : { nomLibre: l.nomLibre }),
          quantiteDemandee: l.quantiteDemandee,
          ...(l.unite ? { unite: l.unite } : {}),
          ...(l.note ? { note: l.note } : {}),
        })),
      };
      onSubmit(payload);
    },
  });

  //  Helpers 

  const addLigne = () =>
    formik.setFieldValue("lignes", [...formik.values.lignes, { ...LIGNE_VIDE }]);

  const removeLigne = (index: number) =>
    formik.setFieldValue(
      "lignes",
      formik.values.lignes.filter((_, i) => i !== index)
    );

  const setLigneField = (index: number, field: keyof Ligne, value: any) =>
    formik.setFieldValue(`lignes.${index}.${field}`, value);

  const getLigneError = (index: number, field: keyof Ligne): string | undefined => {
    const err = formik.errors.lignes?.[index];
    if (err && typeof err === "object") return (err as any)[field];
    return undefined;
  };

  //  Render 

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-5">

      {/* Bandeau contextuel selon le rôle */}
      <div className={`flex items-start gap-2 px-3 py-2 rounded-lg text-xs ${
        isResponsable
          ? "bg-blue-50 text-blue-700 border border-blue-100"
          : "bg-amber-50 text-amber-700 border border-amber-100"
      }`}>
        {isResponsable ? <Package size={14} className="mt-0.5 shrink-0" /> : <PenLine size={14} className="mt-0.5 shrink-0" />}
        <span>
          {isResponsable
            ? "Vous pouvez sélectionner des matériels consommables depuis le stock ou saisir un nom libre."
            : "Saisissez les matériels dont vous avez besoin. Le responsable vérifiera leur disponibilité."}
        </span>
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
        {formik.touched.priorite && formik.errors.priorite && (
          <p className="text-red-500 text-xs mt-1">{formik.errors.priorite}</p>
        )}
      </div>

      {/* Note globale */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Note <span className="text-gray-400 font-normal">(optionnelle)</span>
        </label>
        <textarea
          name="note"
          value={formik.values.note}
          onChange={formik.handleChange}
          rows={2}
          placeholder="Précisions sur la demande…"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
        />
      </div>

      {/* ── Lignes ── */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium text-gray-700">
            Matériels demandés <span className="text-red-500">*</span>
          </label>
          <button
            type="button"
            onClick={addLigne}
            className="flex items-center gap-1 text-xs text-secondary hover:text-primary font-medium transition"
          >
            <Plus size={13} /> Ajouter une ligne
          </button>
        </div>

        {typeof formik.errors.lignes === "string" && (
          <p className="text-red-500 text-xs mb-2">{formik.errors.lignes}</p>
        )}

        <div className="space-y-3">
          {formik.values.lignes.map((ligne, index) => (
            <div
              key={index}
              className="border border-gray-200 rounded-xl p-3 space-y-2 bg-gray-50"
            >
              {/* ── RESPONSABLE : select stock OU saisie libre ── */}
              {isResponsable ? (
                <div className="grid grid-cols-2 gap-2">
                  {/* Select stock */}
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Depuis le stock</label>
                    <select
                      value={ligne.materiel ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setLigneField(index, "materiel", val || null);
                        if (val) setLigneField(index, "nomLibre", "");
                      }}
                      className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
                    >
                      <option value="">— ou saisie libre —</option>
                      {materielsDisponibles.map((m: any) => (
                        <option key={m.id} value={`/api/materiels/${m.id}`}>
                          {m.nom}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Nom libre si rien sélectionné */}
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">
                      Nom libre {!ligne.materiel && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="text"
                      value={ligne.nomLibre}
                      onChange={(e) => setLigneField(index, "nomLibre", e.target.value)}
                      disabled={!!ligne.materiel}
                      placeholder={ligne.materiel ? "Matériel sélectionné" : "Ex : Stylos bleus"}
                      className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm disabled:bg-gray-100 disabled:text-gray-400 focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
                    />
                    {getLigneError(index, "nomLibre") && (
                      <p className="text-red-500 text-xs mt-0.5">{getLigneError(index, "nomLibre")}</p>
                    )}
                  </div>
                </div>
              ) : (
                /* ── EMPLOYÉ : saisie libre uniquement ── */
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">
                    Matériel demandé <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={ligne.nomLibre}
                    onChange={(e) => setLigneField(index, "nomLibre", e.target.value)}
                    placeholder="Ex : Ordinateur portable, Chaise ergonomique…"
                    className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
                  />
                  {getLigneError(index, "nomLibre") && (
                    <p className="text-red-500 text-xs mt-0.5">{getLigneError(index, "nomLibre")}</p>
                  )}
                </div>
              )}

              {/* Quantité + Unité */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">
                    Quantité <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={ligne.quantiteDemandee}
                    onChange={(e) =>
                      setLigneField(index, "quantiteDemandee", parseInt(e.target.value) || 1)
                    }
                    className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
                  />
                  {getLigneError(index, "quantiteDemandee") && (
                    <p className="text-red-500 text-xs mt-0.5">{getLigneError(index, "quantiteDemandee")}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Unité</label>
                  <input
                    type="text"
                    value={ligne.unite}
                    onChange={(e) => setLigneField(index, "unite", e.target.value)}
                    placeholder="pièce, boîte, kg…"
                    className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
                  />
                </div>
              </div>

              {/* Note de ligne + Supprimer */}
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={ligne.note}
                  onChange={(e) => setLigneField(index, "note", e.target.value)}
                  placeholder="Précision sur cette ligne (optionnel)"
                  className="flex-1 px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none"
                />
                {formik.values.lignes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLigne(index)}
                    className="text-red-400 hover:text-red-600 transition shrink-0"
                    title="Supprimer cette ligne"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Button disabled={isLoading} type="submit">
        {isLoading ? "Envoi en cours…" : "Soumettre la demande"}
      </Button>
    </form>
  );
}