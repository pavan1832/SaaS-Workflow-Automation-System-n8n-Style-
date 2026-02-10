import { z } from 'zod';
import { users, requests, crmLeads, auditLogs, webhookPayloadSchema } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  // === WEBHOOKS & SIMULATION ===
  webhooks: {
    trigger: {
      method: 'POST' as const,
      path: '/api/webhooks/incoming' as const,
      input: webhookPayloadSchema,
      responses: {
        200: z.object({
          success: z.boolean(),
          requestId: z.number(),
          message: z.string(),
        }),
        400: errorSchemas.validation,
      },
    },
  },

  // === DASHBOARD DATA ===
  dashboard: {
    metrics: {
      method: 'GET' as const,
      path: '/api/dashboard/metrics' as const,
      responses: {
        200: z.object({
          totalRequests: z.number(),
          successRate: z.number(),
          avgProcessingTimeMs: z.number(),
          totalDealValue: z.number(),
          requestsByStatus: z.record(z.number()),
          leadsByRegion: z.record(z.number()),
        }),
      },
    },
    activity: {
      method: 'GET' as const,
      path: '/api/dashboard/activity' as const,
      responses: {
        200: z.array(z.custom<typeof requests.$inferSelect>()),
      },
    },
  },

  // === DATA VIEWS ===
  crm: {
    list: {
      method: 'GET' as const,
      path: '/api/crm/leads' as const,
      responses: {
        200: z.array(z.custom<typeof crmLeads.$inferSelect & { owner: typeof users.$inferSelect | null }>()),
      },
    },
  },
  logs: {
    list: {
      method: 'GET' as const,
      path: '/api/audit-logs' as const,
      responses: {
        200: z.array(z.custom<typeof auditLogs.$inferSelect>()),
      },
    },
  }
};

// ============================================
// HELPER
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
