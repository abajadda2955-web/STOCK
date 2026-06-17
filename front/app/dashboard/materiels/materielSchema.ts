import * as yup from "yup";

// Schéma de base commun à tous les matériels
const commonSchema = {
  nom: yup.string().required("Le nom est requis"),
  description: yup.string(),
  prixUnitaire: yup.number().positive("Le prix doit être un nombre positif").required("Le prix est requis"),
  quantiteDisponible: yup.number().positive("La quantité disponible doit être un nombre positif").required("La quantité disponible est requise"),
  quantiteTotale: yup.number().positive("La quantité totale doit être un nombre positif").required("La quantité totale est requise"),
  seuilAlerte: yup.number().positive("Le seuil d'alerte doit être un nombre positif").default(5),
};

// Schémas spécifiques par catégorie
const specificSchemas = {
  equipement: {
    marque: yup.string(),
    modele: yup.string(),
    numeroSerie: yup.string(),
    etat: yup.string().oneOf(["neuf", "bon", "occasion", "hors service"], "État invalide").required("L'état est requis"),
  },
  fourniture: {
    unite: yup.string(),
  },
  cuisine: {
    unite: yup.string(),
  },
  menage: {
    typeUsage: yup.string(),
    volume: yup.number().positive("Le volume doit être un nombre positif").optional(),
  },
};

// Type pour les catégories
export type CategorieType = "equipement" | "fourniture" | "cuisine" | "menage";

// Fonction pour obtenir le schéma complet selon la catégorie
export const getMaterielSchema = (categorie: CategorieType) => {
  return yup.object({
    ...commonSchema,
    ...specificSchemas[categorie],
  });
};

// Schéma par défaut (équipement)
export const materielSchema = getMaterielSchema("equipement");