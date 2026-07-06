import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { getStatistikDashboard } from "../../api/statistik";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  AreaChart, Area,
} from "recharts";
import {
  Users, Briefcase, ShieldAlert, TrendingUp,
  GraduationCap, Building2, ArrowRight,
  CheckCircle2, Timer, XCircle, FileText,
} from "lucide-react";

const PIE_COLORS = {
  "Sudah Bekerja": "#1b5e20",
  "Wirausaha":     "#d4a017",
  "Studi Lanjut":  "#4f8f56",
  "Mencari Kerja": "#c1ddc4",
};

const statusColor = {
  "Sudah Bekerja": "bg-primary-50 text-primary-700",
  "Wirausaha":     "bg-gold-100 text-gold-700",
  "Studi Lanjut":  "bg-blue-50 text-blue-700",
  "Mencari Kerja": "bg-gray-100 text-gray-600",
};

function StatCard({ label, value, sub, Icon, color = "primary", trend }) {
  const colorMap = {
    primary: { bg: "bg-primary-50", icon: "text-primary-600", val: "text-primary-700" },
    gold:    { bg: "bg-gold-100",   icon: "text-gold-600",    val: "text-gold-700"    },
    red:     { bg: "bg-red-50",     icon: "text-red-500",     val: "text-red-600"     },
    blue:    { bg: "bg-blue-50",    icon: "text-blue-500",    val: "text-blue-600"    },
  };
  const c = colorMap[color] ?? colorMap.primary;
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500">{label}</p>
          <p className={`mt-1 text-3xl font-bold ${c.val}`}>{value.toLocaleString("id-ID")}</p>
          {sub  && <p className="mt-0.5 text-xs text-gray-400">{sub}</p>}
          {trend !== undefined && (
            <p className={`mt-1 text-xs font-medium ${trend >= 0 ? "text-green-600" : "text-red-500"}`}>
              {trend >= 0 ? "▲" : "▼"} {Math.abs(trend)}% dari bulan lalu
            </p>
          )}
        </div>
        <div className={`rounded-xl p-3 ${c.bg}`}>
          <Icon size={22} className={c.icon} />
        </div>
      </div>
    </div>
  );
}

const ChartBox = ({ title, children, action }) => (
  <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
    <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-3">
      <span className="text-sm font-semibold text-gray-700">{title}</span>
      {action}
    </div>
    <div className="p-5">{children}</div>
  </div>
);

