import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getAuditLogs } from "../api/auditLogs";

export function useAuditLogs(params) {
  return useQuery({
    queryKey: ["auditLogs", params],
    queryFn: () => getAuditLogs(params),
    placeholderData: keepPreviousData,
  });
}