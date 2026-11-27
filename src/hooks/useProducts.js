import { useQuery, keepPreviousData } from "@tanstack/react-query";
import useApiMutation from "./useApiMutation";
import * as api from "../api/products";

const PRODUCT_KEYS = [["products"], ["product"], ["productSummary"]];

export function useProducts(params) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => api.getProducts(params),
    placeholderData: keepPreviousData, 
  });
}

export function useProduct(id) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => api.getProduct(id),
    enabled: Boolean(id),
  });
}

export function useProductSummary(options = {}) {
  return useQuery({
    queryKey: ["productSummary"],
    queryFn: () => api.getProductSummary(),
    ...options,
  });
}

export const useCreateProduct = () =>
  useApiMutation(api.createProduct, { success: "Product added", invalidate: PRODUCT_KEYS });

export const useUpdateProduct = () =>
  useApiMutation(({ id, data }) => api.updateProduct(id, data), {
    success: "Product updated",
    invalidate: PRODUCT_KEYS,
  });

export const useDeleteProduct = () =>
  useApiMutation(api.deleteProduct, { success: "Product deleted", invalidate: PRODUCT_KEYS });