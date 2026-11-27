import api from "./axios";

export const getUnits = (params) => api.get("/units", { params });
export const createUnit = (data) => api.post("/units", data);
export const updateUnit = (id, data) => api.put(`/units/${id}`, data);
export const setUnitActive = (id, active) =>
  api.patch(`/units/${id}/${active ? "activate" : "deactivate"}`);
export const deleteUnit = (id) => api.delete(`/units/${id}`);