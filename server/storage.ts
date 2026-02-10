import { db } from "./db";
import {
  users, requests, crmLeads, auditLogs,
  type User, type RequestItem, type CrmLead, type AuditLog,
  type InsertUser, type InsertRequest, type InsertCrmLead, type InsertAuditLog,
  type DashboardMetrics
} from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;

  // Requests
  createRequest(req: InsertRequest): Promise<RequestItem>;
  updateRequest(id: number, updates: Partial<RequestItem>): Promise<RequestItem>;
  getRecentRequests(limit?: number): Promise<RequestItem[]>;

  // CRM
  createCrmLead(lead: InsertCrmLead): Promise<CrmLead>;
  getCrmLeads(): Promise<(CrmLead & { owner: User | null })[]>;

  // Logs
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(limit?: number): Promise<AuditLog[]>;

  // Analytics
  getDashboardMetrics(): Promise<DashboardMetrics>;
}

export class DatabaseStorage implements IStorage {
  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async createRequest(req: InsertRequest): Promise<RequestItem> {
    const [newItem] = await db.insert(requests).values(req).returning();
    return newItem;
  }

  async updateRequest(id: number, updates: Partial<RequestItem>): Promise<RequestItem> {
    const [updated] = await db.update(requests)
      .set(updates)
      .where(eq(requests.id, id))
      .returning();
    return updated;
  }

  async getRecentRequests(limit = 50): Promise<RequestItem[]> {
    return await db.select()
      .from(requests)
      .orderBy(desc(requests.createdAt))
      .limit(limit);
  }

  async createCrmLead(lead: InsertCrmLead): Promise<CrmLead> {
    const [newLead] = await db.insert(crmLeads).values(lead).returning();
    return newLead;
  }

  async getCrmLeads(): Promise<(CrmLead & { owner: User | null })[]> {
    return await db.query.crmLeads.findMany({
      with: { owner: true },
      orderBy: desc(crmLeads.addedAt),
    });
  }

  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const [newLog] = await db.insert(auditLogs).values(log).returning();
    return newLog;
  }

  async getAuditLogs(limit = 100): Promise<AuditLog[]> {
    return await db.select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.timestamp))
      .limit(limit);
  }

  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const allRequests = await db.select().from(requests);
    const allLeads = await db.select().from(crmLeads);

    const totalRequests = allRequests.length;
    const successfulRequests = allRequests.filter(r => r.status === 'processed').length;
    const successRate = totalRequests > 0 ? Math.round((successfulRequests / totalRequests) * 100) : 100;

    // Calculate Average processing time for processed requests
    const processedRequests = allRequests.filter(r => r.processingTimeMs !== null);
    const avgTime = processedRequests.length > 0
      ? Math.round(processedRequests.reduce((acc, r) => acc + (r.processingTimeMs || 0), 0) / processedRequests.length)
      : 0;

    const totalDealValue = allLeads.reduce((acc, lead) => acc + (lead.dealValue || 0), 0);

    const requestsByStatus = allRequests.reduce((acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const leadsByRegion = allLeads.reduce((acc, lead) => {
      const region = lead.region || 'Unknown';
      acc[region] = (acc[region] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalRequests,
      successRate,
      avgProcessingTimeMs: avgTime,
      totalDealValue,
      requestsByStatus,
      leadsByRegion
    };
  }
}

export const storage = new DatabaseStorage();
