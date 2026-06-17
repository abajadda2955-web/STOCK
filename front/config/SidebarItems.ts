import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Users2,
  ArrowLeftRight,
  AlertTriangle,
  Users,
} from "lucide-react";

export const sidebarItems = {
  ROLE_ADMIN: [
    {
      label: "Tableau de bord",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Matériels",
      href: "/dashboard/materiels",
      icon: Package,
    },
    {
      label: "Demandes",
      href: "/dashboard/demandes",
      icon: ClipboardList,
    },
    {
      label: "Attributions",
      href: "/dashboard/attributions",
      icon: Users2,
    },
    {
      label: "Stock",
      href: "/dashboard/stock",
      icon: ArrowLeftRight,
    },
    {
      label: "Signalements",
      href: "/dashboard/signalements",
      icon: AlertTriangle,
    },
  ],

  ROLE_RESPONSABLE: [
    {
      label: "Tableau de bord",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Matériels",
      href: "/dashboard/materiels",
      icon: Package,
    },
    {
      label: "Demandes",
      href: "/dashboard/demandes",
      icon: ClipboardList,
    },
    {
      label: "Attributions",
      href: "/dashboard/attributions",
      icon: Users2,
    },
    {
      label: "Stock",
      href: "/dashboard/stock",
      icon: ArrowLeftRight,
    },
    {
      label: "Signalements",
      href: "/dashboard/signalements",
      icon: AlertTriangle,
    },
  ],

  ROLE_EMPLOYE: [
    {
      label: "Tableau de bord",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Mes demandes",
      href: "/dashboard/demandes",
      icon: ClipboardList,
    },
    {
      label: "Mes équipements",
      href: "/dashboard/attributions",
      icon: Users2,
    },
    {
      label: "Mes signalements",
      href: "/dashboard/signalements",
      icon: AlertTriangle,
    },
  ],
};