import { useState, useMemo, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Search, X, Megaphone, Pin, PinOff } from "lucide-react";
import {
  getAllPengumuman,
  createPengumuman,
  updatePengumuman,
  deletePengumuman,
  togglePublishPengumuman,
  togglePentingPengumuman,
} from "../../api/pengumuman";

const emptyForm = {
  judul: "", isi: "", kategori: "Umum", tanggal_mulai: "", tanggal_selesai: "", penting: false, status_publish: true,
};

const kategoriOpts = ["Umum","Tracer Study","Lowongan","Acara","Pelatihan","Beasiswa","Akademik"];

export default function KelolaPengumuman() {
  const [data, setData]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [search, setSearch]     = useState("");
  const [filterKat, setKat]     = useState("Semua");
  const [filterPub, setPub]     = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState(emptyForm);
  const [editingId, setEditId]  = useState(null);
  const [expandId, setExpandId] = useState(null);
  const [saving, setSaving]     = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    getAllPengumuman()
      .then((res) => setData(res.data ?? []))
      .catch(() => setError("Gagal memuat data pengumuman."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = useMemo(() => data.filter((d) => {
    const q = search.toLowerCase();
    const mq = !q || d.judul.toLowerCase().includes(q) || d.isi.toLowerCase().includes(q);
    const mk = filterKat === "Semua" || d.kategori === filterKat;
    const mp = filterPub === "Semua" || (filterPub === "Publish" ? d.status_publish : !d.status_publish);
    return mq && mk && mp;
  }), [data, search, filterKat, filterPub]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };

  const openCreate = () => { setForm(emptyForm); setEditId(null); setShowForm(true); };
  const openEdit   = (item) => { setForm({ ...item }); setEditId(item.id); setShowForm(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updatePengumuman(editingId, form);
      } else {
        await createPengumuman(form);
      }
      setShowForm(false);
      fetchData();
    } catch (err) {
      alert(err?.response?.data?.message ?? "Gagal menyimpan pengumuman.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus pengumuman ini?")) return;
    try {
      await deletePengumuman(id);
      setData((p) => p.filter((d) => d.id !== id));
    } catch {
      alert("Gagal menghapus pengumuman.");
    }
  };

  const togglePenting = async (id) => {
    try {
      await togglePentingPengumuman(id);
      setData((p) => p.map((d) => d.id === id ? { ...d, penting: !d.penting } : d));
    } catch {
      alert("Gagal mengubah status penting.");
    }
  };

  const togglePublish = async (id) => {
    try {
      await togglePublishPengumuman(id);
      setData((p) => p.map((d) => d.id === id ? { ...d, status_publish: !d.status_publish } : d));
    } catch {
      alert("Gagal mengubah status publish.");
    }
  };

  const counts = {
    total:   data.length,
    publish: data.filter((d) => d.status_publish).length,
    penting: data.filter((d) => d.penting).length,
  };

  const fmtDate = (s) => s ? new Date(s).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}) : "—";

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-sm text-gray-400">
      Memuat data pengumuman...
    </div>
  );
  if (error) return (
    <div className="flex items-center justify-center py-20 text-sm text-red-500">{error}</div>
  );

  return (
    <div className="flex flex-col gap-5">

      {/* Stat ringkas */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label:"Total Pengumuman", value:counts.total,   color:"bg-primary-50 border-primary-200 text-primary-700" },
          { label:"Dipublish",        value:counts.publish,  color:"bg-primary-50 border-primary-200 text-primary-700" },
          { label:"Ditandai Penting", value:counts.penting,  color:"bg-gold-50 border-gold-200 text-gold-700" },
        ].map(({ label, value, color }) => (
          <div key={label} className={`rounded-xl border p-4 ${color}`}>
            <p className="text-xs font-medium opacity-70">{label}</p>
            <p className="mt-1 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari judul atau isi..."
              className="w-64 rounded-lg border border-gray-200 py-2 pl-9 pr-4 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
          </div>
          <select value={filterKat} onChange={(e) => setKat(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500">
            {["Semua",...kategoriOpts].map((k) => <option key={k}>{k}</option>)}
          </select>
          <select value={filterPub} onChange={(e) => setPub(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500">
            {["Semua","Publish","Draft"].map((k) => <option key={k}>{k}</option>)}
          </select>
        </div>
        <button onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors">
          <Plus size={15} /> Tambah Pengumuman
        </button>
      </div>

      {/* Modal form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="font-bold text-gray-800">{editingId ? "Edit Pengumuman" : "Tambah Pengumuman"}</h2>
              <button onClick={() => setShowForm(false)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-6 py-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-600">Judul Pengumuman *</label>
                <input name="judul" value={form.judul} onChange={handleChange} required placeholder="Tulis judul yang jelas..."
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-600">Kategori</label>
                  <select name="kategori" value={form.kategori} onChange={handleChange}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500">
                    {kategoriOpts.map((k) => <option key={k}>{k}</option>)}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-600">Tanggal Mulai</label>
                  <input name="tanggal_mulai" type="date" value={form.tanggal_mulai} onChange={handleChange}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-600">Tanggal Berakhir</label>
                  <input name="tanggal_selesai" type="date" value={form.tanggal_selesai} onChange={handleChange}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-600">Isi Pengumuman *</label>
                <textarea name="isi" value={form.isi} onChange={handleChange} rows={5} required placeholder="Tulis isi pengumuman secara lengkap..."
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 resize-none" />
              </div>

              <div className="flex flex-col gap-2 rounded-xl border border-gray-100 bg-gray-50 p-4">
                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input type="checkbox" name="penting" checked={form.penting} onChange={handleChange} className="h-4 w-4 rounded accent-gold-500" />
                  <span className="font-medium">Tandai sebagai <span className="text-gold-700">Pengumuman Penting</span></span>
                  <span className="text-xs text-gray-400">(muncul di bagian atas)</span>
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input type="checkbox" name="status_publish" checked={form.status_publish} onChange={handleChange} className="h-4 w-4 rounded accent-primary-600" />
                  <span className="font-medium">Publish sekarang</span>
                  <span className="text-xs text-gray-400">(centang untuk langsung tampil di portal)</span>
                </label>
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

      {/* List pengumuman */}
      <div className="flex flex-col gap-3">
        {filtered.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white py-12 text-center text-sm text-gray-400">
            Tidak ada pengumuman yang cocok dengan filter.
          </div>
        )}
        {filtered.map((item) => (
          <div key={item.id} className={`rounded-xl border bg-white shadow-sm transition-all ${item.penting ? "border-gold-300" : "border-gray-200"}`}>
            <div className="flex items-start gap-4 px-5 py-4">
              <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.penting ? "bg-gold-100" : "bg-primary-50"}`}>
                <Megaphone size={18} className={item.penting ? "text-gold-600" : "text-primary-600"} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${item.penting ? "bg-gold-100 text-gold-700" : "bg-primary-50 text-primary-700"}`}>
                    {item.kategori}
                  </span>
                  {item.penting && (
                    <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[10px] font-bold text-gold-700">PENTING</span>
                  )}
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${item.status_publish ? "bg-primary-50 text-primary-700" : "bg-gray-100 text-gray-500"}`}>
                    {item.status_publish ? "Publish" : "Draft"}
                  </span>
                </div>

                <p className="mt-1.5 font-semibold text-gray-800 leading-snug">{item.judul}</p>

                {expandId === item.id ? (
                  <p className="mt-1 text-xs text-gray-500 leading-relaxed">{item.isi}</p>
                ) : (
                  <p className="mt-1 text-xs text-gray-500 line-clamp-2">{item.isi}</p>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <span className="text-[11px] text-gray-400">{fmtDate(item.tanggal_mulai)} — {fmtDate(item.tanggal_selesai)}</span>
                  <button onClick={() => setExpandId(expandId === item.id ? null : item.id)}
                    className="text-[11px] text-primary-600 hover:underline">
                    {expandId === item.id ? "Sembunyikan" : "Baca Selengkapnya"}
                  </button>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <div className="flex gap-1">
                  <button title={item.penting ? "Hapus tanda penting" : "Tandai penting"}
                    onClick={() => togglePenting(item.id)}
                    className={`rounded-lg p-1.5 transition-colors ${item.penting ? "text-gold-500 hover:bg-gold-50" : "text-gray-300 hover:bg-gray-100 hover:text-gold-500"}`}>
                    {item.penting ? <Pin size={14} /> : <PinOff size={14} />}
                  </button>
                  <button title="Edit" onClick={() => openEdit(item)}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition-colors">
                    <Pencil size={14} />
                  </button>
                  <button title="Hapus" onClick={() => handleDelete(item.id)}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
                <button onClick={() => togglePublish(item.id)}
                  className={`rounded-md px-2.5 py-1 text-[10px] font-semibold transition-colors ${item.status_publish ? "bg-primary-600 text-white hover:bg-primary-700" : "border border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
                  {item.status_publish ? "Unpublish" : "Publish"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-400">Menampilkan {filtered.length} dari {data.length} pengumuman</p>
    </div>
  );
}
