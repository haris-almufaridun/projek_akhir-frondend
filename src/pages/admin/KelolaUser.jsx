import { useState, useMemo, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Search, X, ShieldCheck, UserCog, Eye, EyeOff } from "lucide-react";
import { getAllUsers, createUser, updateUser, deleteUser, toggleAktifUser } from "../../api/user";

const roleOpts = ["alumni","mahasiswa","dosen","pimpinan","admin","super_admin"];
const roleLabel = {
  alumni:      "Alumni",
  mahasiswa:   "Mahasiswa",
  dosen:       "Dosen",
  pimpinan:    "Pimpinan",
  admin:       "Admin",
  super_admin: "Super Admin",
};
const roleColor = {
  alumni:      "bg-primary-50 text-primary-700",
  mahasiswa:   "bg-blue-50 text-blue-700",
  dosen:       "bg-purple-50 text-purple-700",
  pimpinan:    "bg-gold-100 text-gold-700",
  admin:       "bg-orange-50 text-orange-700",
  super_admin: "bg-red-50 text-red-600",
};

const emptyForm = { nama:"", email:"", username:"", password:"", role:"alumni", status_aktif:true };

export default function KelolaUser() {
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [search, setSearch]     = useState("");
  const [filterRole, setRole]   = useState("Semua");
  const [filterAkt, setAkt]     = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState(emptyForm);
  const [editingId, setEditId]  = useState(null);
  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving]     = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    getAllUsers()
      .then((res) => setUsers(res.data ?? []))
      .catch(() => setError("Gagal memuat data pengguna."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = useMemo(() => users.filter((u) => {
    const q = search.toLowerCase();
    const mq = !q || u.nama.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.username.includes(q);
    const mr = filterRole === "Semua" || u.role === filterRole;
    const ma = filterAkt  === "Semua" || (filterAkt === "Aktif" ? u.status_aktif : !u.status_aktif);
    return mq && mr && ma;
  }), [users, search, filterRole, filterAkt]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };

  const openCreate = () => { setForm(emptyForm); setEditId(null); setShowForm(true); };
  const openEdit   = (u)  => { setForm({ ...u, password:"" }); setEditId(u.id); setShowForm(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await updateUser(editingId, payload);
      } else {
        await createUser(form);
      }
      setShowForm(false);
      fetchData();
    } catch (err) {
      alert(err?.response?.data?.message ?? "Gagal menyimpan pengguna.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus pengguna ini? Tindakan ini tidak dapat dibatalkan.")) return;
    try {
      await deleteUser(id);
      setUsers((p) => p.filter((u) => u.id !== id));
    } catch (err) {
      alert(err?.response?.data?.message ?? "Gagal menghapus pengguna.");
    }
  };

  const toggleAktif = async (id) => {
    try {
      await toggleAktifUser(id);
      setUsers((p) => p.map((u) => u.id === id ? { ...u, status_aktif: !u.status_aktif } : u));
    } catch {
      alert("Gagal mengubah status pengguna.");
    }
  };

  const fmtDate = (s) => new Date(s).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"});

  const roleCounts = roleOpts.reduce((acc, r) => ({ ...acc, [r]: users.filter((u) => u.role === r).length }), {});

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-sm text-gray-400">
      Memuat data pengguna...
    </div>
  );
  if (error) return (
    <div className="flex items-center justify-center py-20 text-sm text-red-500">{error}</div>
  );

  return (
    <div className="flex flex-col gap-5">

      {/* Role summary chips */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setRole("Semua")}
          className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${filterRole==="Semua" ? "bg-primary-600 border-primary-600 text-white" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
          Semua ({users.length})
        </button>
        {roleOpts.map((r) => (
          <button key={r} onClick={() => setRole(r)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${filterRole===r ? "bg-primary-600 border-primary-600 text-white" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
            {roleLabel[r]} ({roleCounts[r] ?? 0})
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama, email, username..."
              className="w-64 rounded-lg border border-gray-200 py-2 pl-9 pr-4 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
          </div>
          <select value={filterAkt} onChange={(e) => setAkt(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500">
            {["Semua","Aktif","Nonaktif"].map((s) => <option key={s}>{s}</option>)}
          </select>
          <span className="text-xs text-gray-400">{filtered.length} pengguna</span>
        </div>
        <button onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors">
          <Plus size={15} /> Tambah Pengguna
        </button>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="font-bold text-gray-800 flex items-center gap-2">
                <UserCog size={18} className="text-primary-600" />
                {editingId ? "Edit Pengguna" : "Tambah Pengguna"}
              </h2>
              <button onClick={() => setShowForm(false)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-6 py-5">
              {[
                { id:"nama",     label:"Nama Lengkap",  type:"text",  ph:"Dr. Ahmad Fauzan" },
                { id:"email",    label:"Email",          type:"email", ph:"user@unuha.ac.id" },
                { id:"username", label:"Username",       type:"text",  ph:"username_unik" },
              ].map(({ id, label, type, ph }) => (
                <div key={id} className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-600">{label} *</label>
                  <input name={id} type={type} value={form[id]} onChange={handleChange} required placeholder={ph}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
                </div>
              ))}

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-600">{editingId ? "Password (kosongkan jika tidak diubah)" : "Password *"}</label>
                <div className="relative">
                  <input name="password" type={showPass ? "text" : "password"} value={form.password} onChange={handleChange}
                    required={!editingId} placeholder="Min. 8 karakter"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 pr-10 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-600">Role / Hak Akses *</label>
                <select name="role" value={form.role} onChange={handleChange}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500">
                  {roleOpts.map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}
                </select>
                <p className="text-[11px] text-gray-400">
                  {form.role === "super_admin" && "Akses penuh ke semua fitur termasuk manajemen pengguna."}
                  {form.role === "admin"       && "Kelola alumni, lowongan, dokumen, dan pengumuman."}
                  {form.role === "pimpinan"    && "Akses laporan dan dashboard ringkasan."}
                  {form.role === "dosen"       && "Akses data alumni prodi yang bersangkutan."}
                  {form.role === "mahasiswa"   && "Akses terbatas: info lowongan dan pengumuman."}
                  {form.role === "alumni"      && "Akses portal alumni: profil, riwayat kerja, dokumen, lowongan."}
                </p>
              </div>

              <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer rounded-xl border border-gray-100 bg-gray-50 p-3">
                <input type="checkbox" name="status_aktif" checked={form.status_aktif} onChange={handleChange} className="h-4 w-4 rounded accent-primary-600" />
                <span className="font-medium">Akun aktif</span>
                <span className="text-xs text-gray-400">(nonaktifkan untuk menangguhkan akses login)</span>
              </label>

              <div className="flex gap-3 border-t border-gray-100 pt-4">
                <button type="submit" disabled={saving}
                  className="rounded-lg bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
                  {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Buat Pengguna"}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="rounded-lg border border-gray-200 px-5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tabel */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-3 text-left">Pengguna</th>
                <th className="px-4 py-3 text-left">Username</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Dibuat</th>
                <th className="px-4 py-3 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-gray-400">Tidak ada data pengguna.</td></tr>
              ) : filtered.map((u, i) => {
                const initials = u.nama.split(" ").map((n) => n[0]).slice(0,2).join("").toUpperCase();
                return (
                  <tr key={u.id} className={`hover:bg-gray-50 transition-colors ${i%2===1?"bg-gray-50/30":""}`}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-700 text-xs font-bold text-white">
                          {initials}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{u.nama}</p>
                          <p className="text-xs text-gray-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-600">{u.username}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${roleColor[u.role]}`}>
                        {u.role === "super_admin" && <ShieldCheck size={11} />}
                        {roleLabel[u.role]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleAktif(u.id)}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors ${u.status_aktif ? "bg-primary-50 text-primary-700 hover:bg-primary-100" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
                        {u.status_aktif ? "Aktif" : "Nonaktif"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">{fmtDate(u.created)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(u)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition-colors">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => handleDelete(u.id)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="border-t border-gray-100 bg-gray-50 px-5 py-2.5">
          <p className="text-xs text-gray-400">Menampilkan {filtered.length} dari {users.length} pengguna</p>
        </div>
      </div>
    </div>
  );
}
