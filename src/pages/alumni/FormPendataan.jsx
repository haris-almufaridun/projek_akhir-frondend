import { useState, useEffect, useCallback } from "react";
import Card from "../../components/Card";
import FormInput from "../../components/FormInput";
import Button from "../../components/Button";
import { getMyAlumniData, updateMyAlumniData } from "../../api/alumni";

const emptyForm = {
  status_pekerjaan: "Sudah Bekerja",
  nama_perusahaan: "",
  posisi: "",
  bidang_industri: "",
  tahun_mulai_kerja: "",
  kota_kerja: "",
};

const bidangOptions = [
  "Teknologi Informasi", "Keuangan & Perbankan", "Pendidikan",
  "Kesehatan", "Perdagangan", "Manufaktur", "Pemerintahan",
  "Pemasaran & Iklan", "Pertanian", "Lainnya",
];

export default function FormPendataan() {
  const [form, setForm]       = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);
  const [error, setError]     = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await getMyAlumniData();
      const d   = res.data;
      if (d) {
        setForm({
          status_pekerjaan:  d.status_pekerjaan  ?? "Sudah Bekerja",
          nama_perusahaan:   d.nama_perusahaan   ?? "",
          posisi:            d.posisi            ?? "",
          bidang_industri:   d.bidang_industri   ?? "",
          tahun_mulai_kerja: d.tahun_mulai_kerja ?? "",
          kota_kerja:        d.kota_kerja        ?? "",
        });
      }
    } catch {
      // Belum ada data tracer, form kosong
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await updateMyAlumniData(form);
      setSaved(true);
    } catch (err) {
      setError(err.response?.data?.message ?? "Gagal menyimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-24 text-sm text-gray-400">Memuat data...</div>
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-700">Form Pendataan / Tracer Study</h1>
        <p className="text-gray-500">Lengkapi data terbaru tentang status pekerjaanmu.</p>
      </div>

      <Card className="max-w-2xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          {/* Status Pekerjaan */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-gray-600">Status Pekerjaan <span className="text-red-500">*</span></label>
            <select
              name="status_pekerjaan"
              value={form.status_pekerjaan}
              onChange={handleChange}
              required
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
            >
              <option>Sudah Bekerja</option>
              <option>Mencari Kerja</option>
              <option>Wirausaha</option>
              <option>Melanjutkan Studi</option>
            </select>
          </div>

          <FormInput
            id="nama_perusahaan"
            name="nama_perusahaan"
            label="Nama Perusahaan / Instansi"
            placeholder="Contoh: PT Teknologi Nusantara"
            value={form.nama_perusahaan}
            onChange={handleChange}
          />

          <FormInput
            id="posisi"
            name="posisi"
            label="Posisi / Jabatan"
            placeholder="Contoh: Frontend Developer"
            value={form.posisi}
            onChange={handleChange}
          />

          {/* Bidang Industri */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-gray-600">Bidang Industri</label>
            <select
              name="bidang_industri"
              value={form.bidang_industri}
              onChange={handleChange}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
            >
              <option value="">-- Pilih bidang --</option>
              {bidangOptions.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>

          <FormInput
            id="tahun_mulai_kerja"
            name="tahun_mulai_kerja"
            label="Tahun Mulai Bekerja"
            type="number"
            placeholder="Contoh: 2024"
            value={form.tahun_mulai_kerja}
            onChange={handleChange}
          />

          <FormInput
            id="kota_kerja"
            name="kota_kerja"
            label="Kota Tempat Bekerja"
            placeholder="Contoh: Jakarta"
            value={form.kota_kerja}
            onChange={handleChange}
          />

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">{error}</p>
          )}
          {saved && (
            <p className="rounded-lg border border-primary-200 bg-primary-50 px-4 py-2.5 text-sm font-medium text-primary-700">
              Data tracer study berhasil disimpan.
            </p>
          )}

          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? "Menyimpan..." : "Simpan Data"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
