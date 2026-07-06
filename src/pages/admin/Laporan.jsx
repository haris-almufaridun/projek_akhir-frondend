import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Download, FileText } from "lucide-react";
import { exportLaporan } from "../../api/laporan";

const prodiList = [
  "Semua",
  "Pendidikan Agama Islam", "Pendidikan Guru Madrasah Ibtidaiyah",
  "Pendidikan Fisika", "Pendidikan Ekonomi", "Pendidikan Bahasa Inggris",
  "Pendidikan Bahasa dan Sastra Indonesia", "Pendidikan Teknologi Informasi",
  "Informatika", "Matematika", "Sains Pertanian",
];

const dataProdi = {
  "Semua": [
    { prodi: "Pend. Agama Islam",     total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 },
    { prodi: "PGMI",                  total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 },
    { prodi: "Pend. Fisika",          total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 },
    { prodi: "Pend. Ekonomi",         total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 },
    { prodi: "Pend. B. Inggris",      total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 },
    { prodi: "Pend. B. Indonesia",    total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 },
    { prodi: "Pend. TI",              total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 },
    { prodi: "Informatika",           total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 },
    { prodi: "Matematika",            total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 },
    { prodi: "Sains Pertanian",       total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 },
  ],
  "Pendidikan Agama Islam":              [{ prodi: "Pend. Agama Islam",  total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 }],
  "Pendidikan Guru Madrasah Ibtidaiyah": [{ prodi: "PGMI",               total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 }],
  "Pendidikan Fisika":                   [{ prodi: "Pend. Fisika",        total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 }],
  "Pendidikan Ekonomi":                  [{ prodi: "Pend. Ekonomi",       total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 }],
  "Pendidikan Bahasa Inggris":           [{ prodi: "Pend. B. Inggris",    total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 }],
  "Pendidikan Bahasa dan Sastra Indonesia": [{ prodi: "Pend. B. Indonesia", total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 }],
  "Pendidikan Teknologi Informasi":      [{ prodi: "Pend. TI",            total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 }],
  "Informatika":                         [{ prodi: "Informatika",          total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 }],
  "Matematika":                          [{ prodi: "Matematika",           total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 }],
  "Sains Pertanian":                     [{ prodi: "Sains Pertanian",      total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 }],
};

const pieColors = ["#1b5e20", "#d4a017", "#4f8f56", "#c1ddc4"];

