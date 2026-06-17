
export type Role = "ROLE_ADMIN" | "ROLE_RESPONSABLE" | "ROLE_EMPLOYE";

export type Permission =
  // Matériels
  | "materiels.view"
  | "materiels.create"
  | "materiels.edit"
  | "materiels.delete"
  // Stock / Mouvements
  | "stock.view"
  | "stock.manage"
  // Attributions
  | "attributions.view"
  | "attributions.view_own"
  | "attributions.manage"
  // Demandes
  | "demandes.view_all"
  | "demandes.view_approved"   // admin : voit seulement approuvées par responsable
  | "demandes.view_own"        // employé : voit seulement les siennes
  | "demandes.create"
  | "demandes.edit_own"
  | "demandes.process_level1"  // responsable : approuver/refuser 1er niveau
  | "demandes.process_level2"  // admin : approuver/refuser 2ème niveau
  // Signalements
  | "signalements.view_all"
  | "signalements.view_own"
  | "signalements.create"
  | "signalements.edit_own"
  | "signalements.manage"
  // Utilisateurs
  | "utilisateurs.manage"
  // Dashboard
  | "dashboard.stats_global"
  | "dashboard.stats_gestion"
  | "dashboard.stats_own";

//  Matrice rôle → permissions 

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {

  ROLE_ADMIN: [
    // Matériels — lecture seule
    "materiels.view",
    // Stock — lecture seule
    "stock.view",
    // Attributions — lecture seule
    "attributions.view",
    // Demandes — voit celles approuvées par responsable, peut approuver/refuser
    "demandes.view_approved",
    "demandes.process_level2",
    // Signalements — lecture seule
    "signalements.view_all",
    // Utilisateurs — gestion complète
    "utilisateurs.manage",
    // Dashboard stats globales
    "dashboard.stats_global",
  ],

  ROLE_RESPONSABLE: [
    // Matériels — CRUD complet
    "materiels.view",
    "materiels.create",
    "materiels.edit",
    "materiels.delete",
    // Stock — gestion complète
    "stock.view",
    "stock.manage",
    // Attributions — gestion complète
    "attributions.view",
    "attributions.manage",
    // Demandes — toutes, traitement 1er niveau
    "demandes.create",
    "demandes.view_all",
    "demandes.process_level1",
    // Signalements — gestion complète
    "signalements.view_all",
    "signalements.manage",
    // Dashboard stats gestion
    "dashboard.stats_gestion",
  ],

  ROLE_EMPLOYE: [
    // Attributions — les siennes seulement
    "attributions.view_own",
    // Demandes — les siennes, créer/modifier
    "demandes.view_own",
    "demandes.create",
    "demandes.edit_own",
    // Signalements — les siens, créer/modifier
    "signalements.view_own",
    "signalements.create",
    "signalements.edit_own",
    // Dashboard équipements attribués
    "dashboard.stats_own",
  ],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function hasPermission(role: Role | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function hasAnyPermission(role: Role | null, permissions: Permission[]): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

// Navigation sidebar — quelles sections sont visibles par rôle
export const NAV_VISIBILITY: Record<string, Permission[]> = {
  "/dashboard":           ["dashboard.stats_global", "dashboard.stats_gestion", "dashboard.stats_own"],
  "/dashboard/materiels": ["materiels.view"],
  "/dashboard/stock":     ["stock.view", "stock.manage"],
  "/dashboard/demandes":  ["demandes.view_all", "demandes.view_approved", "demandes.view_own"],
  "/dashboard/attributions": ["attributions.view", "attributions.view_own", "attributions.manage"],
  "/dashboard/signalements": ["signalements.view_all", "signalements.view_own"],
  "/dashboard/utilisateurs": ["utilisateurs.manage"],
};