"use client";

import { useState } from "react";
import { useFormik } from "formik";
import { Computer, Package, Coffee, SprayCan } from "lucide-react";
import { getMaterielSchema, CategorieType } from "../../app/dashboard/materiels/materielSchema";
import Input from "../ui/Input";
import Button from "../ui/Button";

interface MaterielFormProps {
  onSubmit: (categorie: CategorieType, values: any) => void;
  isLoading?: boolean;
  initialValues?: any; // pour la mise à jour
  mode?: "create" | "edit"; // pour différencier les modes
}

export default function MaterielForm({ 
  onSubmit, 
  isLoading = false, 
  initialValues, mode = "create" 
}: MaterielFormProps) {
  const [categorie, setCategorie] = useState<CategorieType>(
  (initialValues?.categorie as CategorieType) || "equipement"
);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      nom:                initialValues?.nom                ?? "",
      description:        initialValues?.description        ?? "",
      prixUnitaire:       initialValues?.prixUnitaire       ?? "0.00",
      quantiteDisponible: initialValues?.quantiteDisponible ?? 0,
      quantiteTotale:     initialValues?.quantiteTotale     ?? 0,
      quantiteEnUsage:    initialValues?.quantiteEnUsage    ?? 0,
      quantiteEnPanne:    initialValues?.quantiteEnPanne    ?? 0,
      estConsommable:     initialValues?.estConsommable     ?? false,
      seuilAlerte:        initialValues?.seuilAlerte        ?? 5,

      modele:      initialValues?.modele      ?? "",
      marque:      initialValues?.marque      ?? "",
      numeroSerie: initialValues?.numeroSerie ?? "",
      etat:        initialValues?.etat        ?? "neuf",
      dateAchat:    initialValues?.dateAchat    ?? "",
      dateFinGarantie: initialValues?.dateFinGarantie ?? "",
      photoUrl:    initialValues?.photoUrl    ?? "",

      unite:     initialValues?.unite     ?? "",
      quantity : initialValues?.quantity ?? "",
      dateExpiration: initialValues?.dateExpiration ?? "",
      typeUsage: initialValues?.typeUsage ?? "",
      volume:    initialValues?.volume    ?? "1.00",
      
    },
    validationSchema: getMaterielSchema(categorie),
    onSubmit: (values) => {
      const data: any = {
        nom:                values.nom,
        description:        values.description,
        prixUnitaire:       String(values.prixUnitaire),
        quantiteDisponible: Number(values.quantiteDisponible),
        quantiteTotale:     Number(values.quantiteTotale),
        quantiteEnUsage:    Number(values.quantiteEnUsage),
        quantiteEnPanne:    Number(values.quantiteEnPanne),
        estConsommable:     categorie !== "equipement",
        seuilAlerte:        Number(values.seuilAlerte),
      };


      // Ajout des champs spécifiques selon catégorie
      switch (categorie) {
        case "equipement":
          data.modele = values.modele;
          data.marque = values.marque;
          data.numeroSerie = values.numeroSerie;
          data.etat = values.etat;
          data.dateAchat = values.dateAchat;
          data.dateFinGarantie = values.dateFinGarantie;
          data.photoUrl = values.photoUrl;
          break;
        case "fourniture":
          data.unite = values.unite;
          data.quantity = values.quantity;
          data.dateExpiration = values.dateExpiration;
          break;
        case "cuisine":
          data.unite = values.unite;
          data.quantity = values.quantity;
          break;
        case "menage":
          data.typeUsage = values.typeUsage;
          data.volume = values.volume;
          data.quantity = values.quantity;
          data.dateExpiration = values.dateExpiration;
          break;
      }

      onSubmit(categorie, data);
    },
  });

  const categories = [
    { value: "equipement" as CategorieType, label: "Équipement", icon: Computer },
    { value: "fourniture" as CategorieType, label: "Fourniture", icon: Package },
    { value: "cuisine" as CategorieType, label: "Cuisine", icon: Coffee },
    { value: "menage" as CategorieType, label: "Ménage", icon: SprayCan },
  ];

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4">
      {/* Sélection catégorie */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Catégorie <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = categorie === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => {
                  setCategorie(cat.value);
                  formik.setFieldTouched("categorie");
                }}
                className={`p-3 rounded-lg border-2 text-center transition flex items-center justify-center gap-2 ${
                  isActive
                    ? "border-secondary bg-secondary/10 text-secondary"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <Icon size={18} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Champs communs */}
      <div className="border-t pt-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Informations générales</h3>
        
        <Input
          label="Nom"
          name="nom"
          value={formik.values.nom}
          onChange={formik.handleChange}
          error={formik.touched.nom ? formik.errors.nom as string : undefined}
          onBlur={formik.handleBlur}
          required
        />

        <Input
          label="Description"
          name="description"
          value={formik.values.description}
          onChange={formik.handleChange}
          error={formik.touched.description ? formik.errors.description as string : undefined}
          onBlur={formik.handleBlur}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Prix unitaire (DH)"
            name="prixUnitaire"
            type="number"
            step="0.01"
            value={formik.values.prixUnitaire}
            onChange={formik.handleChange}
            error={formik.touched.prixUnitaire ? formik.errors.prixUnitaire as string : undefined}
            onBlur={formik.handleBlur}
            required
          />
          <Input
            label="Seuil d'alerte"
            name="seuilAlerte"
            type="number"
            value={formik.values.seuilAlerte}
            onChange={formik.handleChange}
            error={formik.touched.seuilAlerte ? formik.errors.seuilAlerte as string : undefined}
            onBlur={formik.handleBlur}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Quantité totale"
            name="quantiteTotale"
            type="number"
            value={formik.values.quantiteTotale}
            onChange={formik.handleChange}
            error={formik.touched.quantiteTotale ? formik.errors.quantiteTotale as string : undefined}
            onBlur={formik.handleBlur}
            required
          />
          <Input
            label="Quantité disponible"
            name="quantiteDisponible"
            type="number"
            value={formik.values.quantiteDisponible}
            onChange={formik.handleChange}
            error={formik.touched.quantiteDisponible ? formik.errors.quantiteDisponible as string : undefined}
            onBlur={formik.handleBlur}
            required
          />
        </div>
      </div>

      {/* Champs spécifiques - Équipement */}
      {categorie === "equipement" && (
        <div className="border-t pt-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Caractéristiques techniques</h3>
            <Input
              label="Modèle"
              name="modele"
              value={formik.values.modele}
              onChange={formik.handleChange}
              error={formik.touched.modele ? formik.errors.modele as string : undefined}
              onBlur={formik.handleBlur}
            />
            <Input
              label="Marque"
              name="marque"
              value={formik.values.marque}
              onChange={formik.handleChange}
              error={formik.touched.marque ? formik.errors.marque as string : undefined}
              onBlur={formik.handleBlur}
            />
            <Input
              label="Numéro de série"
              name="numeroSerie"
              value={formik.values.numeroSerie}
              onChange={formik.handleChange}
              error={formik.touched.numeroSerie ? formik.errors.numeroSerie as string : undefined}
              onBlur={formik.handleBlur}
            />
              <Input
              label="Date d'achat"
              name="dateAchat"
              type="date"
              value={formik.values.dateAchat}
              onChange={formik.handleChange}
              error={formik.touched.dateAchat ? formik.errors.dateAchat as string : undefined}
              onBlur={formik.handleBlur}
            />
            <Input
              label="Date de fin de garantie"
              name="dateFinGarantie"
              type="date"
              value={formik.values.dateFinGarantie}
              onChange={formik.handleChange}
              error={formik.touched.dateFinGarantie ? formik.errors.dateFinGarantie as string : undefined}
              onBlur={formik.handleBlur}
            />
              <Input
              label="URL de la photo"
              name="photoUrl"
              value={formik.values.photoUrl}
              onChange={formik.handleChange}
              error={formik.touched.photoUrl ? formik.errors.photoUrl as string : undefined}
              onBlur={formik.handleBlur}
              placeholder="ex: https://example.com/photo.jpg"
            />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">État</label>
            <select
              name="etat"
              value={formik.values.etat}
              onChange={formik.handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-secondary focus:border-secondary"
            >
              <option value="neuf">Neuf</option>
              <option value="bon">Bon</option>
              <option value="occasion">Occasion</option>
              <option value="mauvais">hors service</option>
            </select>
            {formik.touched.etat && formik.errors.etat && (
              <p className="text-red-500 text-sm mt-1">{formik.errors.etat as string}</p>
            )}
          </div>
        </div>
      )}

      {/* Champs spécifiques - Fourniture  */}
      {(categorie === "fourniture" ) && (
        <div className="border-t pt-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Informations complémentaires</h3>
          <Input
            label="Unité"
            name="unite"
            value={formik.values.unite}
            onChange={formik.handleChange}
            error={formik.touched.unite ? formik.errors.unite as string : undefined}
            onBlur={formik.handleBlur}
            placeholder="ex: kg, litre, pièce, lot"
          />
          <Input
            label="Quantité"
            name="quantity"
            type="number"
            value={formik.values.quantity}
            onChange={formik.handleChange}
            error={formik.touched.quantity ? formik.errors.quantity as string : undefined}
            onBlur={formik.handleBlur}
            placeholder="ex: 10, 0.5, 100"
          />  
          <Input
            label="Date d'expiration"
            name="dateExpiration"
            type="date"
            value={formik.values.dateExpiration}
            onChange={formik.handleChange}
            error={formik.touched.dateExpiration ? formik.errors.dateExpiration as string : undefined}
            onBlur={formik.handleBlur}
          />
        </div>
      )}
      {/* Champs spécifiques - Cuisine */}
      {categorie === "cuisine" && (
        <div className="border-t pt-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Informations complémentaires</h3>
          <Input
            label="Unité"
            name="unite"
            value={formik.values.unite}
            onChange={formik.handleChange}
            error={formik.touched.unite ? formik.errors.unite as string : undefined}
            onBlur={formik.handleBlur}
            placeholder="ex: kg, litre, pièce, lot"
          />
          <Input
            label="Quantité"
            name="quantity"
            type="number"
            value={formik.values.quantity}
            onChange={formik.handleChange}
            error={formik.touched.quantity ? formik.errors.quantity as string : undefined}
            onBlur={formik.handleBlur}
            placeholder="ex: 10, 0.5, 100"
          />  
        </div>
      )}

      {/* Champs spécifiques - Ménage */}
      {categorie === "menage" && (
        <div className="border-t pt-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Informations complémentaires</h3>
          <Input
            label="Type d'usage"
            name="typeUsage"
            value={formik.values.typeUsage}
            onChange={formik.handleChange}
            error={formik.touched.typeUsage ? formik.errors.typeUsage as string : undefined}
            onBlur={formik.handleBlur}
            placeholder="ex: sol, surface, textile"
          />
            <Input
                label="Volume (en litres)"
                name="volume"
                type="number"
                step="0.01"
                value={formik.values.volume}
                onChange={formik.handleChange}
                error={formik.touched.volume ? formik.errors.volume as string : undefined}
                onBlur={formik.handleBlur}
                placeholder="ex: 0.5, 1, 2.5"
                />
          <Input
            label="Quantité"
            name="quantity"
            type="number"
            value={formik.values.quantity}
            onChange={formik.handleChange}
            error={formik.touched.quantity ? formik.errors.quantity as string : undefined}
            onBlur={formik.handleBlur}
            placeholder="ex: 10, 0.5, 100"
          />  
          <Input
            label="Date d'expiration"
            name="dateExpiration"
            type="date"
            value={formik.values.dateExpiration}
            onChange={formik.handleChange}
            error={formik.touched.dateExpiration ? formik.errors.dateExpiration as string : undefined}
            onBlur={formik.handleBlur}
          />
        </div>
      )}

      <Button disabled={isLoading}>
        {isLoading 
          ? (mode === "edit" ? "Modification…" : "Création…")
          : (mode === "edit" ? "Enregistrer les modifications" : "Créer le matériel")}

      </Button>
    </form>
  );
}