import axios from "axios";
import toast from "react-hot-toast";

export const AUTH_EXPIRED_EVENT = "auth:expired";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;
    const isLoginCall = error.config?.url?.includes("/auth/login"); 

    if (status === 401 && !isLoginCall) {
      toast.error(message || "Session expired. Please log in again.", { id: "session" });
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT)); 
      error.handled = true;
    } else if (status === 403) {
      toast.error(message || "You don't have permission", { id: "forbidden" });
      error.handled = true;
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  if (!error.response) return "Can't connect to server";
  return error.response.data?.message || "Something went wrong";
}


export function notifyError(error) {
  if (!error.handled) {
    toast.error(getErrorMessage(error));
  }
}

export default api;