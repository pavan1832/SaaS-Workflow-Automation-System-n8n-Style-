import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

// GET /api/crm/leads
export function useCrmLeads() {
  return useQuery({
    queryKey: [api.crm.list.path],
    queryFn: async () => {
      const res = await fetch(api.crm.list.path);
      if (!res.ok) throw new Error("Failed to fetch leads");
      return api.crm.list.responses[200].parse(await res.json());
    },
  });
}

// GET /api/audit-logs
export function useAuditLogs() {
  return useQuery({
    queryKey: [api.logs.list.path],
    queryFn: async () => {
      const res = await fetch(api.logs.list.path);
      if (!res.ok) throw new Error("Failed to fetch audit logs");
      return api.logs.list.responses[200].parse(await res.json());
    },
  });
}
