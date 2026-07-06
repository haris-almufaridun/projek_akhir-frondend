import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatCard from "../../components/StatCard";
import Button from "../../components/Button";
import logo from "../../assets/logo-unuha.png";

// TODO langkah 5: ganti dengan getStatistikBeranda() dari api/statistik.js
const dummyStats = {
  total_alumni: 1248,
  mahasiswa_aktif: 532,
  partner_perusahaan: 47,
};

export default function Beranda() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setStats(dummyStats);
      setLoading(false);
    }, 300);
  }, []);

  return (
    <div>
      <section className="hero-gradient relative isolate overflow-hidden pb-16 pt-20 text-white">
        <div className="hero-stars absolute inset-0 opacity-40" />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 text-center">
          <img
            src={logo}
            alt="Universitas Nurul Huda"
            className="h-20 w-20 rounded-full ring-4 ring-gold-500/40"
          />
          <h1 className="text-4xl font-extrabold md:text-5xl">
            Sistem Informasi Alumni & Karir
          </h1>
          <p className="max-w-2xl text-primary-50/90">
            Universitas Nurul Huda — menghubungkan alumni, mahasiswa, dan dunia kerja melalui
            data tracer study dan informasi lowongan karir terpercaya.
          </p>
          <Link to="/lowongan">
            <Button variant="gold">Lihat Lowongan Karir</Button>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        {loading ? (
          <p className="text-center text-gray-400">Memuat statistik...</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <StatCard label="Total Alumni" value={stats.total_alumni.toLocaleString("id-ID")} />
            <StatCard
              label="Mahasiswa Aktif"
              value={stats.mahasiswa_aktif.toLocaleString("id-ID")}
            />
            <StatCard
              label="Partner Perusahaan"
              value={stats.partner_perusahaan.toLocaleString("id-ID")}
              accent
            />
          </div>
        )}
      </section>
    </div>
  );
}
