import { useQuery } from "@tanstack/react-query";
import useApiMutation from "./useApiMutation";
import * as api from "../api/units";

const KEYS = [["units"], ["products"]];

export function useUnits(params, options = {}) {
  return useQuery({
    queryKey: ["units", params],
    queryFn: () => api.getUnits(params),
    ...options,
  });
}

export const useCreateUnit = () =>
  useApiMutation(api.createUnit, { success: "Unit added", invalidate: KEYS });

export const useUpdateUnit = () =>
  useApiMutation(({ id, data }) => api.updateUnit(id, data), {
    success: "Unit updated",
    invalidate: KEYS,
  });

export const useSetUnitActive = () =>
  useApiMutation(({ id, active }) => api.setUnitActive(id, active), {
    success: (body, { active }) => (active ? "Unit activated" : "Unit deactivated"),
    invalidate: KEYS,
  });

export const useDeleteUnit = () =>
  useApiMutation(api.deleteUnit, { success: "Unit deleted", invalidate: KEYS });