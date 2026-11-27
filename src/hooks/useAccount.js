import { useAuth } from "../context/AuthContext";
import useApiMutation from "./useApiMutation";
import * as api from "../api/auth";

export function useLogin() {
  const { login } = useAuth();
  return useApiMutation(api.login, {
    success: "Logged in",
    onSuccess: (body) => login(body.data.token, body.data.user),
  });
}

export const useRegister = () =>
  useApiMutation(api.register, { success: "Account created" });

export const useUpdateProfile = () =>
  useApiMutation(api.updateMe, {
    success: (_, data) => (data.profileImage ? "Profile photo updated" : "Name updated"),
    invalidate: [["me"]],
  });

export const useChangePassword = () =>
  useApiMutation(api.changePassword, { success: "Password changed" });