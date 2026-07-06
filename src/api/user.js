import api from "./axios";

export const getAllUsers = (params) =>
  api.get("/admin/users", { params }).then((res) => res.data);

export const createUser = (payload) =>
  api.post("/admin/users", payload).then((res) => res.data);

export const updateUser = (id, payload) =>
  api.put(`/admin/users/${id}`, payload).then((res) => res.data);

export const deleteUser = (id) =>
  api.delete(`/admin/users/${id}`).then((res) => res.data);

export const toggleAktifUser = (id) =>
  api.patch(`/admin/users/${id}/toggle-aktif`).then((res) => res.data);