export default function Laporan() {
  const [prodi,     setProdi]     = useState("Semua");
  const [exporting, setExporting] = useState(null); // "pdf" | "excel" | null

  const rows  = dataProdi[prodi] ?? dataProdi["Semua"];
  const total = rows.reduce(
    (s, r) => ({ total: s.total + r.total, bekerja: s.bekerja + r.bekerja, wirausaha: s.wirausaha + r.wirausaha, studi: s.studi + r.studi, cari_kerja: s.cari_kerja + r.cari_kerja }),
    { total: 0, bekerja: 0, wirausaha: 0, studi: 0, cari_kerja: 0 }
  );

  const pieData = [
    { name: "Sudah Bekerja", value: total.bekerja    },
    { name: "Wirausaha",     value: total.wirausaha   },
    { name: "Studi Lanjut",  value: total.studi       },
    { name: "Mencari Kerja", value: total.cari_kerja  },
  ];

  const handleExport = async (fmt) => {
    setExporting(fmt);
    try {
      const prodiParam = prodi === "Semua" ? "" : prodi;
      const blob = await exportLaporan(prodiParam, fmt);
      const url  = window.URL.createObjectURL(blob);
      const a    = document.createElement("a");
      const ext  = fmt === "excel" ? "xlsx" : "pdf";
      a.href     = url;
      a.download = `laporan-alumni-${prodi.toLowerCase().replace(/\s/g, "-")}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert("Gagal mengekspor laporan. Pastikan backend sudah berjalan dan data tersedia.");
    } finally {
      setExporting(null);
    }
  };

  const pct = (n) => total.total ? `${Math.round((n / total.total) * 100)}%` : "0%";

  return (
    <div className="flex flex-col gap-6">

      {/* Filter & Export */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-5 py-4">
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-gray-500">Program Studi</label>
          <select value={prodi} onChange={(e) => setProdi(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500">
            {prodiList.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handleExport("pdf")}
            disabled={!!exporting}
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50 transition-colors">
            <FileText size={14} />
            {exporting === "pdf" ? "Mengekspor..." : "Export PDF"}
          </button>
          <button
            onClick={() => handleExport("excel")}
            disabled={!!exporting}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors">
            <Download size={14} />
            {exporting === "excel" ? "Mengekspor..." : "Export Excel"}
          </button>
        </div>
      </div>

      {/* Ringkasan stat */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {[
          { label: "Total Alumni",   value: total.total,      color: "bg-primary-50 text-primary-700"  },
          { label: "Sudah Bekerja",  value: `${total.bekerja} (${pct(total.bekerja)})`,     color: "bg-primary-50 text-primary-700"  },
          { label: "Wirausaha",      value: `${total.wirausaha} (${pct(total.wirausaha)})`,  color: "bg-gold-50 text-gold-700"        },
          { label: "Studi Lanjut",   value: `${total.studi} (${pct(total.studi)})`,          color: "bg-blue-50 text-blue-700"        },
          { label: "Mencari Kerja",  value: `${total.cari_kerja} (${pct(total.cari_kerja)})`, color: "bg-gray-100 text-gray-600"    },
        ].map(({ label, value, color }) => (
          <div key={label} className={`rounded-xl border border-gray-200 p-4 ${color}`}>
            <p className="text-xs font-medium opacity-70">{label}</p>
            <p className="mt-1 text-xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {/* Chart + Pie */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 bg-gray-50 px-5 py-3">
            <span className="text-sm font-semibold text-gray-700">Alumni per Program Studi</span>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={dataProdi["Semua"]} margin={{ left: -15 }}>
                <XAxis dataKey="prodi" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="bekerja"    fill="#1b5e20" radius={[3,3,0,0]} name="Bekerja"    stackId="a" />
                <Bar dataKey="wirausaha"  fill="#d4a017"                    name="Wirausaha"  stackId="a" />
                <Bar dataKey="studi"      fill="#4f8f56"                    name="Studi"      stackId="a" />
                <Bar dataKey="cari_kerja" fill="#c1ddc4" radius={[3,3,0,0]} name="Cari Kerja" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 bg-gray-50 px-5 py-3">
            <span className="text-sm font-semibold text-gray-700">Distribusi Status — {prodi}</span>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={45}>
                  {pieData.map((_, i) => <Cell key={i} fill={pieColors[i]} />)}
                </Pie>
                <Tooltip formatter={(v) => v.toLocaleString("id-ID")} />
                <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tabel detail per prodi */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-gray-50 px-5 py-3">
          <span className="text-sm font-semibold text-gray-700">Detail Data per Program Studi</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-3 text-left">Program Studi</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Sudah Bekerja</th>
                <th className="px-4 py-3 text-right">Wirausaha</th>
                <th className="px-4 py-3 text-right">Studi Lanjut</th>
                <th className="px-4 py-3 text-right">Mencari Kerja</th>
                <th className="px-4 py-3 text-right">% Bekerja</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {dataProdi["Semua"].map((r, i) => (
                <tr key={r.prodi} className={`hover:bg-gray-50 ${i % 2 === 1 ? "bg-gray-50/50" : ""}`}>
                  <td className="px-5 py-3 font-semibold text-gray-800">{r.prodi}</td>
                  <td className="px-4 py-3 text-right font-bold text-primary-700">{r.total}</td>
                  <td className="px-4 py-3 text-right text-gray-700">{r.bekerja}</td>
                  <td className="px-4 py-3 text-right text-gray-700">{r.wirausaha}</td>
                  <td className="px-4 py-3 text-right text-gray-700">{r.studi}</td>
                  <td className="px-4 py-3 text-right text-gray-700">{r.cari_kerja}</td>
                  <td className="px-4 py-3 text-right">
                    <span className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700">
                      {Math.round((r.bekerja / r.total) * 100)}%
                    </span>
                  </td>
                </tr>
              ))}
              <tr className="border-t-2 border-gray-300 bg-primary-50 font-bold">
                <td className="px-5 py-3 text-primary-800">TOTAL</td>
                <td className="px-4 py-3 text-right text-primary-800">{total.total}</td>
                <td className="px-4 py-3 text-right text-primary-700">{total.bekerja}</td>
                <td className="px-4 py-3 text-right text-primary-700">{total.wirausaha}</td>
                <td className="px-4 py-3 text-right text-primary-700">{total.studi}</td>
                <td className="px-4 py-3 text-right text-primary-700">{total.cari_kerja}</td>
                <td className="px-4 py-3 text-right">
                  <span className="rounded-full bg-primary-600 px-2.5 py-1 text-xs font-bold text-white">
                    {pct(total.bekerja)}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
