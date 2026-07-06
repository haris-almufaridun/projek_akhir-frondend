import api from "./axios";

export const getLowonganPublic = () => api.get("/lowongan").then((res) => res.data);

export const getLowonganById = (id) => api.get(`/lowongan/${id}`).then((res) => res.data);

export const createLowongan = (payload) =>
  api.post("/admin/lowongan", payload).then((res) => res.data);

export const updateLowongan = (id, payload) =>
  api.put(`/admin/lowongan/${id}`, payload).then((res) => res.data);

export const deleteLowongan = (id) =>
  api.delete(`/admin/lowongan/${id}`).then((res) => res.data);
