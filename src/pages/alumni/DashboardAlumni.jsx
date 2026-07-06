import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getMyAlumniData } from "../../api/alumni";
import { getLowonganPublic } from "../../api/lowongan";
import { getPengumumanPublik } from "../../api/pengumuman";
import {
  ClipboardList,
  Briefcase,
  FolderOpen,
  Search,
  Bell,
  Megaphone,
  GraduationCap,
  AlertTriangle,
  ArrowRight,
  MapPin,
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  Timer,
  UserCircle,
} from "lucide-react";


function daysLeft(deadline) {
  const diff = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return { label: "Ditutup", color: "text-red-500" };
  if (diff === 0) return { label: "Hari ini", color: "text-gold-600" };
  return { label: `${diff} hari lagi`, color: "text-gray-500" };
}

function StatusIcon({ status }) {
  if (status === "Terverifikasi" || status === "Sudah Bekerja")
    return <CheckCircle2 size={16} className="text-green-500 shrink-0" />;
  if (status === "Ditolak")
    return <XCircle size={16} className="text-red-500 shrink-0" />;
  return <Timer size={16} className="text-gold-500 shrink-0" />;
}

function hitungKelengkapan(d) {
  if (!d) return 0;
  const fields = [d.nim, d.prodi, d.angkatan, d.tahun_lulus, d.status_pekerjaan, d.kota_kerja];
  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * 100);
}

