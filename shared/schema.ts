import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

// Simulating the "Owners" (Sales Reps / Account Managers)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("sales_rep"), // admin, sales_rep
  region: text("region").default("NA"), // NA, EMEA, APAC
  active: boolean("active").default(true),
});

// The Incoming Requests / Webhook Payloads
export const requests = pgTable("requests", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(), // 'webhook', 'form', 'api'
  payload: jsonb("payload").notNull(), // The raw JSON received
  status: text("status").notNull().default("pending"), // pending, processed, failed
  error: text("error"), // Error message if failed
  createdAt: timestamp("created_at").defaultNow(),
  processedAt: timestamp("processed_at"),
  processingTimeMs: integer("processing_time_ms"), // SLA tracking
});

// The "Mock CRM" (Simulating Google Sheets / Salesforce)
export const crmLeads = pgTable("crm_leads", {
  id: serial("id").primaryKey(),
  requestId: integer("request_id"), // Link back to original request
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company"),
  dealValue: integer("deal_value").default(0),
  region: text("region"),
  status: text("status").default("new"), // new, contacted, closed
  ownerId: integer("owner_id"), // Assigned User
  addedAt: timestamp("added_at").defaultNow(),
});

// Audit Logs / Workflow Steps
export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  requestId: integer("request_id").notNull(),
  stepName: text("step_name").notNull(), // 'validation', 'assignment', 'crm_update', 'email_notification'
  status: text("status").notNull(), // 'success', 'failure', 'skipped'
  details: text("details"), // specific info about this step
  timestamp: timestamp("timestamp").defaultNow(),
});

// === RELATIONS ===
export const crmLeadsRelations = relations(crmLeads, ({ one }) => ({
  request: one(requests, {
    fields: [crmLeads.requestId],
    references: [requests.id],
  }),
  owner: one(users, {
    fields: [crmLeads.ownerId],
    references: [users.id],
  }),
}));

export const requestsRelations = relations(requests, ({ many }) => ({
  logs: many(auditLogs),
  leads: many(crmLeads),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  request: one(requests, {
    fields: [auditLogs.requestId],
    references: [requests.id],
  }),
}));

// === BASE SCHEMAS ===
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertRequestSchema = createInsertSchema(requests).omit({ id: true, createdAt: true, processedAt: true, processingTimeMs: true });
export const insertCrmLeadSchema = createInsertSchema(crmLeads).omit({ id: true, addedAt: true });
export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ id: true, timestamp: true });

// === EXPLICIT API CONTRACT TYPES ===

// Webhook Payload Schema (What we expect to receive)
export const webhookPayloadSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format"),
  company: z.string().optional(),
  deal_value: z.number().optional().default(0),
  region: z.enum(["NA", "EMEA", "APAC"]).optional().default("NA"),
  message: z.string().optional(),
});

export type WebhookPayload = z.infer<typeof webhookPayloadSchema>;

// Response Types
export type User = typeof users.$inferSelect;
export type RequestItem = typeof requests.$inferSelect;
export type CrmLead = typeof crmLeads.$inferSelect & { owner?: User | null };
export type AuditLog = typeof auditLogs.$inferSelect;

export interface DashboardMetrics {
  totalRequests: number;
  successRate: number;
  avgProcessingTimeMs: number;
  totalDealValue: number;
  requestsByStatus: Record<string, number>;
  leadsByRegion: Record<string, number>;
}
