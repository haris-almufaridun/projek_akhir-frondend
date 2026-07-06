import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  UserCircle,
  ClipboardList,
  Briefcase,
  FolderOpen,
  Search,
  TableProperties,
  LogOut,
  Bell,
  ChevronRight,
  GraduationCap,
} from "lucide-react";

const linksByRole = {
  alumni: [
    { to: "/alumni/dashboard", label: "Dashboard", Icon: LayoutDashboard },
    { to: "/alumni/profil", label: "Profil Saya", Icon: UserCircle },
    { to: "/alumni/form", label: "Tracer Study", Icon: ClipboardList },
    { to: "/alumni/riwayat-kerja", label: "Riwayat Karir", Icon: Briefcase },
    { to: "/alumni/dokumen", label: "Dokumen", Icon: FolderOpen },
    { to: "/alumni/lowongan", label: "Lowongan Karir", Icon: Search },
  ],
  mahasiswa: [
    { to: "/alumni/dashboard", label: "Dashboard", Icon: LayoutDashboard },
    { to: "/alumni/profil", label: "Profil Saya", Icon: UserCircle },
    { to: "/alumni/form", label: "Tracer Study", Icon: ClipboardList },
    { to: "/alumni/riwayat-kerja", label: "Riwayat Karir", Icon: Briefcase },
    { to: "/alumni/dokumen", label: "Dokumen", Icon: FolderOpen },
    { to: "/alumni/lowongan", label: "Lowongan Karir", Icon: Search },
  ],
  dosen: [{ to: "/alumni/data-alumni", label: "Data Alumni", Icon: TableProperties }],
  pimpinan: [{ to: "/alumni/data-alumni", label: "Data Alumni", Icon: TableProperties }],
};

const breadcrumbLabel = {
  "/alumni/dashboard": "Dashboard",
  "/alumni/profil": "Profil Saya",
  "/alumni/form": "Tracer Study",
  "/alumni/riwayat-kerja": "Riwayat Karir",
  "/alumni/dokumen": "Dokumen",
  "/alumni/lowongan": "Lowongan Karir",
  "/alumni/data-alumni": "Data Alumni",
};

export default function AlumniLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const links = linksByRole[user?.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const currentLabel =
    Object.entries(breadcrumbLabel).find(([path]) =>
      location.pathname.startsWith(path)
    )?.[1] ?? "Halaman";

  const initials = user?.name
    ?.split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() ?? "U";

  return (
    <div className="flex min-h-screen flex-col bg-gray-100">

      {/* ── Top bar ── */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-gray-200 bg-white px-6 shadow-sm">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-700">
            <GraduationCap size={16} className="text-gold-300" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-primary-700">SI Alumni &amp; Karir</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-wide">Universitas Nurul Huda</p>
          </div>
        </div>

        {/* Breadcrumb tengah */}
        <nav className="hidden items-center gap-1 text-xs text-gray-400 md:flex">
          <span>Beranda</span>
          <ChevronRight size={12} />
          <span>Portal Alumni</span>
          <ChevronRight size={12} />
          <span className="font-semibold text-primary-600">{currentLabel}</span>
        </nav>

        {/* User info + notif */}
        <div className="flex items-center gap-3">
          <button className="relative rounded-full p-1.5 text-gray-500 hover:bg-gray-100">
            <Bell size={18} />
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-gold-500" />
          </button>
          <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 px-3 py-1.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-700 text-xs font-bold text-white">
              {initials}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold text-gray-700 leading-tight">{user?.name}</p>
              <p className="text-[10px] capitalize text-gray-400">{user?.role}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1">

        {/* ── Sidebar ── */}
        <aside className="flex w-56 shrink-0 flex-col bg-primary-800">

          {/* Label menu */}
          <div className="px-4 pt-5 pb-2">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-primary-300">
              Menu Utama
            </p>
          </div>

          {/* Navigation */}
          <nav className="flex flex-1 flex-col gap-0.5 px-2">
            {links.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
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
                    <Icon
                      size={16}
                      className={`shrink-0 transition-colors ${
                        isActive ? "text-gold-300" : "text-primary-300 group-hover:text-white"
                      }`}
                    />
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Divider */}
          <div className="mx-4 my-3 border-t border-primary-700" />

          {/* Logout */}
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

        {/* ── Konten utama ── */}
        <main className="flex-1 overflow-auto">
          {/* Page header bar */}
          <div className="border-b border-gray-200 bg-white px-8 py-4">
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span>Portal Alumni</span>
              <ChevronRight size={12} />
              <span className="font-semibold text-primary-700">{currentLabel}</span>
            </div>
            <h1 className="mt-0.5 text-lg font-bold text-gray-800">{currentLabel}</h1>
          </div>

          {/* Content */}
          <div className="p-8">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
}
