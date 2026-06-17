"use client";

import { useState } from "react";
import { CheckCircle, XCircle, Truck, AlertTriangle } from "lucide-react";

type ActionType =
  | "approuver_responsable"
  | "refuser_responsable"
  | "approuver_admin"
  | "refuser_admin"
  | "livrer"
  | null;

interface ActionModalProps {
  open: boolean;
  type: ActionType;
  isLoading?: boolean;
  onConfirm: (commentaire?: string) => void;
  onCancel: () => void;
}

const actionConfig: Record<
  Exclude<ActionType, null>,
  { title: string; description: string; confirmLabel: string; needsComment: boolean; isRefus: boolean }
> = {
  approuver_responsable: {
    title: "Approuver la demande",
    description: "Vous allez approuver cette demande au niveau 1. Elle sera transmise à l'admin pour validation finale.",
    confirmLabel: "Approuver",
    needsComment: false,
    isRefus: false,
  },
  refuser_responsable: {
    title: "Refuser la demande",
    description: "Vous allez refuser cette demande. Un motif est obligatoire.",
    confirmLabel: "Refuser",
    needsComment: true,
    isRefus: true,
  },
  approuver_admin: {
    title: "Valider la demande",
    description: "Vous allez valider cette demande au niveau 2. Elle pourra ensuite être livrée.",
    confirmLabel: "Valider",
    needsComment: false,
    isRefus: false,
  },
  refuser_admin: {
    title: "Refuser la demande",
    description: "Vous allez refuser définitivement cette demande. Un motif est obligatoire.",
    confirmLabel: "Refuser",
    needsComment: true,
    isRefus: true,
  },
  livrer: {
    title: "Marquer comme livrée",
    description: "Vous allez confirmer la livraison de cette demande.",
    confirmLabel: "Confirmer la livraison",
    needsComment: false,
    isRefus: false,
  },
};

export default function ActionModal({
  open,
  type,
  isLoading = false,
  onConfirm,
  onCancel,
}: ActionModalProps) {
  const [commentaire, setCommentaire] = useState("");

  if (!open || !type) return null;

  const config = actionConfig[type];
  const isRefus = config.isRefus;

  function handleConfirm() {
    if (config.needsComment && !commentaire.trim()) return;
    onConfirm(commentaire.trim() || undefined);
    setCommentaire("");
  }

  function handleCancel() {
    setCommentaire("");
    onCancel();
  }

  const Icon = isRefus ? XCircle : type === "livrer" ? Truck : CheckCircle;
  const iconColor = isRefus ? "text-red-500" : type === "livrer" ? "text-emerald-500" : "text-green-500";
  const iconBg    = isRefus ? "bg-red-100"  : type === "livrer" ? "bg-emerald-100"  : "bg-green-100";
  const btnColor  = isRefus
    ? "bg-red-500 hover:bg-red-600"
    : type === "livrer"
    ? "bg-emerald-500 hover:bg-emerald-600"
    : "bg-green-500 hover:bg-green-600";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={handleCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">

        {/* Icône */}
        <div className={`w-12 h-12 rounded-full ${iconBg} flex items-center justify-center mx-auto mb-4`}>
          <Icon size={24} className={iconColor} />
        </div>

        {/* Titre + description */}
        <h3 className="text-base font-semibold text-gray-900 text-center mb-2">
          {config.title}
        </h3>
        <p className="text-sm text-gray-500 text-center mb-4">
          {config.description}
        </p>

        {/* Commentaire (obligatoire pour refus, optionnel sinon) */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {config.needsComment ? (
              <>Motif <span className="text-red-500">*</span></>
            ) : (
              "Commentaire (optionnel)"
            )}
          </label>
          <textarea
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
            rows={3}
            placeholder={config.needsComment ? "Motif obligatoire…" : "Ajouter un commentaire…"}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-secondary focus:border-secondary resize-none"
          />
          {config.needsComment && !commentaire.trim() && (
            <p className="text-red-500 text-xs mt-1">Le motif est obligatoire pour un refus.</p>
          )}
        </div>

        {/* Boutons */}
        <div className="flex gap-3">
          <button
            onClick={handleCancel}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading || (config.needsComment && !commentaire.trim())}
            className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-white transition disabled:opacity-50 flex items-center justify-center gap-2 ${btnColor}`}
          >
            {isLoading ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Traitement…</>
            ) : config.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}