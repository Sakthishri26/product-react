import { useQuery } from "@tanstack/react-query";
import useApiMutation from "./useApiMutation";
import * as api from "../api/roles";

export function useRoles(options = {}) {
  return useQuery({ queryKey: ["roles"], queryFn: () => api.getRoles(), ...options });
}

export function usePermissionList(options = {}) {
  return useQuery({ queryKey: ["permissions"], queryFn: () => api.getPermissions(), ...options });
}

export const useCreateRole = () =>
  useApiMutation(api.createRole, { success: "Role created", invalidate: [["roles"]] });

export const useUpdateRole = () =>
  useApiMutation(({ id, data }) => api.updateRole(id, data), {
    success: "Role updated",
    invalidate: [["roles"], ["me"]],
  });