import { useState } from "react";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import { GraduationCap, FileText, Award, FileArchive, File, Info, Trash2, FolderOpen } from "lucide-react";

const statusStyles = {
  Terverifikasi: "bg-primary-50 text-primary-600",
  Menunggu: "bg-gold-100 text-gold-600",
  Ditolak: "bg-red-50 text-red-500",
};

const initialDokumen = [
  {
    id: 1,
    jenis: "Ijazah",
    nama_file: "ijazah_andi_saputra.pdf",
    ukuran: "1.2 MB",
    tanggal_upload: "2026-06-01",
    status: "Menunggu",
    catatan: "",
  },
];

const jenisDokumen = [
  { value: "ijazah", label: "Ijazah", Icon: GraduationCap, desc: "Scan ijazah resmi yang diterbitkan universitas" },
  { value: "transkrip", label: "Transkrip Nilai", Icon: FileText, desc: "Transkrip akademik lengkap semua semester" },
  { value: "sertifikat", label: "Sertifikat Kompetensi", Icon: Award, desc: "Sertifikat pelatihan, kursus, atau kompetensi" },
  { value: "portofolio", label: "Portofolio", Icon: FileArchive, desc: "Dokumen portofolio atau hasil karya" },
  { value: "lainnya", label: "Dokumen Lain", Icon: File, desc: "Dokumen pendukung lainnya" },
];

export default function DokumenAlumni() {
  const [dokumen, setDokumen] = useState(initialDokumen);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedJenis, setSelectedJenis] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploaded, setUploaded] = useState(false);

  const handleUpload = (e) => {
    e.preventDefault();
    if (!selectedJenis || !selectedFile) return;

    const label = jenisDokumen.find((j) => j.value === selectedJenis)?.label || selectedJenis;
    const newDoc = {
      id: Date.now(),
      jenis: label,
      nama_file: selectedFile.name,
      ukuran: (selectedFile.size / (1024 * 1024)).toFixed(2) + " MB",
      tanggal_upload: new Date().toISOString().split("T")[0],
      status: "Menunggu",
      catatan: "",
    };
    // TODO: ganti dengan uploadDokumen(formData) dari api/alumni.js
    setDokumen((prev) => [...prev, newDoc]);
    setUploaded(true);
    setShowUpload(false);
    setSelectedJenis("");
    setSelectedFile(null);
  };

  const handleDelete = (id) => {
    if (window.confirm("Hapus dokumen ini?")) {
      setDokumen((prev) => prev.filter((d) => d.id !== id));
      // TODO: ganti dengan deleteDokumen(id) dari api/alumni.js
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary-700">Dokumen Saya</h1>
          <p className="text-gray-500">Upload dan pantau status verifikasi dokumen akademikmu.</p>
        </div>
        {!showUpload && (
          <Button variant="primary" onClick={() => { setShowUpload(true); setUploaded(false); }}>
            + Upload Dokumen
          </Button>
        )}
      </div>

      {uploaded && (
        <p className="text-sm font-medium text-primary-600">
          Dokumen berhasil diupload dan sedang menunggu verifikasi admin.
        </p>
      )}

      {/* Info panduan */}
      <Card className="bg-gold-50 border-gold-200">
        <div className="flex gap-3">
          <Info size={18} className="shrink-0 text-gold-500 mt-0.5" />
          <div className="text-sm text-gray-600">
            <p className="font-medium text-gold-700 mb-1">Panduan Upload Dokumen</p>
            <ul className="flex flex-col gap-0.5 list-disc list-inside">
              <li>Format file yang diterima: PDF, JPG, PNG (maks. 5 MB)</li>
              <li>Pastikan dokumen terbaca jelas dan tidak buram</li>
              <li>Status "Menunggu" artinya admin sedang memverifikasi dokumenmu</li>
              <li>Hubungi admin jika dokumen ditolak untuk informasi lebih lanjut</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Form Upload */}
      {showUpload && (
        <Card className="flex flex-col gap-4 border-l-4 border-primary-400">
          <h2 className="font-semibold text-primary-700">Upload Dokumen Baru</h2>
          <form onSubmit={handleUpload} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-gray-600">Jenis Dokumen</label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                {jenisDokumen.map(({ value, label, Icon, desc }) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                      selectedJenis === value
                        ? "border-primary-400 bg-primary-50"
                        : "border-gray-200 hover:border-primary-200 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="jenis"
                      value={value}
                      checked={selectedJenis === value}
                      onChange={() => setSelectedJenis(value)}
                      className="mt-0.5 accent-primary-500"
                    />
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-medium text-gray-700">
                        <Icon size={14} className="text-primary-500" /> {label}
                      </p>
                      <p className="text-xs text-gray-400">{desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-gray-600">Pilih File</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setSelectedFile(e.target.files[0] || null)}
                className="text-sm text-gray-600 file:mr-3 file:rounded-full file:border-0 file:bg-primary-50 file:px-4 file:py-2 file:text-xs file:font-medium file:text-primary-600 hover:file:bg-primary-100"
              />
              {selectedFile && (
                <p className="text-xs text-gray-400">
                  {selectedFile.name} · {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <Button type="submit" variant="primary" disabled={!selectedJenis || !selectedFile}>
                Upload Dokumen
              </Button>
              <Button type="button" variant="secondary" onClick={() => { setShowUpload(false); setSelectedJenis(""); setSelectedFile(null); }}>
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Daftar Dokumen */}
      {dokumen.length === 0 ? (
        <Card className="py-12 text-center text-gray-400">
          <FolderOpen size={40} className="mx-auto mb-3 text-gray-300" />
          <p className="font-medium">Belum ada dokumen yang diupload.</p>
          <p className="text-sm">Klik "Upload Dokumen" untuk menambahkan dokumenmu.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {dokumen.map((doc) => (
            <Card key={doc.id} className="flex items-center gap-4 flex-wrap">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50">
                {doc.jenis === "Ijazah" ? <GraduationCap size={22} className="text-primary-500" />
                  : doc.jenis === "Transkrip Nilai" ? <FileText size={22} className="text-primary-500" />
                  : doc.jenis === "Sertifikat Kompetensi" ? <Award size={22} className="text-primary-500" />
                  : <File size={22} className="text-primary-500" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-700 truncate">{doc.nama_file}</p>
                <p className="text-xs text-gray-400">
                  {doc.jenis} · {doc.ukuran} · Upload {new Date(doc.tanggal_upload).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                </p>
                {doc.catatan && (
                  <p className="text-xs text-red-500 mt-0.5">Catatan admin: {doc.catatan}</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[doc.status] || "bg-gray-100 text-gray-600"}`}>
                  {doc.status}
                </span>
                <button onClick={() => handleDelete(doc.id)} className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                  <Trash2 size={15} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Ringkasan status */}
      {dokumen.length > 0 && (
        <Card className="flex flex-wrap gap-6">
          {["Terverifikasi", "Menunggu", "Ditolak"].map((s) => {
            const count = dokumen.filter((d) => d.status === s).length;
            return (
              <div key={s} className="text-center">
                <p className="text-2xl font-bold text-primary-700">{count}</p>
                <p className="text-xs text-gray-500">{s}</p>
              </div>
            );
          })}
          <div className="text-center">
            <p className="text-2xl font-bold text-primary-700">{dokumen.length}</p>
            <p className="text-xs text-gray-500">Total Dokumen</p>
          </div>
        </Card>
      )}
    </div>
  );
}
