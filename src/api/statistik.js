import api from "./axios";

export const getStatistikBeranda = () => api.get("/statistik/beranda").then((res) => res.data);

export const getStatistikDashboard = () =>
  api.get("/admin/statistik/dashboard").then((res) => res.data);
