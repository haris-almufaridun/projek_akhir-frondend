import { Routes, Route } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import AlumniLayout from "./layouts/AlumniLayout";
import AdminLayout from "./layouts/AdminLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

import Beranda from "./pages/public/Beranda";
import Lowongan from "./pages/public/Lowongan";
import Tentang from "./pages/public/Tentang";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import AksesDitolak from "./pages/public/AksesDitolak";

import DashboardAlumni from "./pages/alumni/DashboardAlumni";
import FormPendataan from "./pages/alumni/FormPendataan";
import LihatDataAlumni from "./pages/alumni/LihatDataAlumni";
import ProfilAlumni from "./pages/alumni/ProfilAlumni";
import LowonganAlumni from "./pages/alumni/LowonganAlumni";
import LowonganDetail from "./pages/alumni/LowonganDetail";
import RiwayatKerja from "./pages/alumni/RiwayatKerja";
import DokumenAlumni from "./pages/alumni/DokumenAlumni";

import DashboardAdmin from "./pages/admin/DashboardAdmin";
import KelolaAlumni from "./pages/admin/KelolaAlumni";
import KelolaLowongan from "./pages/admin/KelolaLowongan";
import Laporan from "./pages/admin/Laporan";
import VerifikasiDokumen from "./pages/admin/VerifikasiDokumen";
import KelolaPengumuman from "./pages/admin/KelolaPengumuman";
import KelolaUser from "./pages/admin/KelolaUser";

export default function App() {
  return (
    <Routes>
      {/* Route Publik */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Beranda />} />
        <Route path="/lowongan" element={<Lowongan />} />
        <Route path="/tentang" element={<Tentang />} />
        <Route path="/login" element={<Login />} />
        <Route path="/daftar" element={<Register />} />
        <Route path="/akses-ditolak" element={<AksesDitolak />} />
      </Route>

      {/* Route Alumni / Mahasiswa / Dosen / Pimpinan */}
      <Route element={<ProtectedRoute allowedRoles={["alumni", "mahasiswa", "dosen", "pimpinan"]} />}>
        <Route element={<AlumniLayout />}>
          <Route path="/alumni/dashboard" element={<DashboardAlumni />} />
          <Route path="/alumni/profil" element={<ProfilAlumni />} />
          <Route path="/alumni/form" element={<FormPendataan />} />
          <Route path="/alumni/riwayat-kerja" element={<RiwayatKerja />} />
          <Route path="/alumni/dokumen" element={<DokumenAlumni />} />
          <Route path="/alumni/lowongan" element={<LowonganAlumni />} />
          <Route path="/alumni/lowongan/:id" element={<LowonganDetail />} />
          <Route path="/alumni/data-alumni" element={<LihatDataAlumni />} />
        </Route>
      </Route>

      {/* Route Admin / Super Admin */}
      <Route element={<ProtectedRoute allowedRoles={["admin", "super_admin"]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<DashboardAdmin />} />
          <Route path="/admin/alumni" element={<KelolaAlumni />} />
          <Route path="/admin/lowongan" element={<KelolaLowongan />} />
          <Route path="/admin/verifikasi" element={<VerifikasiDokumen />} />
          <Route path="/admin/pengumuman" element={<KelolaPengumuman />} />
          <Route path="/admin/pengguna" element={<KelolaUser />} />
          <Route path="/admin/laporan" element={<Laporan />} />
        </Route>
      </Route>
    </Routes>
  );
}
