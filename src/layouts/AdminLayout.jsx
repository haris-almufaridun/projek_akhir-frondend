import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileBarChart2,
  ShieldCheck,
  Megaphone,
  UserCog,
  LogOut,
  Bell,
  ChevronRight,
  GraduationCap,
  Settings,
} from "lucide-react";

const allLinks = [
  { to: "/admin/dashboard",    label: "Dashboard",          Icon: LayoutDashboard, roles: ["admin","super_admin"] },
  { to: "/admin/alumni",       label: "Data Alumni",        Icon: Users,           roles: ["admin","super_admin"] },
  { to: "/admin/verifikasi",   label: "Verifikasi Dokumen", Icon: ShieldCheck,     roles: ["admin","super_admin"] },
  { to: "/admin/lowongan",     label: "Kelola Lowongan",    Icon: Briefcase,       roles: ["admin","super_admin"] },
  { to: "/admin/pengumuman",   label: "Pengumuman",         Icon: Megaphone,       roles: ["admin","super_admin"] },
  { to: "/admin/pengguna",     label: "Kelola Pengguna",    Icon: UserCog,         roles: ["super_admin"] },
  { to: "/admin/laporan",      label: "Laporan",            Icon: FileBarChart2,   roles: ["admin","super_admin"] },
];

const breadcrumbLabel = {
  "/admin/dashboard":   "Dashboard",
  "/admin/alumni":      "Data Alumni",
  "/admin/verifikasi":  "Verifikasi Dokumen",
  "/admin/lowongan":    "Kelola Lowongan",
  "/admin/pengumuman":  "Pengumuman",
  "/admin/pengguna":    "Kelola Pengguna",
  "/admin/laporan":     "Laporan",
};

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const links = allLinks.filter((l) => l.roles.includes(user?.role));

  const handleLogout = async () => { await logout(); navigate("/"); };

  const currentLabel =
    Object.entries(breadcrumbLabel).find(([p]) => location.pathname.startsWith(p))?.[1] ?? "Admin";

  const initials = user?.name
    ?.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase() ?? "A";

  return (
    <div className="flex min-h-screen flex-col bg-gray-100">

      {/* ── Top bar ── */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-gray-200 bg-white px-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-700">
            <GraduationCap size={16} className="text-gold-300" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-primary-700">SI Alumni &amp; Karir</p>
            <p className="text-[10px] uppercase tracking-wide text-gray-400">Panel Admin</p>
          </div>
        </div>

        <nav className="hidden items-center gap-1 text-xs text-gray-400 md:flex">
          <span>Admin</span>
          <ChevronRight size={12} />
          <span className="font-semibold text-primary-600">{currentLabel}</span>
        </nav>

        <div className="flex items-center gap-3">
          <button className="relative rounded-full p-1.5 text-gray-500 hover:bg-gray-100">
            <Bell size={18} />
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
          </button>
          <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 px-3 py-1.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-700 text-xs font-bold text-white">
              {initials}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold text-gray-700 leading-tight">{user?.name}</p>
              <p className="text-[10px] capitalize text-gray-400">{user?.role?.replace("_", " ")}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1">

        {/* ── Sidebar ── */}
        <aside className="flex w-56 shrink-0 flex-col bg-primary-800">
          <div className="px-4 pt-5 pb-2">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-primary-300">
              Menu Admin
            </p>
          </div>

          <nav className="relative flex flex-1 flex-col gap-0.5 px-2">
            {links.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-primary-600 text-white shadow-sm"
                      : "text-primary-100 hover:bg-primary-700 hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 h-6 w-1 rounded-r-full bg-gold-400" />
                    )}
                    <Icon size={16} className={`shrink-0 ${isActive ? "text-gold-300" : "text-primary-300 group-hover:text-white"}`} />
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="mx-4 my-3 border-t border-primary-700" />

          <div className="px-2 pb-4">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-primary-200 transition-colors hover:bg-red-900/30 hover:text-red-300"
            >
              <LogOut size={16} className="shrink-0" />
              Keluar
            </button>
          </div>
        </aside>

        {/* ── Main content ── */}
        <main className="flex-1 overflow-auto">
          <div className="border-b border-gray-200 bg-white px-8 py-4">
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span>Panel Admin</span>
              <ChevronRight size={12} />
              <span className="font-semibold text-primary-700">{currentLabel}</span>
            </div>
            <h1 className="mt-0.5 text-lg font-bold text-gray-800">{currentLabel}</h1>
          </div>
          <div className="p-8">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
}