export default function DashboardAdmin() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  useEffect(() => {
    getStatistikDashboard()
      .then((res) => setStats(res.data))
      .catch(() => setError("Gagal memuat data dashboard."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-24 text-sm text-gray-400">Memuat dashboard...</div>
  );
  if (error) return (
    <div className="flex items-center justify-center py-24 text-sm text-red-500">{error}</div>
  );

  const summary           = stats.summary;
  const perProdi          = stats.per_prodi         ?? [];
  const perTahun          = stats.per_tahun         ?? [];
  const statusPekerjaan   = (stats.status_pekerjaan ?? []).map((s) => ({ ...s, color: PIE_COLORS[s.name] ?? "#999" }));
  const verifikasiPending = stats.verifikasi_pending ?? [];
  const alumniTerbaru     = stats.alumni_terbaru    ?? [];

  return (
    <div className="flex flex-col gap-6">

      {/* ── 6 Stat cards ── */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total Alumni"           value={summary.total_alumni}          Icon={GraduationCap} trend={summary.total_alumni_trend} />
        <StatCard label="Sudah Bekerja"          value={summary.sudah_bekerja}          Icon={Briefcase}     color="primary" sub={`${summary.bekerja_pct}% dari total`} />
        <StatCard label="Wirausaha"              value={summary.wirausaha}              Icon={TrendingUp}    color="gold" />
        <StatCard label="Menunggu Verifikasi"    value={summary.menunggu_verifikasi}    Icon={ShieldAlert}   color="red" sub="perlu tindakan" />
        <StatCard label="Lowongan Aktif"         value={summary.lowongan_aktif}         Icon={FileText}      color="blue" />
        <StatCard label="Partner Perusahaan"     value={summary.partner_perusahaan}     Icon={Building2}     color="primary" />
      </div>

      {/* ── 3 Charts ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Bar chart alumni per prodi */}
        <ChartBox title="Alumni per Program Studi" action={
          <Link to="/admin/laporan" className="inline-flex items-center gap-1 text-xs text-primary-600 hover:underline">
            Laporan <ArrowRight size={11} />
          </Link>
        }>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={perProdi} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="prodi" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="jumlah" fill="#1b5e20" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartBox>

        {/* Area chart tren per tahun */}
        <ChartBox title="Tren Alumni per Tahun Lulus">
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={perTahun} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#1b5e20" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#1b5e20" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <XAxis dataKey="tahun" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Area type="monotone" dataKey="alumni" stroke="#1b5e20" strokeWidth={2} fill="url(#areaGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartBox>

        {/* Pie chart status pekerjaan */}
        <ChartBox title="Distribusi Status Pekerjaan">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={statusPekerjaan} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                {statusPekerjaan.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => v.toLocaleString("id-ID")} />
              <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: "11px" }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartBox>
      </div>

      {/* ── Tabel bawah: Verifikasi Pending + Alumni Terbaru ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        {/* Verifikasi Pending */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-3">
            <div className="flex items-center gap-2">
              <ShieldAlert size={15} className="text-red-500" />
              <span className="text-sm font-semibold text-gray-700">Verifikasi Dokumen Pending</span>
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600">
                {verifikasiPending.length}
              </span>
            </div>
            <Link to="/admin/verifikasi" className="inline-flex items-center gap-1 text-xs text-primary-600 hover:underline">
              Lihat Semua <ArrowRight size={11} />
            </Link>
          </div>
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500">
              <tr>
                <th className="px-5 py-2.5 text-left">Nama / NIM</th>
                <th className="px-3 py-2.5 text-left">Jenis</th>
                <th className="px-3 py-2.5 text-left">Tanggal</th>
                <th className="px-3 py-2.5 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {verifikasiPending.map((v) => (
                <tr key={v.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <p className="text-xs font-semibold text-gray-800">{v.nama}</p>
                    <p className="text-[11px] text-gray-400">{v.nim}</p>
                  </td>
                  <td className="px-3 py-3 text-xs text-gray-600">{v.jenis}</td>
                  <td className="px-3 py-3 text-xs text-gray-400">
                    {new Date(v.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                  </td>
                  <td className="px-3 py-3">
                    <Link to="/admin/verifikasi" className="inline-flex items-center gap-1 rounded-md bg-primary-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-primary-700">
                      Proses <ArrowRight size={10} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Alumni Terbaru */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-3">
            <div className="flex items-center gap-2">
              <Users size={15} className="text-primary-600" />
              <span className="text-sm font-semibold text-gray-700">Alumni Terbaru Mendaftar</span>
            </div>
            <Link to="/admin/alumni" className="inline-flex items-center gap-1 text-xs text-primary-600 hover:underline">
              Lihat Semua <ArrowRight size={11} />
            </Link>
          </div>
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500">
              <tr>
                <th className="px-5 py-2.5 text-left">Nama</th>
                <th className="px-3 py-2.5 text-left">Prodi</th>
                <th className="px-3 py-2.5 text-left">Status</th>
                <th className="px-3 py-2.5 text-left">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {alumniTerbaru.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 text-xs font-semibold text-gray-800">{a.nama}</td>
                  <td className="px-3 py-3 text-xs text-gray-500">{a.prodi}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusColor[a.status] ?? "bg-gray-100 text-gray-600"}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-xs text-gray-400">
                    {new Date(a.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
