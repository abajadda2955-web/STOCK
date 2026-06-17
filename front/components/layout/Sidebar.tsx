"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAppSelector } from "../../store/hooks";
import { selectRoleLabel, selectUser } from "../../store/authSlice";
import { sidebarItems } from "../../config/SidebarItems";
import type { Role } from "../../config/permissions";

export default function Sidebar() {
  const pathname  = usePathname() || "";
  const [collapsed, setCollapsed] = useState(false);

  //  Récupère le rôle depuis Redux
  const user = useAppSelector(selectUser);
  const role = user?.roles?.find((r: string) =>
    ["ROLE_ADMIN", "ROLE_RESPONSABLE", "ROLE_EMPLOYE"].includes(r)
  ) as Role | undefined;

  //  Items filtrés selon le rôle — fallback tableau vide si rôle inconnu
  const navItems = role ? sidebarItems[role] ?? [] : [];

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-primary text-white transition-all duration-300 ease-in-out z-40 ${
        collapsed ? "w-[68px]" : "w-[240px]"
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="flex-shrink-0 w-30 h-10">
          <img src="/logocore.svg" alt="MONARKIT Logo" className="w-full h-full object-contain" />
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-white leading-tight whitespace-nowrap">
              Gestion Stock
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <ul className="space-y-1">
          {navItems.map(({ label, href, icon: Icon }) => {
            const active = isActive(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  title={collapsed ? label : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative ${
                    active
                      ? "bg-secondary text-white shadow-lg shadow-secondary/20"
                      : "text-white/60 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon
                    size={18}
                    className={`flex-shrink-0 transition-transform duration-150 ${
                      !active && "group-hover:scale-110"
                    }`}
                  />
                  {!collapsed && (
                    <span className="whitespace-nowrap truncate">{label}</span>
                  )}
                  {active && collapsed && (
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-secondary" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bouton réduire */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition"
        >
          {collapsed ? "→" : "←"} {!collapsed && "Réduire"}
        </button>
      </div>
    </aside>
  );
}