import api from "./axios";

export const login = (identifier, password) =>
  api.post("/login", { identifier, password }).then((res) => res.data);

export const register = (payload) =>
  api.post("/register", payload).then((res) => res.data);

export const logout = () => api.post("/logout").then((res) => res.data);

export const getCurrentUser = () => api.get("/user").then((res) => res.data);

export const getProdi = () => api.get("/prodi").then((res) => res.data);
