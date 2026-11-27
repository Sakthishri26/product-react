import api from "./axios";

export const getRoles = () => api.get("/roles");
export const getPermissions = () => api.get("/roles/permissions");
export const createRole = (data) => api.post("/roles", data);
export const updateRole = (id, data) => api.put(`/roles/${id}`, data);