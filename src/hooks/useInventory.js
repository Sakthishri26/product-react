import { useQuery, keepPreviousData } from "@tanstack/react-query";
import useApiMutation from "./useApiMutation";
import * as api from "../api/inventory";

export function useInventory(params) {
  return useQuery({
    queryKey: ["inventory", params],
    queryFn: () => api.getInventory(params),
    placeholderData: keepPreviousData,
  });
}


export function useInventoryProducts(options = {}) {
  return useQuery({
    queryKey: ["inventoryProducts"],
    queryFn: () => api.getInventoryProducts(),
    ...options,
  });
}


export const useAddInventoryEntry = () =>
  useApiMutation(api.addInventoryEntry, {
    success: (body, { action, quantity }) =>
      action === "ADD" ? `Added ${quantity} to the stock` : `Removed ${quantity} from the stock`,
    invalidate: [["inventory"], ["inventoryProducts"], ["products"], ["product"], ["productSummary"]],
  });