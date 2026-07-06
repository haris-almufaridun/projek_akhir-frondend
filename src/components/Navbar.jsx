import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Button from "./Button";
import logo from "../assets/logo-unuha.png";

const publicLinks = [
  { to: "/", label: "Beranda" },
  { to: "/lowongan", label: "Lowongan" },
  { to: "/tentang", label: "Tentang Kami" },
];

const dashboardPathByRole = {
  alumni: "/alumni/dashboard",
  mahasiswa: "/alumni/dashboard",
  admin: "/admin/dashboard",
  super_admin: "/admin/dashboard",
  dosen: "/alumni/dashboard",
  pimpinan: "/alumni/dashboard",
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-10 border-b border-primary-50 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Universitas Nurul Huda" className="h-10 w-10 rounded-full" />
          <span className="leading-tight">
            <span className="block text-base font-bold text-primary-500">SI Alumni & Karir</span>
            <span className="block text-xs text-gray-400">Universitas Nurul Huda</span>
          </span>
        </Link>
        <div className="hidden items-center gap-6 md:flex">
          {publicLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium ${isActive ? "text-primary-500" : "text-gray-600 hover:text-primary-500"}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link to={dashboardPathByRole[user.role] || "/"}>
                <Button variant="ghost">Dashboard</Button>
              </Link>
              <Button variant="secondary" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <Link to="/login">
              <Button variant="primary">Login</Button>
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
