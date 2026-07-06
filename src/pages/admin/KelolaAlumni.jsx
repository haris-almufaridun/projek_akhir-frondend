import { useMemo, useState, useEffect, useCallback } from "react";
import { Users, Plus, Pencil, Trash2, Search, Download, X, CheckCircle2, Timer, XCircle } from "lucide-react";
import Badge from "../../components/Badge";
import { getAllAlumni, createAlumni, updateAlumni, deleteAlumni } from "../../api/alumni";

const prodiList = [
  "Semua",
  // Fakultas Agama Islam
  "Pendidikan Agama Islam", "Pendidikan Guru Madrasah Ibtidaiyah",
  // Fakultas Ilmu Pendidikan
  "Pendidikan Fisika", "Pendidikan Ekonomi", "Pendidikan Bahasa Inggris",
  "Pendidikan Bahasa dan Sastra Indonesia", "Pendidikan Teknologi Informasi",
  // Fakultas Sains dan Teknologi
  "Informatika", "Matematika", "Sains Pertanian",
];
const statusPekList   = ["Semua", "Sudah Bekerja", "Wirausaha", "Mencari Kerja", "Studi Lanjut"];
const statusVerList   = ["Semua", "Terverifikasi", "Menunggu", "Ditolak"];
const statusTracerList = ["Semua", "Sudah Mengisi", "Belum Mengisi"];

const emptyForm = {
  nim:"", nama:"", email:"", no_hp:"", prodi:"Pendidikan Agama Islam",
  angkatan:"", tahun_lulus:"", status_pekerjaan:"Sudah Bekerja",
  perusahaan:"", posisi:"", kota_kerja:"",
  status_tracer:"Belum Mengisi", status_verifikasi:"Menunggu",
};

const verifikasiIcon = {
  "Terverifikasi": <CheckCircle2 size={13} className="text-green-500" />,
  "Menunggu":      <Timer size={13} className="text-gold-500" />,
  "Ditolak":       <XCircle size={13} className="text-red-500" />,
};

