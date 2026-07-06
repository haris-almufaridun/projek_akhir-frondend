import { useEffect, useState, useCallback } from "react";
import Badge from "../../components/Badge";
import DataTable from "../../components/DataTable";
import { getAllAlumni } from "../../api/alumni";

const columns = [
  { key: "nama",             header: "Nama" },
  { key: "nim",              header: "NIM" },
  { key: "prodi",            header: "Program Studi" },
  { key: "angkatan",         header: "Angkatan" },
  { key: "tahun_lulus",      header: "Tahun Lulus" },
  { key: "status_pekerjaan", header: "Status Pekerjaan",
    render: (row) => row.status_pekerjaan
      ? <Badge status={row.status_pekerjaan} />
      : <span className="text-xs text-gray-400">Belum mengisi</span>
  },
];

export default function LihatDataAlumni() {
  const [data, setData]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await getAllAlumni();
      setData(res.data ?? []);
    } catch {
      setError("Gagal memuat data alumni.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return (
    <div className="flex items-center justify-center py-24 text-sm text-gray-400">Memuat data alumni...</div>
  );
  if (error) return (
    <div className="flex items-center justify-center py-24 text-sm text-red-500">{error}</div>
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-700">Data Alumni</h1>
        <p className="text-gray-500">Tampilan read-only data seluruh alumni.</p>
      </div>
      <DataTable columns={columns} data={data} searchKeys={["nama", "nim", "prodi"]} />
    </div>
  );
}
