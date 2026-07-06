import { useState } from "react";
import Card from "../../components/Card";
import FormInput from "../../components/FormInput";
import Button from "../../components/Button";
import Badge from "../../components/Badge";
import { Briefcase, Pencil, Trash2 } from "lucide-react";

const initialRiwayat = [
  {
    id: 1,
    nama_perusahaan: "PT Teknologi Nusantara",
    posisi: "Frontend Developer",
    bidang_industri: "Teknologi Informasi",
    kota_kerja: "Jakarta",
    tanggal_mulai: "2025-01-01",
    tanggal_selesai: "",
    masih_bekerja: true,
    gaji: "8000000",
    deskripsi: "Mengembangkan antarmuka web menggunakan React.js dan Tailwind CSS.",
  },
];

const emptyForm = {
  nama_perusahaan: "",
  posisi: "",
  bidang_industri: "",
  kota_kerja: "",
  tanggal_mulai: "",
  tanggal_selesai: "",
  masih_bekerja: false,
  gaji: "",
  deskripsi: "",
};

const bidangOptions = [
  "Teknologi Informasi", "Keuangan & Perbankan", "Pendidikan",
  "Kesehatan", "Perdagangan", "Manufaktur", "Pemerintahan",
  "Pemasaran & Iklan", "Pertanian", "Lainnya",
];

function formatRupiah(val) {
  if (!val) return "-";
  return "Rp " + Number(val).toLocaleString("id-ID");
}

function formatBulan(dateStr) {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleDateString("id-ID", { month: "long", year: "numeric" });
}

export default function RiwayatKerja() {
  const [riwayat, setRiwayat] = useState(initialRiwayat);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    setSaved(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editId !== null) {
      setRiwayat((prev) => prev.map((r) => (r.id === editId ? { ...form, id: editId } : r)));
    } else {
      setRiwayat((prev) => [...prev, { ...form, id: Date.now() }]);
    }
    // TODO: ganti dengan createRiwayatKerja/updateRiwayatKerja dari api/alumni.js
    setSaved(true);
    setShowForm(false);
    setEditId(null);
    setForm(emptyForm);
  };

  const handleEdit = (item) => {
    setForm({ ...item });
    setEditId(item.id);
    setShowForm(true);
    setSaved(false);
  };

  const handleDelete = (id) => {
    if (window.confirm("Hapus riwayat kerja ini?")) {
      setRiwayat((prev) => prev.filter((r) => r.id !== id));
      // TODO: ganti dengan deleteRiwayatKerja(id) dari api/alumni.js
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditId(null);
    setForm(emptyForm);
    setSaved(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary-700">Riwayat Karir</h1>
          <p className="text-gray-500">Catat perjalanan karir dan pengalaman kerjamu.</p>
        </div>
        {!showForm && (
          <Button variant="primary" onClick={() => setShowForm(true)}>
            + Tambah Riwayat
          </Button>
        )}
      </div>

      {saved && (
        <p className="text-sm font-medium text-primary-600">Data riwayat karir berhasil disimpan.</p>
      )}

      {/* Form Tambah / Edit */}
      {showForm && (
        <Card className="flex flex-col gap-4 border-l-4 border-primary-400">
          <h2 className="font-semibold text-primary-700">
            {editId ? "Edit Riwayat Karir" : "Tambah Riwayat Karir"}
          </h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormInput
                id="nama_perusahaan"
                name="nama_perusahaan"
                label="Nama Perusahaan / Instansi"
                value={form.nama_perusahaan}
                onChange={handleChange}
                required
              />
              <FormInput
                id="posisi"
                name="posisi"
                label="Posisi / Jabatan"
                value={form.posisi}
                onChange={handleChange}
                required
              />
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
                id="kota_kerja"
                name="kota_kerja"
                label="Kota Tempat Bekerja"
                value={form.kota_kerja}
                onChange={handleChange}
              />
              <FormInput
                id="tanggal_mulai"
                name="tanggal_mulai"
                label="Tanggal Mulai"
                type="month"
                value={form.tanggal_mulai}
                onChange={handleChange}
                required
              />
              {!form.masih_bekerja && (
                <FormInput
                  id="tanggal_selesai"
                  name="tanggal_selesai"
                  label="Tanggal Selesai"
                  type="month"
                  value={form.tanggal_selesai}
                  onChange={handleChange}
                />
              )}
              <FormInput
                id="gaji"
                name="gaji"
                label="Gaji (opsional)"
                type="number"
                value={form.gaji}
                onChange={handleChange}
                placeholder="contoh: 5000000"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                name="masih_bekerja"
                checked={form.masih_bekerja}
                onChange={handleChange}
                className="h-4 w-4 rounded accent-primary-500"
              />
              Saya masih bekerja di sini
            </label>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-gray-600">Deskripsi Pekerjaan (opsional)</label>
              <textarea
                name="deskripsi"
                value={form.deskripsi}
                onChange={handleChange}
                rows={3}
                placeholder="Ceritakan tanggung jawab dan pencapaianmu..."
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 resize-none"
              />
            </div>

            <div className="flex gap-3">
              <Button type="submit" variant="primary">
                {editId ? "Simpan Perubahan" : "Tambahkan"}
              </Button>
              <Button type="button" variant="secondary" onClick={handleCancel}>Batal</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Daftar Riwayat */}
      {riwayat.length === 0 ? (
        <Card className="py-12 text-center text-gray-400">
          <Briefcase size={40} className="mx-auto mb-3 text-gray-300" />
          <p className="font-medium">Belum ada riwayat karir.</p>
          <p className="text-sm">Klik "Tambah Riwayat" untuk mencatat pengalaman kerjamu.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {riwayat.map((item) => (
            <Card key={item.id} className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-primary-700">{item.posisi}</p>
                    {item.masih_bekerja && <Badge status="Aktif" />}
                  </div>
                  <p className="text-sm font-medium text-gray-600">{item.nama_perusahaan}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {formatBulan(item.tanggal_mulai)} – {item.masih_bekerja ? "Sekarang" : formatBulan(item.tanggal_selesai)}
                    {" · "}{item.kota_kerja}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => handleEdit(item)} className="rounded-lg p-2 text-gray-400 hover:bg-primary-50 hover:text-primary-500 transition-colors">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                {item.bidang_industri && <span className="rounded-full bg-gray-100 px-2.5 py-1">{item.bidang_industri}</span>}
                {item.gaji && <span className="rounded-full bg-primary-50 px-2.5 py-1 text-primary-600">{formatRupiah(item.gaji)}/bulan</span>}
              </div>
              {item.deskripsi && (
                <p className="text-sm text-gray-500 leading-relaxed border-t border-gray-50 pt-3">{item.deskripsi}</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