export default function KelolaAlumni() {
  const [alumni, setAlumni]             = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [search, setSearch]             = useState("");
  const [filterProdi, setFilterProdi]   = useState("Semua");
  const [filterPek, setFilterPek]       = useState("Semua");
  const [filterVer, setFilterVer]       = useState("Semua");
  const [filterTracer, setFilterTracer] = useState("Semua");
  const [showForm, setShowForm]         = useState(false);
  const [form, setForm]                 = useState(emptyForm);
  const [editingId, setEditingId]       = useState(null);
  const [saving, setSaving]             = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    getAllAlumni()
      .then((res) => setAlumni(res.data ?? []))
      .catch(() => setError("Gagal memuat data alumni."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = useMemo(() => alumni.filter((a) => {
    const q = search.toLowerCase();
    const matchSearch = !q || a.nama.toLowerCase().includes(q) || a.nim.includes(q) || a.email.toLowerCase().includes(q);
    return matchSearch
      && (filterProdi === "Semua"  || a.prodi === filterProdi)
      && (filterPek   === "Semua"  || a.status_pekerjaan === filterPek)
      && (filterVer   === "Semua"  || a.status_verifikasi === filterVer)
      && (filterTracer=== "Semua"  || a.status_tracer === filterTracer);
  }), [alumni, search, filterProdi, filterPek, filterVer, filterTracer]);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit   = (row) => { setForm({ ...row }); setEditingId(row.id); setShowForm(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateAlumni(editingId, form);
      } else {
        await createAlumni(form);
      }
      setShowForm(false);
      fetchData();
    } catch (err) {
      alert(err?.response?.data?.message ?? "Gagal menyimpan data alumni.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus data alumni ini?")) return;
    try {
      await deleteAlumni(id);
      setAlumni((p) => p.filter((a) => a.id !== id));
    } catch {
      alert("Gagal menghapus data alumni.");
    }
  };

  const Select = ({ name, value, onChange, options, className = "" }) => (
    <select name={name} value={value} onChange={onChange}
      className={`rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 ${className}`}>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-sm text-gray-400">
      Memuat data alumni...
    </div>
  );
  if (error) return (
    <div className="flex items-center justify-center py-20 text-sm text-red-500">{error}</div>
  );

  return (
    <div className="flex flex-col gap-5">

      {/* ── Toolbar ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, NIM, email..."
            className="w-72 rounded-lg border border-gray-200 py-2 pl-9 pr-4 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">
            <Download size={15} /> Export Excel
          </button>
          <button onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors">
            <Plus size={15} /> Tambah Alumni
          </button>
        </div>
      </div>

      {/* ── Filter bar ── */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Filter:</span>
        <Select name="prodi"  value={filterProdi}  onChange={(e) => setFilterProdi(e.target.value)}  options={prodiList}       />
        <Select name="pek"    value={filterPek}    onChange={(e) => setFilterPek(e.target.value)}    options={statusPekList}   />
        <Select name="ver"    value={filterVer}    onChange={(e) => setFilterVer(e.target.value)}    options={statusVerList}   />
        <Select name="tracer" value={filterTracer} onChange={(e) => setFilterTracer(e.target.value)} options={statusTracerList}/>
        <span className="ml-auto text-xs text-gray-400">{filtered.length} data ditemukan</span>
      </div>

      {/* ── Modal form ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="font-bold text-gray-800">{editingId ? "Edit Data Alumni" : "Tambah Alumni Baru"}</h2>
              <button onClick={() => setShowForm(false)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-6 py-5">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { id:"nim",    label:"NIM",           type:"text"   },
                  { id:"nama",   label:"Nama Lengkap",  type:"text"   },
                  { id:"email",  label:"Email",         type:"email"  },
                  { id:"no_hp",  label:"No. HP",        type:"text"   },
                  { id:"angkatan",   label:"Angkatan",      type:"number" },
                  { id:"tahun_lulus",label:"Tahun Lulus",   type:"number" },
                  { id:"perusahaan", label:"Perusahaan",    type:"text"   },
                  { id:"posisi",     label:"Posisi/Jabatan",type:"text"   },
                  { id:"kota_kerja", label:"Kota Kerja",    type:"text"   },
                ].map(({ id, label, type }) => (
                  <div key={id} className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-gray-600">{label}</label>
                    <input id={id} name={id} type={type} value={form[id]} onChange={handleChange}
                      className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
                  </div>
                ))}

                {[
                  { id:"prodi", label:"Program Studi", opts:[
                      "Pendidikan Agama Islam","Pendidikan Guru Madrasah Ibtidaiyah",
                      "Pendidikan Fisika","Pendidikan Ekonomi","Pendidikan Bahasa Inggris",
                      "Pendidikan Bahasa dan Sastra Indonesia","Pendidikan Teknologi Informasi",
                      "Informatika","Matematika","Sains Pertanian",
                    ] },
                  { id:"status_pekerjaan",  label:"Status Pekerjaan",    opts:["Sudah Bekerja","Wirausaha","Mencari Kerja","Studi Lanjut"] },
                  { id:"status_tracer",     label:"Status Tracer Study", opts:["Sudah Mengisi","Belum Mengisi"] },
                  { id:"status_verifikasi", label:"Status Verifikasi",   opts:["Menunggu","Terverifikasi","Ditolak"] },
                ].map(({ id, label, opts }) => (
                  <div key={id} className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-gray-600">{label}</label>
                    <select name={id} value={form[id]} onChange={handleChange}
                      className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500">
                      {opts.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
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

      {/* ── Tabel data ── */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              <tr>
                <th className="px-5 py-3 text-left">NIM</th>
                <th className="px-4 py-3 text-left">Nama / Kontak</th>
                <th className="px-4 py-3 text-left">Prodi / Angkatan</th>
                <th className="px-4 py-3 text-left">Status Pekerjaan</th>
                <th className="px-4 py-3 text-left">Perusahaan</th>
                <th className="px-4 py-3 text-left">Tracer</th>
                <th className="px-4 py-3 text-left">Verifikasi</th>
                <th className="px-4 py-3 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="py-10 text-center text-gray-400">Tidak ada data alumni.</td></tr>
              ) : filtered.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-gray-500">{a.nim}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-gray-800">{a.nama}</p>
                    <p className="text-xs text-gray-400">{a.email}</p>
                    <p className="text-xs text-gray-400">{a.no_hp}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs font-medium text-gray-700">{a.prodi}</p>
                    <p className="text-xs text-gray-400">Angk. {a.angkatan} · Lulus {a.tahun_lulus}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      a.status_pekerjaan === "Sudah Bekerja" ? "bg-primary-50 text-primary-700" :
                      a.status_pekerjaan === "Wirausaha"     ? "bg-gold-100 text-gold-700" :
                      a.status_pekerjaan === "Studi Lanjut"  ? "bg-blue-50 text-blue-700" :
                                                                "bg-gray-100 text-gray-600"
                    }`}>{a.status_pekerjaan}</span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs font-medium text-gray-700">{a.perusahaan || "—"}</p>
                    <p className="text-xs text-gray-400">{a.posisi || ""}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      a.status_tracer === "Sudah Mengisi" ? "bg-primary-50 text-primary-700" : "bg-gray-100 text-gray-500"
                    }`}>{a.status_tracer}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-700">
                      {verifikasiIcon[a.status_verifikasi]} {a.status_verifikasi}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(a)}
                        className="rounded-lg p-1.5 text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => handleDelete(a.id)}
                        className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-gray-100 bg-gray-50 px-5 py-2.5">
          <p className="text-xs text-gray-400">Menampilkan {filtered.length} dari {alumni.length} data alumni</p>
        </div>
      </div>
    </div>
  );
}
