import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getMe, logout as logoutRequest } from "../api/auth";
import { AUTH_EXPIRED_EVENT } from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  
  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: () => getMe(),
    enabled: Boolean(token),
    staleTime: 5 * 60 * 1000,
  });

  const user = token ? meQuery.data?.data?.user ?? null : null;

  function login(newToken, newUser) {
    localStorage.setItem("token", newToken);
    queryClient.setQueryData(["me"], { success: true, data: { user: newUser } });
    setToken(newToken);
  }

  
  const clearSession = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    queryClient.clear();
  }, [queryClient]);

  async function logout() {
    try {
      await logoutRequest();
    } catch {
      
    }
    clearSession();
  }

  
  useEffect(() => {
    window.addEventListener(AUTH_EXPIRED_EVENT, clearSession);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, clearSession);
  }, [clearSession]);

  const hasPermission = useCallback(
    (permission) => Boolean(user?.permissions?.includes(permission)),
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        checking: Boolean(token) && meQuery.isLoading,
        loadError: Boolean(token) && meQuery.isError,
        refetchUser: meQuery.refetch,
        login,
        logout,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}