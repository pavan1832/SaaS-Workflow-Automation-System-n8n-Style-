import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type WebhookPayload } from "@shared/routes";

// GET /api/dashboard/metrics
export function useDashboardMetrics() {
  return useQuery({
    queryKey: [api.dashboard.metrics.path],
    queryFn: async () => {
      const res = await fetch(api.dashboard.metrics.path);
      if (!res.ok) throw new Error("Failed to fetch dashboard metrics");
      return api.dashboard.metrics.responses[200].parse(await res.json());
    },
    refetchInterval: 5000, // Real-time feel
  });
}

// GET /api/dashboard/activity (Incoming Requests)
export function useDashboardActivity() {
  return useQuery({
    queryKey: [api.dashboard.activity.path],
    queryFn: async () => {
      const res = await fetch(api.dashboard.activity.path);
      if (!res.ok) throw new Error("Failed to fetch activity");
      return api.dashboard.activity.responses[200].parse(await res.json());
    },
    refetchInterval: 3000, // Poll more frequently for new incoming requests
  });
}

// POST /api/webhooks/incoming (Trigger Simulation)
export function useTriggerWebhook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: WebhookPayload) => {
      const validated = api.webhooks.trigger.input.parse(data);
      const res = await fetch(api.webhooks.trigger.path, {
        method: api.webhooks.trigger.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.webhooks.trigger.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to trigger webhook");
      }
      return api.webhooks.trigger.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      // Invalidate everything to show updates across the system
      queryClient.invalidateQueries({ queryKey: [api.dashboard.metrics.path] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.activity.path] });
      queryClient.invalidateQueries({ queryKey: [api.crm.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.logs.list.path] });
    },
  });
}
