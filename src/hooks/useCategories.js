import { useQuery } from "@tanstack/react-query";
import useApiMutation from "./useApiMutation";
import * as api from "../api/categories";

const KEYS = [["categories"], ["products"], ["productSummary"]];

export function useCategories(params, options = {}) {
  return useQuery({
    queryKey: ["categories", params],
    queryFn: () => api.getCategories(params),
    ...options,
  });
}

export const useCreateCategory = () =>
  useApiMutation(api.createCategory, { success: "Category added", invalidate: KEYS });

export const useUpdateCategory = () =>
  useApiMutation(({ id, data }) => api.updateCategory(id, data), {
    success: "Category updated",
    invalidate: KEYS,
  });

export const useSetCategoryActive = () =>
  useApiMutation(({ id, active }) => api.setCategoryActive(id, active), {
    success: (body, { active }) => (active ? "Category activated" : "Category deactivated"),
    invalidate: KEYS,
  });

export const useDeleteCategory = () =>
  useApiMutation(api.deleteCategory, { success: "Category deleted", invalidate: KEYS });