"use client";

// components/CanAccess.tsx
import { type Permission } from "../config/permissions";
import { useRole } from "../config/useRole";

interface CanAccessProps {
  permission?: Permission;
  permissions?: Permission[];   // au moins une requise
  fallback?: React.ReactNode;   // affiché si pas de permission
  children: React.ReactNode;
}


export default function CanAccess({
  permission,
  permissions,
  fallback = null,
  children,
}: CanAccessProps) {
  const { can, canAny } = useRole();

  const allowed = permission
    ? can(permission)
    : permissions
    ? canAny(permissions)
    : true;

  return allowed ? <>{children}</> : <>{fallback}</>;
}