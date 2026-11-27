import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { notifyError } from "../api/axios";

export default function useApiMutation(mutationFn, { success, invalidate = [], onSuccess } = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (data, variables) => {
      
      [...invalidate, ["auditLogs"]].forEach((queryKey) =>
        queryClient.invalidateQueries({ queryKey })
      );
      if (success) {
        toast.success(typeof success === "function" ? success(data, variables) : success);
      }
      onSuccess?.(data, variables);
    },
    onError: notifyError,
  });
}