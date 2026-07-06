import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { getLowonganPublic } from "../../api/lowongan";
import Card from "../../components/Card";
import Button from "../../components/Button";
import { MapPin, ArrowRight, Building2, Clock, ExternalLink } from "lucide-react";

function daysLeft(batasLamar) {
  if (!batasLamar) return { label: "—", color: "text-gray-400" };
  const diff = Math.ceil((new Date(batasLamar) - new Date()) / (1000 * 60 * 60 * 24));
  if (diff < 0)  return { label: "Ditutup", color: "text-red-400" };
  if (diff === 0) return { label: "Hari ini", color: "text-gold-600" };
  return { label: `${diff} hari lagi`, color: "text-gray-400" };
}

export default function LowonganAlumni() {
  const [lowongan, setLowongan] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [search, setSearch]     = useState("");

  const fetchData = useCallback(async () => {
    try {
      const res = await getLowonganPublic();
      setLowongan(res.data ?? []);
    } catch {
      setError("Gagal memuat lowongan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = lowongan.filter((item) => {
    const q = search.toLowerCase();
    return !q ||
      item.judul?.toLowerCase().includes(q) ||
      item.perusahaan?.toLowerCase().includes(q) ||
      item.lokasi?.toLowerCase().includes(q);
  });

  if (loading) return (
    <div className="flex items-center justify-center py-24 text-sm text-gray-400">Memuat lowongan...</div>
  );
  if (error) return (
    <div className="flex items-center justify-center py-24 text-sm text-red-500">{error}</div>
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-700">Lowongan Karir</h1>
        <p className="text-gray-500">Temukan peluang karir yang sesuai dengan latar belakangmu.</p>
      </div>

      {/* Search */}
      <Card className="flex flex-col gap-3">
        <input
          type="text"
          placeholder="Cari jabatan, perusahaan, atau lokasi..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
        />
        <p className="text-xs text-gray-400">{filtered.length} lowongan ditemukan</p>
      </Card>

      {/* Daftar Lowongan */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.length === 0 ? (
          <p className="col-span-2 py-10 text-center text-gray-400">
            {lowongan.length === 0 ? "Belum ada lowongan yang tersedia." : "Tidak ada lowongan yang sesuai pencarian."}
          </p>
        ) : filtered.map((item) => {
          const sisa = daysLeft(item.batas_lamar);
          return (
            <Card key={item.id} className="flex flex-col gap-3">
              {/* Header */}
              <div className="min-w-0">
                <p className="font-semibold text-primary-700">{item.judul}</p>
                <p className="flex items-center gap-1 text-sm text-gray-500 mt-0.5">
                  <Building2 size={12} className="shrink-0" /> {item.perusahaan}
                </p>
              </div>

              {/* Info */}
              <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                {item.lokasi && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={11} /> {item.lokasi}
                  </span>
                )}
              </div>

              {/* Deskripsi singkat */}
              {item.deskripsi && (
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{item.deskripsi}</p>
              )}

              {/* Footer */}
              <div className="flex items-center justify-between border-t border-gray-50 pt-3">
                <span className={`inline-flex items-center gap-1 text-xs font-medium ${sisa.color}`}>
                  <Clock size={11} />
                  {item.batas_lamar
                    ? `Tutup ${new Date(item.batas_lamar).toLocaleDateString("id-ID", { day: "numeric", month: "short" })} · ${sisa.label}`
                    : "Batas lamar belum ditentukan"
                  }
                </span>
                <Link to={`/alumni/lowongan/${item.id}`}>
                  <Button variant="secondary" className="px-3 py-1.5 text-xs">
                    Lihat Detail <ArrowRight size={12} />
                  </Button>
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
