import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { webhookPayloadSchema, type InsertAuditLog, type InsertCrmLead, type WebhookPayload, type User } from "@shared/schema";
import { z } from "zod";

// --- Workflow Automation Logic ---
async function runWorkflow(payload: WebhookPayload, requestId: number) {
  const startTime = Date.now();
  let status = 'processed';
  let errorMsg = undefined;

  try {
    // Step 1: Validation (Simulated)
    await logStep(requestId, 'Validation', 'success', 'Payload validated successfully');

    // Step 2: Auto-assignment (Round Robin or Region Based)
    const users = await storage.getUsers();
    let assignedUser: User | undefined;

    // Simple Region-based logic
    if (payload.region) {
      assignedUser = users.find(u => u.region === payload.region && u.active);
    }
    // Fallback to random if no region match
    if (!assignedUser && users.length > 0) {
      assignedUser = users[Math.floor(Math.random() * users.length)];
    }

    const assignedDetails = assignedUser
      ? `Assigned to ${assignedUser.name} (${assignedUser.role}) based on region ${payload.region || 'Global'}`
      : 'No available user found, assigning to Unassigned queue';

    await logStep(requestId, 'Assignment', assignedUser ? 'success' : 'warning', assignedDetails);

    // Step 3: Create CRM Entry
    const leadData: InsertCrmLead = {
      requestId,
      name: payload.name,
      email: payload.email,
      company: payload.company || 'Unknown',
      dealValue: payload.deal_value || 0,
      region: payload.region || 'NA',
      status: 'new',
      ownerId: assignedUser?.id || null,
    };
    await storage.createCrmLead(leadData);
    await logStep(requestId, 'CRM_Entry', 'success', `Created lead for ${payload.company}`);

    // Step 4: Generate Document (Mock)
    // Simulate processing delay
    await new Promise(r => setTimeout(r, 500));
    await logStep(requestId, 'Doc_Generation', 'success', 'Generated Welcome_Packet.pdf');

    // Step 5: Email Notification (Mock)
    const emailTarget = assignedUser ? assignedUser.email : 'admin@company.com';
    await logStep(requestId, 'Email_Notification', 'success', `Sent notification to ${emailTarget}`);

  } catch (err: any) {
    status = 'failed';
    errorMsg = err.message || 'Unknown error';
    await logStep(requestId, 'Workflow_Execution', 'failure', `Workflow crashed: ${errorMsg}`);
  } finally {
    // Update Request Status
    const endTime = Date.now();
    await storage.updateRequest(requestId, {
      status,
      error: errorMsg,
      processedAt: new Date(),
      processingTimeMs: endTime - startTime
    });
  }
}

async function logStep(requestId: number, stepName: string, status: string, details: string) {
  await storage.createAuditLog({
    requestId,
    stepName,
    status,
    details
  });
}
// --------------------------------

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // --- Seed Data Endpoint (Internal Use) ---
  const users = await storage.getUsers();
  if (users.length === 0) {
    console.log("Seeding users...");
    await storage.createUser({ name: "Alice Johnson", email: "alice@saas.com", role: "sales_rep", region: "NA" });
    await storage.createUser({ name: "Bob Chen", email: "bob@saas.com", role: "sales_rep", region: "APAC" });
    await storage.createUser({ name: "Charlie Davis", email: "charlie@saas.com", role: "sales_rep", region: "EMEA" });
    await storage.createUser({ name: "Diana Prince", email: "diana@saas.com", role: "admin", region: "NA" });
  }

  // === WEBHOOKS ===
  app.post(api.webhooks.trigger.path, async (req, res) => {
    try {
      const payload = api.webhooks.trigger.input.parse(req.body);

      // 1. Acknowledge Receipt Immediately
      // Create 'pending' request
      const requestItem = await storage.createRequest({
        source: 'webhook',
        payload: payload,
        status: 'pending'
      });

      // 2. Trigger Async Workflow (Fire and Forget)
      // In a real system, this would go to a queue (BullMQ/RabbitMQ)
      runWorkflow(payload, requestItem.id);

      res.status(200).json({
        success: true,
        requestId: requestItem.id,
        message: 'Webhook received, workflow started'
      });

    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: 'Internal Server Error' });
    }
  });

  // === DASHBOARD & DATA ===
  app.get(api.dashboard.metrics.path, async (req, res) => {
    const metrics = await storage.getDashboardMetrics();
    res.json(metrics);
  });

  app.get(api.dashboard.activity.path, async (req, res) => {
    const requests = await storage.getRecentRequests();
    res.json(requests);
  });

  app.get(api.crm.list.path, async (req, res) => {
    const leads = await storage.getCrmLeads();
    res.json(leads);
  });

  app.get(api.logs.list.path, async (req, res) => {
    const logs = await storage.getAuditLogs();
    res.json(logs);
  });

  return httpServer;
}
