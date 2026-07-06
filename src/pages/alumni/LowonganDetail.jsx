import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getLowonganById } from "../../api/lowongan";
import Card from "../../components/Card";
import Button from "../../components/Button";
import { MapPin, Clock, ChevronLeft, Building2, Send, ExternalLink } from "lucide-react";

function daysLeft(batasLamar) {
  if (!batasLamar) return null;
  const diff = Math.ceil((new Date(batasLamar) - new Date()) / (1000 * 60 * 60 * 24));
  if (diff < 0)  return { label: "Ditutup", color: "text-red-500" };
  if (diff === 0) return { label: "Hari ini", color: "text-gold-600" };
  return { label: `${diff} hari lagi`, color: "text-primary-600" };
}

export default function LowonganDetail() {
  const { id }      = useParams();
  const navigate    = useNavigate();
  const [item, setItem]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    getLowonganById(id)
      .then((res) => setItem(res.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center py-24 text-sm text-gray-400">Memuat lowongan...</div>
  );

  if (notFound || !item) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <p className="text-5xl">🔍</p>
        <p className="text-lg font-semibold text-gray-600">Lowongan tidak ditemukan.</p>
        <Button variant="secondary" onClick={() => navigate("/alumni/lowongan")}>
          <ChevronLeft size={15} /> Kembali ke Daftar Lowongan
        </Button>
      </div>
    );
  }

  const sisa = daysLeft(item.batas_lamar);

  const handleLamar = () => {
    if (item.link_lamaran) {
      window.open(item.link_lamaran, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Tombol kembali */}
      <button
        onClick={() => navigate("/alumni/lowongan")}
        className="flex w-fit items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-primary-600 hover:bg-primary-50 transition-colors"
      >
        <ChevronLeft size={16} /> Kembali ke Daftar Lowongan
      </button>

      {/* Header lowongan */}
      <Card className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-primary-700">{item.judul}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-base font-medium text-gray-600">
              <Building2 size={15} className="text-gray-400" /> {item.perusahaan}
            </p>
            {item.lokasi && (
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                  <MapPin size={11} /> {item.lokasi}
                </span>
              </div>
            )}
          </div>

          {/* Tombol Lamar */}
          {item.link_lamaran ? (
            <Button variant="primary" className="shrink-0" onClick={handleLamar}>
              <Send size={14} /> Lamar Sekarang
            </Button>
          ) : (
            <span className="shrink-0 rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-400">
              Link lamaran belum tersedia
            </span>
          )}
        </div>

        <hr className="border-gray-100" />

        {/* Info ringkas */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {item.batas_lamar && (
            <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-3">
              <Clock size={18} className="mt-0.5 shrink-0 text-primary-400" />
              <div>
                <p className="text-xs text-gray-400">Batas Pendaftaran</p>
                <p className="text-sm font-semibold text-primary-700">
                  {new Date(item.batas_lamar).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                </p>
                {sisa && <p className={`text-xs font-medium ${sisa.color}`}>{sisa.label}</p>}
              </div>
            </div>
          )}
          {item.lokasi && (
            <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-primary-400" />
              <div>
                <p className="text-xs text-gray-400">Lokasi Kerja</p>
                <p className="text-sm font-semibold text-primary-700">{item.lokasi}</p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Deskripsi */}
      {item.deskripsi && (
        <Card className="flex flex-col gap-3">
          <h2 className="font-semibold text-gray-700">Deskripsi Pekerjaan</h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{item.deskripsi}</p>
        </Card>
      )}

      {/* CTA bawah */}
      <Card className="flex items-center justify-between gap-4 flex-wrap bg-primary-50 border-primary-100">
        <div>
          <p className="font-semibold text-primary-700">Tertarik dengan lowongan ini?</p>
          <p className="text-sm text-gray-500">Segera lamar sebelum batas pendaftaran berakhir.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => navigate("/alumni/lowongan")}>
            Lihat Lowongan Lain
          </Button>
          {item.link_lamaran && (
            <Button variant="primary" onClick={handleLamar}>
              <Send size={14} /> Lamar Sekarang
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
