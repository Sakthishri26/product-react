import { useQuery, keepPreviousData } from "@tanstack/react-query";
import useApiMutation from "./useApiMutation";
import * as api from "../api/users";

export function useUsers(params, options = {}) {
  return useQuery({
    queryKey: ["users", params],
    queryFn: () => api.getUsers(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export const useCreateUser = () =>
  useApiMutation(api.createUser, { success: "User created", invalidate: [["users"]] });

export const useUpdateUser = () =>
  useApiMutation(({ id, data }) => api.updateUser(id, data), {
    success: (body, { data }) =>
      data.isActive === true ? "User enabled" : data.isActive === false ? "User disabled" : "User updated",
    invalidate: [["users"]],
  });

export const useResetUserPassword = () =>
  useApiMutation(({ id, data }) => api.resetUserPassword(id, data), { success: "Password reset" });