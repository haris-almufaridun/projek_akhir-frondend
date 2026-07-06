import api from "./axios";

export const exportLaporan = (prodi, format) =>
  api
    .get("/admin/laporan/export", { params: { prodi, format }, responseType: "blob" })
    .then((res) => res.data);