export default function DashboardAlumni() {
  const { user } = useAuth();
  const [data, setData]           = useState(null);
  const [lowongan, setLowongan]   = useState([]);
  const [pengumuman, setPengumuman] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    Promise.all([
      getMyAlumniData().catch(() => null),
      getLowonganPublic().catch(() => ({ data: [] })),
      getPengumumanPublik().catch(() => ({ data: [] })),
    ]).then(([alumniRes, lowRes, pengRes]) => {
      // alumni
      const raw = alumniRes?.data ?? null;
      if (raw) {
        setData({
          ...raw,
          perusahaan:               raw.nama_perusahaan    ?? raw.perusahaan ?? "",
          status_verifikasi_ijazah: raw.status_verifikasi  ?? "Menunggu",
          terakhir_update:          raw.updated_at         ?? new Date().toISOString(),
          kelengkapan_profil:       hitungKelengkapan(raw),
          total_riwayat_kerja:      0,
          total_dokumen:            0,
        });
      }
      setLowongan((lowRes.data ?? []).slice(0, 3));
      setPengumuman((pengRes.data ?? []).slice(0, 3));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-gray-400 text-sm">
        Memuat data...
      </div>
    );
  }

  const profilKurang = !data || (data.kelengkapan_profil ?? 0) < 100;

  return (
    <div className="flex flex-col gap-6">

      {/* ── Banner peringatan kelengkapan profil ── */}
      {profilKurang && (
        <div className="flex items-start justify-between gap-4 rounded-xl border border-gold-300 bg-gold-50 px-5 py-4 flex-wrap">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-gold-500" />
            <div>
              <p className="text-sm font-semibold text-gold-700">
                Profil Anda belum lengkap — {data?.kelengkapan_profil ?? 0}% terisi
              </p>
              <p className="mt-0.5 text-xs text-gray-600">
                Lengkapi data tracer study agar profil Anda terdaftar secara resmi.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-2 w-32 overflow-hidden rounded-full bg-gold-100">
              <div className="h-full rounded-full bg-gold-500" style={{ width: `${data?.kelengkapan_profil ?? 0}%` }} />
            </div>
            <Link
              to="/alumni/form"
              className="shrink-0 rounded-lg bg-gold-500 px-4 py-1.5 text-xs font-semibold text-primary-800 hover:bg-gold-300 transition-colors"
            >
              Lengkapi Sekarang
            </Link>
          </div>
        </div>
      )}

      {/* ── Identitas Alumni (tabel gaya PDDikti) ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            {/* Header tabel */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-3">
              <div className="flex items-center gap-2">
                <UserCircle size={16} className="text-primary-600" />
                <span className="text-sm font-semibold text-gray-700">Identitas Mahasiswa/Alumni</span>
              </div>
              <Link to="/alumni/profil" className="text-xs font-medium text-primary-600 hover:underline">
                Edit Profil
              </Link>
            </div>
            {/* Baris data */}
            <table className="w-full text-sm">
              <tbody>
                {[
                  ["Nama Lengkap", user?.name],
                  ["NIM", data?.nim],
                  ["Program Studi", data?.prodi],
                  ["Angkatan", data?.angkatan],
                  ["Tahun Lulus", data?.tahun_lulus],
                  ["Status Pekerjaan", data?.status_pekerjaan],
                ].map(([label, value], i) => (
                  <tr key={label} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="w-44 px-5 py-2.5 text-xs font-medium text-gray-500">{label}</td>
                    <td className="px-3 py-2.5 text-xs text-gray-300">:</td>
                    <td className="px-2 py-2.5 text-xs font-semibold text-gray-800">{value || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Status verifikasi (kolom kanan) ── */}
        <div className="flex flex-col gap-4">
          {/* Status Tracer Study */}
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center gap-2 border-b border-gray-100 bg-gray-50 px-4 py-3">
              <ClipboardList size={15} className="text-primary-600" />
              <span className="text-sm font-semibold text-gray-700">Tracer Study</span>
            </div>
            <div className="flex items-center justify-between px-4 py-4">
              <div className="flex items-center gap-2">
                <StatusIcon status={data?.status_pekerjaan} />
                <span className="text-sm font-semibold text-gray-800">{data?.status_pekerjaan ?? "—"}</span>
              </div>
              <Link to="/alumni/form" className="inline-flex items-center gap-1 rounded-lg border border-primary-200 px-3 py-1.5 text-xs font-medium text-primary-600 hover:bg-primary-50 transition-colors">
                Perbarui <ArrowRight size={11} />
              </Link>
            </div>
          </div>

          {/* Status Verifikasi Ijazah */}
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center gap-2 border-b border-gray-100 bg-gray-50 px-4 py-3">
              <FolderOpen size={15} className="text-primary-600" />
              <span className="text-sm font-semibold text-gray-700">Verifikasi Ijazah</span>
            </div>
            <div className="flex items-center justify-between px-4 py-4">
              <div className="flex items-center gap-2">
                <StatusIcon status={data?.status_verifikasi_ijazah} />
                <span className="text-sm font-semibold text-gray-800">{data?.status_verifikasi_ijazah ?? "Menunggu"}</span>
              </div>
              <Link to="/alumni/dokumen" className="inline-flex items-center gap-1 rounded-lg border border-primary-200 px-3 py-1.5 text-xs font-medium text-primary-600 hover:bg-primary-50 transition-colors">
                Dokumen <ArrowRight size={11} />
              </Link>
            </div>
            {data?.terakhir_update && (
              <p className="border-t border-gray-50 px-4 py-2 text-xs text-gray-400">
                Diperbarui {new Date(data.terakhir_update).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            )}
          </div>

          {/* Statistik ringkas */}
          <div className="grid grid-cols-2 gap-3">
            <Link to="/alumni/riwayat-kerja" className="flex flex-col items-center justify-center gap-1 rounded-xl border border-gray-200 bg-white py-4 text-center shadow-sm hover:border-primary-200 hover:bg-primary-50 transition-colors">
              <Briefcase size={20} className="text-primary-500" />
              <p className="text-2xl font-bold text-primary-700">{data?.total_riwayat_kerja ?? 0}</p>
              <p className="text-[10px] text-gray-400">Riwayat Karir</p>
            </Link>
            <Link to="/alumni/dokumen" className="flex flex-col items-center justify-center gap-1 rounded-xl border border-gray-200 bg-white py-4 text-center shadow-sm hover:border-primary-200 hover:bg-primary-50 transition-colors">
              <FolderOpen size={20} className="text-primary-500" />
              <p className="text-2xl font-bold text-primary-700">{data?.total_dokumen ?? 0}</p>
              <p className="text-[10px] text-gray-400">Dokumen</p>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Aksi Cepat ── */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-gray-100 bg-gray-50 px-5 py-3">
          <span className="text-sm font-semibold text-gray-700">Aksi Cepat</span>
        </div>
        <div className="grid grid-cols-2 divide-x divide-y divide-gray-100 sm:grid-cols-4">
          {[
            { to: "/alumni/form", Icon: ClipboardList, label: "Isi Tracer Study", desc: "Perbarui data karir" },
            { to: "/alumni/riwayat-kerja", Icon: Briefcase, label: "Riwayat Karir", desc: "Tambah pengalaman" },
            { to: "/alumni/dokumen", Icon: FolderOpen, label: "Upload Dokumen", desc: "Ijazah & transkrip" },
            { to: "/alumni/lowongan", Icon: Search, label: "Cari Lowongan", desc: "Temukan peluang karir" },
          ].map(({ to, Icon, label, desc }) => (
            <Link
              key={to}
              to={to}
              className="group flex items-center gap-3 px-5 py-4 hover:bg-primary-50 transition-colors"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 group-hover:bg-primary-100 transition-colors">
                <Icon size={18} className="text-primary-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-700 group-hover:text-primary-700">{label}</p>
                <p className="text-xs text-gray-400">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Lowongan Terbaru + Pengumuman ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        {/* Lowongan Terbaru */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-3">
            <div className="flex items-center gap-2">
              <Search size={15} className="text-primary-600" />
              <span className="text-sm font-semibold text-gray-700">Lowongan Terbaru</span>
            </div>
            <Link to="/alumni/lowongan" className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:underline">
              Lihat Semua <ArrowRight size={11} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {lowongan.map((item) => {
              const sisa = daysLeft(item.batas_lamar);
              return (
                <div key={item.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50">
                    <Briefcase size={16} className="text-primary-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-800">{item.judul}</p>
                    <p className="flex items-center gap-1 text-xs text-gray-400">
                      <Building2 size={10} /> {item.perusahaan}
                      <span className="mx-1">·</span>
                      <MapPin size={10} /> {item.lokasi}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <Link
                      to={`/alumni/lowongan/${item.id}`}
                      className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary-600 hover:underline"
                    >
                      Detail <ArrowRight size={10} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pengumuman */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-gray-100 bg-gray-50 px-5 py-3">
            <Bell size={15} className="text-primary-600" />
            <span className="text-sm font-semibold text-gray-700">Pengumuman</span>
          </div>
          <div className="divide-y divide-gray-50">
            {pengumuman.map((item) => (
              <div key={item.id} className="flex items-start gap-3 px-5 py-3.5">
                <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${item.penting ? "bg-gold-100" : "bg-gray-100"}`}>
                  {item.penting
                    ? <Bell size={13} className="text-gold-600" />
                    : <Megaphone size={13} className="text-gray-500" />
                  }
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-800 leading-snug">{item.judul}</p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {new Date(item.created_at ?? item.tanggal_mulai).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                  </p>
                  {item.penting && (
                    <Link
                      to="/alumni/form"
                      className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-primary-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-primary-700 transition-colors"
                    >
                      Isi Sekarang <ArrowRight size={10} />
                    </Link>
                  )}
                </div>
                {item.penting && (
                  <span className="shrink-0 rounded-full bg-gold-500 px-2 py-0.5 text-[10px] font-bold text-primary-800">
                    Penting
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Banner Tracer Study ── */}
      <div className="flex items-center justify-between gap-5 rounded-xl border border-primary-700 bg-primary-800 px-6 py-5 flex-wrap">
        <div className="flex items-start gap-4">
          <GraduationCap size={32} className="shrink-0 text-gold-400 mt-0.5" />
          <div>
            <p className="font-bold text-white">Apa itu Tracer Study?</p>
            <p className="mt-1 text-sm text-primary-200 leading-relaxed max-w-lg">
              Tracer Study adalah survei resmi universitas untuk memantau perjalanan karir alumni.
              Data digunakan untuk akreditasi dan peningkatan mutu pendidikan.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/alumni/form" className="inline-flex items-center gap-1.5 rounded-lg bg-gold-500 px-4 py-2 text-sm font-semibold text-primary-800 hover:bg-gold-300 transition-colors">
            <ClipboardList size={14} /> Isi Tracer Study
          </Link>
          <Link to="/alumni/riwayat-kerja" className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition-colors">
            <Briefcase size={14} /> Riwayat Karir
          </Link>
          <Link to="/alumni/dokumen" className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition-colors">
            <FolderOpen size={14} /> Upload Dokumen
          </Link>
        </div>
      </div>

    </div>
  );
}
