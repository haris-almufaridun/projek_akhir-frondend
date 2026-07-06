import { useState, useMemo, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Search, X } from "lucide-react";
import {
  getLowonganPublic,
  createLowongan,
  updateLowongan,
  deleteLowongan,
} from "../../api/lowongan";

const emptyForm = {
  judul: "", perusahaan: "", lokasi: "", deskripsi: "", link_lamaran: "", batas_lamar: "",
};

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export default function KelolaLowongan() {
  const [jobs, setJobs]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [search, setSearch]     = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState(emptyForm);
  const [editingId, setEditId]  = useState(null);
  const [saving, setSaving]     = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    getLowonganPublic()
      .then((res) => setJobs(res.data ?? []))
      .catch(() => setError("Gagal memuat data lowongan."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (j) => j.judul.toLowerCase().includes(q) || j.perusahaan.toLowerCase().includes(q),
    );
  }, [jobs, search]);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const openCreate = () => { setForm(emptyForm); setEditId(null); setShowForm(true); };
  const openEdit   = (j)  => {
    setForm({
      judul:        j.judul        ?? "",
      perusahaan:   j.perusahaan   ?? "",
      lokasi:       j.lokasi       ?? "",
      deskripsi:    j.deskripsi    ?? "",
      link_lamaran: j.link_lamaran ?? "",
      batas_lamar:  j.batas_lamar  ?? "",
    });
    setEditId(j.id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateLowongan(editingId, form);
      } else {
        await createLowongan(form);
      }
      setShowForm(false);
      fetchData();
    } catch (err) {
      alert(err?.response?.data?.message ?? "Gagal menyimpan data.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus lowongan ini?")) return;
    try {
      await deleteLowongan(id);
      setJobs((p) => p.filter((j) => j.id !== id));
    } catch {
      alert("Gagal menghapus lowongan.");
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-sm text-gray-400">
      Memuat data lowongan...
    </div>
  );
  if (error) return (
    <div className="flex items-center justify-center py-20 text-sm text-red-500">{error}</div>
  );

  return (
    <div className="flex flex-col gap-5">

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari jabatan atau perusahaan..."
            className="w-72 rounded-lg border border-gray-200 py-2 pl-9 pr-4 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
        </div>
        <button onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors">
          <Plus size={15} /> Tambah Lowongan
        </button>
      </div>

      {/* Modal form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="font-bold text-gray-800">
                {editingId ? "Edit Lowongan" : "Tambah Lowongan Baru"}
              </h2>
              <button onClick={() => setShowForm(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-6 py-5">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { id: "judul",       label: "Judul Lowongan",   type: "text", req: true  },
                  { id: "perusahaan",  label: "Perusahaan",        type: "text", req: true  },
                  { id: "lokasi",      label: "Lokasi",            type: "text", req: true  },
                  { id: "batas_lamar", label: "Batas Pendaftaran", type: "date", req: false },
                ].map(({ id, label, type, req }) => (
                  <div key={id} className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-gray-600">{label}{req && " *"}</label>
                    <input name={id} type={type} value={form[id]} onChange={handleChange}
                      required={req}
                      className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-600">Link Lamaran *</label>
                <input name="link_lamaran" type="url" value={form.link_lamaran}
                  onChange={handleChange} required placeholder="https://..."
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-600">Deskripsi Pekerjaan *</label>
                <textarea name="deskripsi" value={form.deskripsi} onChange={handleChange}
                  rows={4} required placeholder="Jelaskan tanggung jawab dan kualifikasi..."
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 resize-none" />
              </div>

              <div className="flex gap-3 border-t border-gray-100 pt-4">
                <button type="submit" disabled={saving}
                  className="rounded-lg bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
                  {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambahkan"}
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
                <th className="px-5 py-3 text-left">Lowongan</th>
                <th className="px-4 py-3 text-left">Perusahaan</th>
                <th className="px-4 py-3 text-left">Lokasi</th>
                <th className="px-4 py-3 text-left">Batas Lamar</th>
                <th className="px-4 py-3 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-gray-400">
                    Tidak ada data lowongan.
                  </td>
                </tr>
              ) : filtered.map((j) => {
                const sisa = j.batas_lamar
                  ? Math.ceil((new Date(j.batas_lamar) - new Date()) / 86400000)
                  : null;
                return (
                  <tr key={j.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-gray-800">{j.judul}</p>
                      {j.link_lamaran && (
                        <a href={j.link_lamaran} target="_blank" rel="noreferrer"
                          className="text-xs text-primary-600 hover:underline">
                          Link Lamaran ↗
                        </a>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">{j.perusahaan}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{j.lokasi}</td>
                    <td className="px-4 py-3">
                      {j.batas_lamar ? (
                        <>
                          <p className="text-xs text-gray-700">{fmtDate(j.batas_lamar)}</p>
                          <p className={`text-[11px] font-medium ${
                            sisa < 0 ? "text-red-500" : sisa <= 7 ? "text-gold-600" : "text-gray-400"
                          }`}>
                            {sisa < 0 ? "Ditutup" : `${sisa} hari lagi`}
                          </p>
                        </>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(j)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition-colors">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => handleDelete(j.id)}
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
          <p className="text-xs text-gray-400">
            Menampilkan {filtered.length} dari {jobs.length} lowongan
          </p>
        </div>
      </div>
    </div>
  );
}
