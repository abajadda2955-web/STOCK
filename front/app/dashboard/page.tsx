"use client";

import { useAppSelector } from "@/store/hooks";
import { selectUser } from "@/store/authSlice";
import {
  useGetStatsAdminQuery,
  useGetStatsResponsableQuery,
  useGetStatsEmployeQuery,
} from "@/apis/Stats.api";
import {
  Package,
  Users,
  Activity,
  ClipboardList,
  Wrench,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRight,
  Shield,
  FileText,
  UserCheck
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const user = useAppSelector(selectUser);
  const roles = user?.roles ?? [];

  const isAdmin = roles.includes("ROLE_ADMIN");
  const isResponsable = roles.includes("ROLE_RESPONSABLE");
  const isEmploye = roles.includes("ROLE_EMPLOYE");

  // Appels de requêtes conditionnels pour éviter les 403
  const { data: adminStats, isLoading: adminLoading } = useGetStatsAdminQuery(undefined, { skip: !isAdmin });
  const { data: respStats, isLoading: respLoading } = useGetStatsResponsableQuery(undefined, { skip: !isResponsable });
  const { data: empStats, isLoading: empLoading } = useGetStatsEmployeQuery(undefined, { skip: !isEmploye });

  const isLoading = (isAdmin && adminLoading) || (isResponsable && respLoading) || (isEmploye && empLoading);

  const getRoleLabel = () => {
    if (isAdmin) return "Administrateur";
    if (isResponsable) return "Responsable Stock";
    return "Employé";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
        {/* En-tête simple */}
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-primary">
            Ravi de vous revoir, <span className="text-secondary">{user?.firstname} {user?.lastname}</span>
          </h1>
          <p className="text-sm text-gray-400">
            Voici un aperçu de l'état actuel de vos équipements et des activités du stock au sein de votre organisation.
          </p>
        </div>
        
      {/* Rendu dynamique basé sur le rôle de l'utilisateur */}
      {isAdmin && adminStats && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Matériels"
              value={adminStats.totalMateriels}
              icon={<Package className="w-6 h-6 text-indigo-500" />}
              color="indigo"
              description="Équipements et fournitures"
            />
            <StatCard
              title="Utilisateurs"
              value={adminStats.totalUtilisateurs}
              icon={<Users className="w-6 h-6 text-emerald-500" />}
              color="emerald"
              description="Collaborateurs enregistrés"
            />
            <StatCard
              title="Total Demandes"
              value={adminStats.totalDemandes}
              icon={<ClipboardList className="w-6 h-6 text-sky-500" />}
              color="sky"
              description="Demandes d'équipements initiées"
            />
            <StatCard
              title="Mouvements Stock"
              value={adminStats.totalMouvements}
              icon={<Activity className="w-6 h-6 text-rose-500" />}
              color="rose"
              description="Entrées & sorties enregistrées"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm col-span-2 space-y-6">
              <h2 className="text-lg font-bold text-slate-800 font-sans">Distribution des demandes</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <StatusItem label="En attente" count={adminStats.demandesParStatut?.soumise ?? 0} color="amber" icon={<Clock className="w-4 h-4" />} />
                <StatusItem label="Appr. Responsable" count={adminStats.demandesParStatut?.approuvee_responsable ?? 0} color="sky" icon={<CheckCircle className="w-4 h-4" />} />
                <StatusItem label="Appr. Admin" count={adminStats.demandesParStatut?.approuvee_admin ?? 0} color="indigo" icon={<CheckCircle className="w-4 h-4" />} />
                <StatusItem label="Réf. Responsable" count={adminStats.demandesParStatut?.refusee_responsable ?? 0} color="rose" icon={<XCircle className="w-4 h-4" />} />
                <StatusItem label="Réf. Admin" count={adminStats.demandesParStatut?.refusee_admin ?? 0} color="rose" icon={<XCircle className="w-4 h-4" />} />
                <StatusItem label="Livrée" count={adminStats.demandesParStatut?.livree ?? 0} color="emerald" icon={<CheckCircle className="w-4 h-4" />} />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-slate-800">Actions rapides</h2>
              <div className="space-y-3">
                <QuickLink href="/dashboard/materiels" label="Consulter les matériels" color="indigo" />
                <QuickLink href="/dashboard/stock" label="Consulter l'état du stock" color="sky" />
                <QuickLink href="/dashboard/attributions" label="Voir les attributions" color="emerald" />
              </div>
            </div>
          </div>
        </div>
      )}

      {isResponsable && respStats && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Demandes à traiter"
              value={respStats.demandesATraiter}
              icon={<Clock className="w-6 h-6 text-amber-500" />}
              color="amber"
              description="Nécessite votre validation"
              highlight={respStats.demandesATraiter > 0}
            />
            <StatCard
              title="Approuvées ce mois"
              value={respStats.demandesApprouvesMois}
              icon={<CheckCircle className="w-6 h-6 text-emerald-500" />}
              color="emerald"
              description="Demandes validées"
            />
            <StatCard
              title="Total Matériels"
              value={respStats.totalMateriels}
              icon={<Package className="w-6 h-6 text-indigo-500" />}
              color="indigo"
              description="Équipements gérés"
            />
            <StatCard
              title="Mes Demandes"
              value={respStats.mesDemandes}
              icon={<FileText className="w-6 h-6 text-violet-500" />}
              color="violet"
              description="Vos demandes personnelles"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm col-span-2 space-y-6">
              <h2 className="text-lg font-bold text-slate-800">Matériels par catégorie</h2>
              <div className="space-y-4">
                {Object.entries(respStats.materielsParCategorie ?? {}).map(([cat, count]) => (
                  <div key={cat} className="space-y-2">
                    <div className="flex justify-between text-sm font-semibold text-slate-700 capitalize">
                      <span>{cat}</span>
                      <span>{count} unité{count > 1 ? 's' : ''}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div
                        className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, (count / (respStats.totalMateriels || 1)) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-slate-800">Actions rapides</h2>
              <div className="space-y-3">
                <QuickLink href="/dashboard/demandes" label="Traiter les demandes" color="amber" />
                <QuickLink href="/dashboard/attributions" label="Faire une attribution" color="indigo" />
                <QuickLink href="/dashboard/signalements" label="Consulter les pannes" color="rose" />
              </div>
            </div>
          </div>
        </div>
      )}

      {isEmploye && empStats && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <StatCard
              title="Mes Demandes"
              value={empStats.totalDemandes}
              icon={<FileText className="w-6 h-6 text-indigo-500" />}
              color="indigo"
              description="Demandes soumises au total"
            />
            <StatCard
              title="Attributions actives"
              value={empStats.attributionsActives}
              icon={<UserCheck className="w-6 h-6 text-emerald-500" />}
              color="emerald"
              description="Matériels en votre possession"
            />
            <StatCard
              title="Matériels en panne"
              value={empStats.demandesParStatut?.signalee ?? 0}
              icon={<Wrench className="w-6 h-6 text-rose-500" />}
              color="rose"
              description="Pannes actuellement signalées"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm col-span-2 space-y-6">
              <h2 className="text-lg font-bold text-slate-800">Mes dernières demandes</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-semibold">
                      <th className="pb-3 font-medium">Date</th>
                      <th className="pb-3 font-medium">Priorité</th>
                      <th className="pb-3 font-medium">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(empStats.dernieresDemandes ?? []).map((dem) => (
                      <tr key={dem.id} className="border-b border-slate-55 last:border-0 hover:bg-slate-50/50 transition">
                        <td className="py-3.5 font-medium text-slate-700">
                          {new Date(dem.created_at).toLocaleDateString("fr-FR")}
                        </td>
                        <td className="py-3.5">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                            dem.priorite === "haute"
                              ? "bg-rose-50 text-rose-600"
                              : dem.priorite === "moyenne"
                              ? "bg-amber-50 text-amber-600"
                              : "bg-slate-100 text-slate-600"
                          }`}>
                            {dem.priorite}
                          </span>
                        </td>
                        <td className="py-3.5">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            dem.statut === "livree"
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                              : dem.statut === "refusee_responsable" || dem.statut === "refusee_admin"
                              ? "bg-rose-50 text-rose-600 border border-rose-100"
                              : "bg-amber-50 text-amber-600 border border-amber-100"
                          }`}>
                            {dem.statut.replace("_", " ")}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {(!empStats.dernieresDemandes || empStats.dernieresDemandes.length === 0) && (
                      <tr>
                        <td colSpan={3} className="py-6 text-center text-slate-400">
                          Aucune demande récente.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-slate-800">Besoin d'un équipement ?</h2>
              <div className="space-y-3">
                <QuickLink href="/dashboard/demandes" label="Nouvelle demande" color="indigo" />
                <QuickLink href="/dashboard/signalements" label="Signaler une panne" color="rose" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Sous-composant StatCard
function StatCard({
  title,
  value,
  icon,
  color,
  description,
  highlight = false,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: "indigo" | "emerald" | "sky" | "rose" | "amber" | "violet";
  description: string;
  highlight?: boolean;
}) {
  const colorMap = {
    indigo: "hover:border-indigo-100 bg-indigo-50/20",
    emerald: "hover:border-emerald-100 bg-emerald-50/20",
    sky: "hover:border-sky-100 bg-sky-50/20",
    rose: "hover:border-rose-100 bg-rose-50/20",
    amber: "hover:border-amber-100 bg-amber-50/20",
    violet: "hover:border-violet-100 bg-violet-50/20",
  };

  return (
    <div className={`group bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 ${highlight ? "border-amber-400 ring-2 ring-amber-400/20" : ""}`}>
      <div className="flex justify-between items-start">
        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</span>
          <h3 className="text-3xl font-extrabold text-slate-800 tracking-tight group-hover:text-slate-900 transition-colors">
            {value}
          </h3>
        </div>
        <div className={`p-3 rounded-2xl ${colorMap[color]} transition-colors`}>
          {icon}
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-4 font-medium">{description}</p>
    </div>
  );
}

// Sous-composant StatusItem
function StatusItem({
  label,
  count,
  color,
  icon
}: {
  label: string;
  count: number;
  color: "amber" | "sky" | "indigo" | "rose" | "emerald";
  icon: React.ReactNode;
}) {
  const badgeClasses = {
    amber: "bg-amber-50 text-amber-700 border border-amber-100",
    sky: "bg-sky-50 text-sky-700 border border-sky-100",
    indigo: "bg-indigo-50 text-indigo-700 border border-indigo-100",
    rose: "bg-rose-50 text-rose-700 border border-rose-100",
    emerald: "bg-emerald-50 text-emerald-700 border border-emerald-100",
  };

  return (
    <div className={`flex flex-col items-center justify-center p-4 rounded-2xl text-center space-y-1 ${badgeClasses[color]}`}>
      <div className="flex items-center gap-1">
        {icon}
        <span className="text-[11px] font-bold uppercase tracking-wider opacity-90">{label}</span>
      </div>
      <span className="text-2xl font-extrabold">{count}</span>
    </div>
  );
}

// Sous-composant QuickLink
function QuickLink({ href, label, color }: { href: string; label: string; color: "indigo" | "sky" | "emerald" | "amber" | "rose" }) {
  const bgClasses = {
    indigo: "bg-indigo-50 hover:bg-indigo-100 text-indigo-700",
    sky: "bg-sky-50 hover:bg-sky-100 text-sky-700",
    emerald: "bg-emerald-50 hover:bg-emerald-100 text-emerald-700",
    amber: "bg-amber-50 hover:bg-amber-100 text-amber-700",
    rose: "bg-rose-50 hover:bg-rose-100 text-rose-700",
  };

  return (
    <Link
      href={href}
      className={`group flex items-center justify-between px-5 py-4 rounded-2xl font-semibold text-sm transition-all duration-200 shadow-sm ${bgClasses[color]}`}
    >
      <span>{label}</span>
      <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200" />
    </Link>
  );
}
