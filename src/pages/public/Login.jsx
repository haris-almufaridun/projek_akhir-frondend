import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Card from "../../components/Card";
import Button from "../../components/Button";
import PageHeader from "../../components/PageHeader";

const dashboardPathByRole = {
  alumni:      "/alumni/dashboard",
  mahasiswa:   "/alumni/dashboard",
  admin:       "/admin/dashboard",
  super_admin: "/admin/dashboard",
  dosen:       "/alumni/data-alumni",
  pimpinan:    "/alumni/data-alumni",
};

export default function Login() {
  const { login }    = useAuth();
  const navigate     = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password,   setPassword]   = useState("");
  const [showPass,   setShowPass]   = useState(false);
  const [error,      setError]      = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(identifier, password);
      navigate(dashboardPathByRole[user.role] || "/");
    } catch (err) {
      if (!err.response) {
        setError("Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.");
      } else if (err.response?.status === 401) {
        setError("Email/NIM atau password salah.");
      } else if (err.response?.status === 403) {
        setError("Akun Anda telah dinonaktifkan. Hubungi administrator.");
      } else {
        setError(err.response?.data?.message ?? "Terjadi kesalahan. Coba lagi.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Masuk"
        subtitle="Gunakan akun alumni, admin, atau dosen/pimpinan."
        compact
      />
      <div className="mx-auto flex max-w-md flex-col gap-6 px-6 py-16">
        <Card>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            {/* Email / NIM */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="identifier" className="text-sm text-gray-600">
                Email / NIM
              </label>
              <input
                id="identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                placeholder="email@ppka-unuha.ac.id"
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              />
            </div>

            {/* Password + ikon mata */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-sm text-gray-600">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Masukkan password"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 pr-11 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  tabIndex={-1}
                  aria-label={showPass ? "Sembunyikan password" : "Tampilkan password"}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Pesan error */}
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-600">
                {error}
              </div>
            )}

            <Button type="submit" variant="primary" disabled={submitting} className="w-full mt-1">
              {submitting ? "Memproses..." : "Login"}
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-gray-500">
          Belum punya akun?{" "}
          <Link to="/daftar" className="font-semibold text-primary-600 hover:underline">
            Daftar di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
