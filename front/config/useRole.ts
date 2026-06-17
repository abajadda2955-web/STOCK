"use client";

// hooks/useRole.ts
import { useAppSelector } from "../store/hooks";
import { selectUser } from "../store/authSlice";
import {
  type Role,
  type Permission,
  hasPermission,
  hasAnyPermission,
  ROLE_PERMISSIONS,
} from "./permissions";

export function useRole() {
  const user = useAppSelector(selectUser);

  // Extrait le rôle principal (le plus élevé)
  const role = (user?.roles?.find((r: string) =>
    ["ROLE_ADMIN", "ROLE_RESPONSABLE", "ROLE_EMPLOYE"].includes(r)
  ) ?? null) as Role | null;

  const isAdmin      = role === "ROLE_ADMIN";
  const isResponsable = role === "ROLE_RESPONSABLE";
  const isEmploye    = role === "ROLE_EMPLOYE";

  /** Vérifie si l'utilisateur a une permission */
  const can = (permission: Permission): boolean =>
    hasPermission(role, permission);

  /** Vérifie si l'utilisateur a au moins une des permissions */
  const canAny = (permissions: Permission[]): boolean =>
    hasAnyPermission(role, permissions);

  /** Retourne toutes les permissions du rôle courant */
  const permissions = role ? ROLE_PERMISSIONS[role] : [];

  return {
    role,
    isAdmin,
    isResponsable,
    isEmploye,
    can,
    canAny,
    permissions,
    user,
  };
}