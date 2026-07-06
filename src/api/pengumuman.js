import api from "./axios";

// Publik — tampil di portal alumni
export const getPengumumanPublik = () =>
  api.get("/pengumuman").then((res) => res.data);

// Admin
export const getAllPengumuman = (params) =>
  api.get("/admin/pengumuman", { params }).then((res) => res.data);

export const createPengumuman = (payload) =>
  api.post("/admin/pengumuman", payload).then((res) => res.data);

export const updatePengumuman = (id, payload) =>
  api.put(`/admin/pengumuman/${id}`, payload).then((res) => res.data);

export const deletePengumuman = (id) =>
  api.delete(`/admin/pengumuman/${id}`).then((res) => res.data);

export const togglePublishPengumuman = (id) =>
  api.patch(`/admin/pengumuman/${id}/publish`).then((res) => res.data);

export const togglePentingPengumuman = (id) =>
  api.patch(`/admin/pengumuman/${id}/penting`).then((res) => res.data);
