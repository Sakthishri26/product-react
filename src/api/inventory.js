import api from "./axios";

export const getInventory = (params) => api.get("/inventory", { params });
export const getInventoryProducts = () => api.get("/inventory/products");
export const addInventoryEntry = (data) => api.post("/inventory", data);