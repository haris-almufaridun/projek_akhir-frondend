import { useEffect, useState } from "react";
import JobCard from "../../components/JobCard";
import PageHeader from "../../components/PageHeader";

// TODO langkah 5: ganti dengan getLowonganPublic() dari api/lowongan.js
const dummyJobs = [
  {
    id: 1,
    posisi: "Frontend Developer",
    perusahaan: "PT Teknologi Nusantara",
    deskripsi: "Mengembangkan antarmuka web menggunakan React dan Tailwind CSS bersama tim produk.",
    lokasi: "Jakarta (Hybrid)",
    tanggal_tutup: "2026-07-31",
    link_eksternal: "https://example.com/karir/frontend-developer",
  },
  {
    id: 2,
    posisi: "Staff Administrasi",
    perusahaan: "Koperasi Sejahtera Bersama",
    deskripsi: "Mengelola data administrasi keanggotaan dan laporan keuangan harian koperasi.",
    lokasi: "Yogyakarta",
    tanggal_tutup: "2026-07-15",
    link_eksternal: "https://example.com/karir/staff-admin",
  },
  {
    id: 3,
    posisi: "Guru Honorer Matematika",
    perusahaan: "Yayasan Pendidikan Nuha",
    deskripsi: "Mengajar mata pelajaran Matematika untuk jenjang SMA, fresh graduate dipersilakan.",
    lokasi: "Kendari",
    tanggal_tutup: "2026-08-10",
    link_eksternal: "https://example.com/karir/guru-matematika",
  },
];

export default function Lowongan() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      try {
        setJobs(dummyJobs);
      } catch {
        setError("Gagal memuat data lowongan.");
      } finally {
        setLoading(false);
      }
    }, 300);
  }, []);

  return (
    <div>
      <PageHeader
        title="Daftar Lowongan Karir"
        subtitle="Informasi lowongan kerja dari mitra dan partner Universitas Nurul Huda."
        compact
      />
      <div className="mx-auto max-w-6xl px-6 py-12">
        {loading && <p className="text-gray-400">Memuat lowongan...</p>}
        {error && <p className="text-red-500">{error}</p>}

        {!loading && !error && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
