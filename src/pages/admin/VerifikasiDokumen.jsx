import { useState, useEffect, useCallback, useMemo } from "react";
import { Search, CheckCircle, XCircle, Eye, RefreshCw } from "lucide-react";
import { getAllAlumni, verifikasiDokumen } from "../../api/alumni";

const statusStyle = {
  "Menunggu":      "bg-gold-100 text-gold-700",
  "Terverifikasi": "bg-primary-50 text-primary-700",
  "Ditolak":       "bg-red-50 text-red-600",
};

export default function VerifikasiDokumen() {
  const [alumni, setAlumni]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [search, setSearch]       = useState("");
  const [filterStatus, setStatus] = useState("Semua");
  const [modalItem, setModalItem] = useState(null);
  const [catatan, setCatatan]     = useState("");
  const [processing, setProcessing] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAllAlumni();
      setAlumni(res.data ?? []);
    } catch {
      setError("Gagal memuat data. Coba refresh.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = useMemo(() => alumni.filter((a) => {
    const q  = search.toLowerCase();
    const ms = !q || a.nama?.toLowerCase().includes(q) || a.nim?.includes(q);
    return ms && (filterStatus === "Semua" || (a.status_verifikasi ?? "Menunggu") === filterStatus);
  }), [alumni, search, filterStatus]);

  const counts = useMemo(() => ({
    menunggu:      alumni.filter((a) => (a.status_verifikasi ?? "Menunggu") === "Menunggu").length,
    terverifikasi: alumni.filter((a) => a.status_verifikasi === "Terverifikasi").length,
    ditolak:       alumni.filter((a) => a.status_verifikasi === "Ditolak").length,
  }), [alumni]);

  const handleVerifikasi = async (status) => {
    if (!modalItem) return;
    setProcessing(true);
    try {
      await verifikasiDokumen(modalItem.id, status, catatan);
      setAlumni((prev) =>
        prev.map((a) => a.id === modalItem.id
          ? { ...a, status_verifikasi: status, catatan_verifikasi: catatan }
          : a
        )
      );
      setModalItem(null);
      setCatatan("");
    } catch {
      alert("Gagal memperbarui status. Coba lagi.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">

      {/* Stat ringkas */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Menunggu Verifikasi", value: counts.menunggu,      color: "bg-gold-50 border-gold-200 text-gold-700",       onClick: () => setStatus("Menunggu")      },
          { label: "Terverifikasi",       value: counts.terverifikasi, color: "bg-primary-50 border-primary-200 text-primary-700", onClick: () => setStatus("Terverifikasi") },
          { label: "Ditolak",             value: counts.ditolak,       color: "bg-red-50 border-red-200 text-red-600",           onClick: () => setStatus("Ditolak")       },
        ].map(({ label, value, color, onClick }) => (
          <button key={label} onClick={onClick}
            className={`rounded-xl border p-4 text-left hover:shadow-md transition-shadow cursor-pointer ${color}`}>
            <p className="text-xs font-medium opacity-70">{label}</p>
            <p className="mt-1 text-3xl font-bold">{value}</p>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama atau NIM..."
            className="w-64 rounded-lg border border-gray-200 py-2 pl-9 pr-4 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
        </div>
        <select value={filterStatus} onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500">
          {["Semua", "Menunggu", "Terverifikasi", "Ditolak"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <button onClick={fetchData}
          className="ml-auto flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
          <RefreshCw size={14} /> Refresh
        </button>
        <span className="text-xs text-gray-400">{filtered.length} alumni</span>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">{error}</div>
      )}

      {/* Modal detail & verifikasi */}
      {modalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="border-b border-gray-100 px-6 py-4">
              <h2 className="font-bold text-gray-800">Verifikasi Alumni</h2>
            </div>
            <div className="flex flex-col gap-3 px-6 py-5">
              <table className="w-full text-sm">
                <tbody>
                  {[
                    ["Nama",              modalItem.nama],
                    ["NIM",               modalItem.nim],
                    ["Program Studi",     modalItem.prodi],
                    ["Angkatan",          modalItem.angkatan],
                    ["Status Pekerjaan",  modalItem.status_pekerjaan || "—"],
                    ["Status Verifikasi", modalItem.status_verifikasi ?? "Menunggu"],
                  ].map(([k, v], i) => (
                    <tr key={k} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="py-1.5 pr-3 text-xs font-medium text-gray-500 w-36">{k}</td>
                      <td className="py-1.5 text-xs text-gray-300 w-4">:</td>
                      <td className="py-1.5 text-xs font-semibold text-gray-800">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {(modalItem.status_verifikasi ?? "Menunggu") === "Menunggu" && (
                <div className="flex flex-col gap-2 border-t border-gray-100 pt-3">
                  <label className="text-xs font-medium text-gray-600">Catatan (jika ditolak)</label>
                  <textarea value={catatan} onChange={(e) => setCatatan(e.target.value)} rows={2}
                    placeholder="Opsional: alasan penolakan..."
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500 resize-none" />
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => handleVerifikasi("Terverifikasi")}
                      disabled={processing}
                      className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-primary-600 py-2 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50">
                      <CheckCircle size={15} /> Setujui
                    </button>
                    <button
                      onClick={() => handleVerifikasi("Ditolak")}
                      disabled={processing}
                      className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-red-500 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-50">
                      <XCircle size={15} /> Tolak
                    </button>
                  </div>
                </div>
              )}

              {(modalItem.status_verifikasi ?? "Menunggu") !== "Menunggu" && (
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs text-gray-500">
                    Status sudah <strong>{modalItem.status_verifikasi}</strong>.
                    {modalItem.catatan_verifikasi && (
                      <span> Catatan: {modalItem.catatan_verifikasi}</span>
                    )}
                  </p>
                  <button
                    onClick={() => handleVerifikasi("Menunggu")}
                    disabled={processing}
                    className="mt-2 rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-50">
                    Reset ke Menunggu
                  </button>
                </div>
              )}
            </div>
            <div className="border-t border-gray-100 px-6 py-3">
              <button onClick={() => { setModalItem(null); setCatatan(""); }}
                className="text-sm text-gray-500 hover:text-gray-700">Tutup</button>
            </div>
          </div>
        </div>
      )}

      {/* Tabel */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="py-16 text-center text-sm text-gray-400">Memuat data...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3 text-left">Alumni</th>
                  <th className="px-4 py-3 text-left">Program Studi</th>
                  <th className="px-4 py-3 text-left">Angkatan</th>
                  <th className="px-4 py-3 text-left">Status Tracer</th>
                  <th className="px-4 py-3 text-left">Status Verifikasi</th>
                  <th className="px-4 py-3 text-left">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="py-10 text-center text-gray-400">Tidak ada data alumni.</td></tr>
                ) : filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-gray-800">{a.nama}</p>
                      <p className="text-xs text-gray-400">{a.nim}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">{a.prodi || "—"}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{a.angkatan || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        a.status_tracer === "Sudah Mengisi"
                          ? "bg-primary-50 text-primary-700"
                          : "bg-gray-100 text-gray-500"
                      }`}>
                        {a.status_tracer ?? "Belum Mengisi"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle[a.status_verifikasi ?? "Menunggu"]}`}>
                        {a.status_verifikasi ?? "Menunggu"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => { setModalItem(a); setCatatan(a.catatan_verifikasi ?? ""); }}
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 transition-colors">
                        <Eye size={13} />
                        {(a.status_verifikasi ?? "Menunggu") === "Menunggu" ? "Proses" : "Detail"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="border-t border-gray-100 bg-gray-50 px-5 py-2.5">
          <p className="text-xs text-gray-400">Menampilkan {filtered.length} dari {alumni.length} alumni</p>
        </div>
      </div>
    </div>
  );
}
