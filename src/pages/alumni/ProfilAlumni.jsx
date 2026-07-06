import { useState, useEffect, useCallback } from "react";
import Card from "../../components/Card";
import FormInput from "../../components/FormInput";
import Button from "../../components/Button";
import { useAuth } from "../../context/AuthContext";
import { getMyAlumniData, updateMyAlumniData } from "../../api/alumni";

export default function ProfilAlumni() {
  const { user } = useAuth();

  const [form, setForm]       = useState({
    nama_lengkap: "", nim: "", prodi: "", angkatan: "",
    tahun_lulus: "", email: "", no_hp: "",
    status_pekerjaan: "Sudah Bekerja", nama_perusahaan: "",
    posisi: "", bidang_industri: "", tahun_mulai_kerja: "", kota_kerja: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);
  const [error, setError]     = useState(null);
  const [editing, setEditing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await getMyAlumniData();
      const d   = res.data;
      setForm({
        nama_lengkap:      d?.nama              ?? user?.name ?? "",
        nim:               d?.nim               ?? user?.nim  ?? "",
        prodi:             d?.prodi             ?? "",
        angkatan:          d?.angkatan          ?? "",
        tahun_lulus:       d?.tahun_lulus       ?? "",
        email:             d?.email             ?? user?.email ?? "",
        no_hp:             d?.no_hp             ?? "",
        status_pekerjaan:  d?.status_pekerjaan  ?? "Sudah Bekerja",
        nama_perusahaan:   d?.nama_perusahaan   ?? "",
        posisi:            d?.posisi            ?? "",
        bidang_industri:   d?.bidang_industri   ?? "",
        tahun_mulai_kerja: d?.tahun_mulai_kerja ?? "",
        kota_kerja:        d?.kota_kerja        ?? "",
      });
    } catch {
      setForm((f) => ({ ...f, nama_lengkap: user?.name ?? "", email: user?.email ?? "" }));
    } finally {
      setLoading(false);
    }
  }, [user]);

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
      await updateMyAlumniData({
        status_pekerjaan:  form.status_pekerjaan,
        nama_perusahaan:   form.nama_perusahaan,
        posisi:            form.posisi,
        bidang_industri:   form.bidang_industri,
        tahun_mulai_kerja: form.tahun_mulai_kerja || null,
        kota_kerja:        form.kota_kerja,
        no_hp:             form.no_hp,
        tahun_lulus:       form.tahun_lulus || null,
      });
      setSaved(true);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message ?? "Gagal menyimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-24 text-sm text-gray-400">Memuat profil...</div>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary-700">Profil Saya</h1>
          <p className="text-gray-500">Kelola data pribadi dan informasi karir kamu.</p>
        </div>
        {!editing && (
          <Button variant="secondary" onClick={() => setEditing(true)}>
            Edit Profil
          </Button>
        )}
      </div>

      {/* Avatar & Identitas Singkat */}
      <Card className="flex items-center gap-5">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-100 text-3xl font-bold text-primary-600 shrink-0">
          {(form.nama_lengkap || "A").charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-xl font-semibold text-primary-700">{form.nama_lengkap || "—"}</p>
          <p className="text-sm text-gray-500">{form.prodi || "Program Studi belum diisi"} · Angkatan {form.angkatan || "—"}</p>
          <p className="text-sm text-gray-400">NIM: {form.nim || "—"}</p>
        </div>
      </Card>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">

        {/* Data Akademik (read-only) */}
        <Card className="flex flex-col gap-4">
          <h2 className="font-semibold text-primary-700">Data Akademik</h2>
          <p className="text-xs text-gray-400">Data akademik dikelola oleh admin.</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormInput id="nim"      name="nim"      label="NIM"            value={form.nim}      onChange={handleChange} disabled />
            <FormInput id="prodi"    name="prodi"    label="Program Studi"  value={form.prodi}    onChange={handleChange} disabled />
            <FormInput id="angkatan" name="angkatan" label="Angkatan"       value={form.angkatan} onChange={handleChange} disabled />
            <FormInput id="tahun_lulus" name="tahun_lulus" label="Tahun Lulus" type="number"
              value={form.tahun_lulus} onChange={handleChange} disabled={!editing} />
          </div>
        </Card>

        {/* Data Kontak */}
        <Card className="flex flex-col gap-4">
          <h2 className="font-semibold text-primary-700">Data Kontak</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormInput id="nama_lengkap" name="nama_lengkap" label="Nama Lengkap"
              value={form.nama_lengkap} onChange={handleChange} disabled />
            <FormInput id="email" name="email" label="Email" type="email"
              value={form.email} onChange={handleChange} disabled />
            <FormInput id="no_hp" name="no_hp" label="Nomor HP / WhatsApp"
              value={form.no_hp} onChange={handleChange} disabled={!editing}
              placeholder="Contoh: 08123456789" />
          </div>
        </Card>

        {/* Data Pekerjaan (Tracer Study) */}
        <Card className="flex flex-col gap-4">
          <h2 className="font-semibold text-primary-700">Status Pekerjaan (Tracer Study)</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-gray-600">Status Pekerjaan</label>
              <select
                name="status_pekerjaan"
                value={form.status_pekerjaan}
                onChange={handleChange}
                disabled={!editing}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 disabled:bg-gray-50 disabled:text-gray-400"
              >
                <option>Sudah Bekerja</option>
                <option>Mencari Kerja</option>
                <option>Wirausaha</option>
                <option>Melanjutkan Studi</option>
              </select>
            </div>
            <FormInput id="nama_perusahaan" name="nama_perusahaan" label="Nama Perusahaan / Instansi"
              value={form.nama_perusahaan} onChange={handleChange} disabled={!editing} />
            <FormInput id="posisi" name="posisi" label="Posisi / Jabatan"
              value={form.posisi} onChange={handleChange} disabled={!editing} />
            <FormInput id="bidang_industri" name="bidang_industri" label="Bidang Industri"
              value={form.bidang_industri} onChange={handleChange} disabled={!editing} />
            <FormInput id="tahun_mulai_kerja" name="tahun_mulai_kerja" label="Tahun Mulai Bekerja"
              type="number" value={form.tahun_mulai_kerja} onChange={handleChange} disabled={!editing} />
            <FormInput id="kota_kerja" name="kota_kerja" label="Kota Tempat Bekerja"
              value={form.kota_kerja} onChange={handleChange} disabled={!editing} />
          </div>
        </Card>

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">{error}</p>
        )}
        {saved && (
          <p className="rounded-lg border border-primary-200 bg-primary-50 px-4 py-2.5 text-sm font-medium text-primary-700">
            Profil berhasil diperbarui.
          </p>
        )}

        {editing && (
          <div className="flex gap-3">
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => { setEditing(false); setSaved(false); setError(null); fetchData(); }}>
              Batal
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
