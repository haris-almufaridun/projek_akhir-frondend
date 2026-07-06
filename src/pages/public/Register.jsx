import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { register as registerApi, getProdi } from "../../api/auth";
import Card from "../../components/Card";
import Button from "../../components/Button";
import PageHeader from "../../components/PageHeader";

export default function Register() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [prodiList, setProdiList] = useState([]);

  const [form, setForm] = useState({
    nama: "", nim: "", email: "", prodi_id: "",
    angkatan: "", password: "", password_confirmation: "",
  });

  const [showPass,    setShowPass]    = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error,       setError]       = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting,  setSubmitting]  = useState(false);

  useEffect(() => {
    getProdi().then((res) => setProdiList(res.data ?? [])).catch(() => {});
  }, []);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    if (form.password !== form.password_confirmation) {
      setFieldErrors({ password_confirmation: "Password tidak cocok." });
      return;
    }

    setSubmitting(true);
    try {
      const data = await registerApi({
        nama:                  form.nama,
        nim:                   form.nim,
        email:                 form.email,
        prodi_id:              form.prodi_id,
        angkatan:              form.angkatan,
        password:              form.password,
        password_confirmation: form.password_confirmation,
      });

      // Simpan token & user, lalu arahkan ke dashboard
      localStorage.setItem("token", data.token);
      localStorage.setItem("user",  JSON.stringify(data.user));
      navigate("/alumni/dashboard");
    } catch (err) {
      if (!err.response) {
        setError("Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.");
      } else if (err.response?.status === 422) {
        const errs = err.response.data?.errors ?? {};
        setFieldErrors(errs);
        setError("Periksa kembali data yang Anda masukkan.");
      } else {
        setError(err.response?.data?.message ?? "Terjadi kesalahan. Coba lagi.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1999 }, (_, i) => currentYear - i);

  const fieldErr = (key) => {
    const v = fieldErrors[key];
    return v ? (Array.isArray(v) ? v[0] : v) : null;
  };

  return (
    <div>
      <PageHeader
        title="Daftar Akun Alumni"
        subtitle="Buat akun untuk mengakses fitur alumni PPKA UNUHA."
        compact
      />
      <div className="mx-auto flex max-w-lg flex-col gap-6 px-6 py-12">
        <Card>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            {/* Nama Lengkap */}
            <Field label="Nama Lengkap" error={fieldErr("nama")}>
              <input
                type="text"
                value={form.nama}
                onChange={set("nama")}
                required
                placeholder="Masukkan nama lengkap"
                className={inputCls(fieldErr("nama"))}
              />
            </Field>

            {/* NIM */}
            <Field label="NIM" error={fieldErr("nim")}>
              <input
                type="text"
                value={form.nim}
                onChange={set("nim")}
                required
                placeholder="Contoh: 2021010001"
                className={inputCls(fieldErr("nim"))}
              />
            </Field>

            {/* Email (Google) */}
            <Field label="Email (akun Google)" error={fieldErr("email")}>
              <input
                type="email"
                value={form.email}
                onChange={set("email")}
                required
                placeholder="nama@gmail.com"
                className={inputCls(fieldErr("email"))}
              />
            </Field>

            {/* Program Studi */}
            <Field label="Program Studi" error={fieldErr("prodi_id")}>
              <select
                value={form.prodi_id}
                onChange={set("prodi_id")}
                required
                className={inputCls(fieldErr("prodi_id"))}
              >
                <option value="">-- Pilih Program Studi --</option>
                {/* Kelompokkan per fakultas */}
                {Object.entries(
                  prodiList.reduce((acc, p) => {
                    const fak = p.fakultas ?? "Lainnya";
                    if (!acc[fak]) acc[fak] = [];
                    acc[fak].push(p);
                    return acc;
                  }, {})
                ).map(([fak, list]) => (
                  <optgroup key={fak} label={fak}>
                    {list.map((p) => (
                      <option key={p.id} value={p.id}>{p.nama}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </Field>

            {/* Angkatan */}
            <Field label="Angkatan" error={fieldErr("angkatan")}>
              <select
                value={form.angkatan}
                onChange={set("angkatan")}
                required
                className={inputCls(fieldErr("angkatan"))}
              >
                <option value="">-- Pilih Tahun Angkatan --</option>
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </Field>

            {/* Password */}
            <Field label="Password" error={fieldErr("password")}>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={set("password")}
                  required
                  placeholder="Minimal 8 karakter"
                  className={`w-full pr-11 ${inputCls(fieldErr("password"))}`}
                />
                <TogglePass show={showPass} toggle={() => setShowPass((v) => !v)} />
              </div>
            </Field>

            {/* Konfirmasi Password */}
            <Field label="Konfirmasi Password" error={fieldErr("password_confirmation")}>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  value={form.password_confirmation}
                  onChange={set("password_confirmation")}
                  required
                  placeholder="Ulangi password"
                  className={`w-full pr-11 ${inputCls(fieldErr("password_confirmation"))}`}
                />
                <TogglePass show={showConfirm} toggle={() => setShowConfirm((v) => !v)} />
              </div>
            </Field>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
                {error}
              </div>
            )}

            <Button type="submit" variant="primary" disabled={submitting} className="w-full mt-1">
              {submitting ? "Mendaftar..." : "Daftar Sekarang"}
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-gray-500">
          Sudah punya akun?{" "}
          <Link to="/login" className="font-semibold text-primary-600 hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm text-gray-600">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

function TogglePass({ show, toggle }) {
  return (
    <button
      type="button"
      onClick={toggle}
      tabIndex={-1}
      aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
    >
      {show ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );
}

const inputCls = (hasError) =>
  `rounded-xl border px-4 py-2.5 text-sm outline-none transition ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-400"
      : "border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
  }`;
