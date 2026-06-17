"use client";

import { useRouter } from "next/navigation";
import { Bell, LogOut, ChevronDown, Check, Clock, AlertTriangle, UserCheck, Wrench, ClipboardList } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  logout,
  selectUser,
  selectFullName,
  selectInitials,
  selectRoleLabel,
} from "../../store/authSlice";
import {
  useGetNotificationsQuery,
  useMarkAsReadMutation,
} from "@/apis/Notification.api";

const roleBadgeClass: Record<string, string> = {
  Administrateur: "bg-blue-100 text-blue-700",
  Responsable:    "bg-violet-100 text-violet-700",
  Employé:        "bg-slate-100 text-slate-600",
  Utilisateur:    "bg-gray-100 text-gray-500",
};

export default function Header() {
  const router    = useRouter();
  const dispatch  = useAppDispatch();

  const user      = useAppSelector(selectUser);
  const fullName  = useAppSelector(selectFullName);
  const initials  = useAppSelector(selectInitials);
  const roleLabel = useAppSelector(selectRoleLabel);

  const [mounted, setMounted]           = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [bellOpen, setBellOpen]         = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const bellRef     = useRef<HTMLDivElement>(null);

  // Appel de l'API de notifications avec rafraîchissement automatique (polling) toutes les 15s
  const { data: notifData } = useGetNotificationsQuery(undefined, {
    pollingInterval: 15000,
    skip: !user,
  });
  const [markAsRead] = useMarkAsReadMutation();

  const notifications = notifData && !Array.isArray(notifData) && "member" in notifData
    ? (notifData as any).member
    : [];

  const unreadCount = notifications.filter((n: any) => !n.estLue).length;

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  function handleLogout() {
    dispatch(logout());
    router.push("/login");
  }

  const handleNotifClick = async (notif: any) => {
    if (!notif.estLue) {
      try {
        await markAsRead(notif.id).unwrap();
      } catch (err) {
        console.error("Erreur marquage notification :", err);
      }
    }
  };

  // Icône dynamique selon la nature de l'alerte
  const getNotifIcon = (type: string) => {
    switch (type) {
      case "stock_bas":
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case "demande_soumise":
      case "demande_validation_admin":
        return <ClipboardList className="w-4 h-4 text-amber-600" />;
      case "panne_signalee":
        return <Wrench className="w-4 h-4 text-red-650" />;
      case "attribution":
        return <UserCheck className="w-4 h-4 text-emerald-600" />;
      default:
        return <Bell className="w-4 h-4 text-blue-600" />;
    }
  };

  if (!mounted || !user) {
    return (
      <header className="bg-white border-b border-gray-200 px-6 h-16 flex items-center justify-between shadow-sm sticky top-0 z-30">
        <div className="space-y-1.5">
          <div className="h-3.5 w-40 rounded bg-gray-200 animate-pulse" />
          <div className="h-3 w-56 rounded bg-gray-100 animate-pulse" />
        </div>
      </header>
    );
  }

  return (
    <header className="bg-white border-b border-gray-200 px-6 h-16 flex items-center justify-between shadow-sm sticky top-0 z-30">
      <div>
        <p className="text-sm font-semibold text-gray-800">
          Bienvenue!
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* COMPOSANT NOTIFICATIONS */}
        <div className="relative" ref={bellRef}>
          <button 
            onClick={() => setBellOpen(!bellOpen)}
            className="relative w-9 h-9 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell size={16} className="text-gray-500" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-slate-100 rounded-2xl shadow-xl py-2 z-40 max-h-[400px] overflow-y-auto">
              <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <span className="font-bold text-xs text-slate-700 uppercase tracking-wider">Notifications</span>
                {unreadCount > 0 && (
                  <span className="text-[10px] font-bold bg-rose-50 text-rose-600 px-2 py-0.5 rounded-full">
                    {unreadCount} nouvelles
                  </span>
                )}
              </div>

              <div className="divide-y divide-slate-50">
                {notifications.map((notif: any) => (
                  <div 
                    key={notif.id} 
                    onClick={() => handleNotifClick(notif)}
                    className={`p-3.5 flex gap-3 text-xs cursor-pointer hover:bg-slate-50/70 transition-colors relative ${
                      !notif.estLue ? "bg-indigo-50/20" : ""
                    }`}
                  >
                    {/* Icône du type */}
                    <div className="mt-0.5">
                      {getNotifIcon(notif.type)}
                    </div>
                    
                    {/* Contenu textuel */}
                    <div className="flex-1 space-y-1 pr-3">
                      <p className={`leading-relaxed text-slate-700 ${!notif.estLue ? "font-semibold text-slate-900" : "font-normal"}`}>
                        {notif.message}
                      </p>
                      <span className="text-[10px] text-slate-400 font-medium block">
                        {new Date(notif.createdAt).toLocaleDateString("fr-FR")} à {new Date(notif.createdAt).toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {/* Pastille non lue */}
                    {!notif.estLue && (
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 w-2 h-2 bg-indigo-500 rounded-full" />
                    )}
                  </div>
                ))}
                
                {notifications.length === 0 && (
                  <div className="p-6 text-center text-slate-400 text-xs font-semibold">
                    Aucune notification pour le moment.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="w-px h-6 bg-gray-200" />

        {/* Profil utilisateur Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2.5 pl-1 pr-2 py-1.5 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white text-[11px] font-bold select-none">
              {initials}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-gray-800 leading-tight whitespace-nowrap">{fullName}</p>
              <p className="text-[11px] text-gray-400 leading-tight">{roleLabel}</p>
            </div>
            <ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-60 bg-white border border-gray-100 rounded-2xl shadow-xl py-2 z-40">
              <div className="px-4 py-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white text-sm font-bold">{initials}</div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{fullName}</p>
                    <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    <span className={`inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${roleBadgeClass[roleLabel]}`}>{roleLabel}</span>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-gray-100 py-1">
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
                  <LogOut size={15} /> Se déconnecter
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
