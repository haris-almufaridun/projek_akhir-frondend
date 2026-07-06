import api from "./axios";

export const getMyAlumniData = () => api.get("/alumni/me").then((res) => res.data);

export const updateMyAlumniData = (payload) =>
  api.put("/alumni/me", payload).then((res) => res.data);

export const getAllAlumni = (params) =>
  api.get("/admin/alumni", { params }).then((res) => res.data);

export const createAlumni = (payload) =>
  api.post("/admin/alumni", payload).then((res) => res.data);

export const updateAlumni = (id, payload) =>
  api.put(`/admin/alumni/${id}`, payload).then((res) => res.data);

export const deleteAlumni = (id) =>
  api.delete(`/admin/alumni/${id}`).then((res) => res.data);

// Verifikasi dokumen alumni: status = "Terverifikasi" | "Ditolak" | "Menunggu"
export const verifikasiDokumen = (id, status_verifikasi, catatan = "") =>
  api.patch(`/admin/alumni/${id}/verifikasi`, { status_verifikasi, catatan })
     .then((res) => res.data);
