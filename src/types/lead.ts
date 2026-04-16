import type { Types } from "mongoose";

import type { BusinessScopedDocumentFields } from "./persistence";

export const LEAD_STATUSES = ["New", "Contacted", "Qualified", "Lost"] as const;
export const LEAD_SOURCES = ["Webhook", "CSV", "Page"] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];
export type LeadSource = (typeof LEAD_SOURCES)[number];

export interface LeadRecord extends BusinessScopedDocumentFields {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: LeadStatus;
  source: LeadSource;
  tags: string[];
  assignedToUserId: Types.ObjectId | null;
  assignedAt: Date | null;
}

export interface LeadCapturePayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  status?: LeadStatus;
  tags?: string[];
  assignedToUserId?: string | null;
  metadata?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface LeadCsvRow {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  status?: LeadStatus;
  tags?: string;
}

export interface LeadIngestionJobData {
  businessId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: LeadStatus;
  source: LeadSource;
  tags?: string[];
  assignedToUserId?: string | null;
  metadata?: Record<string, unknown>;
}

export interface CreateLeadInput {
  businessId: Types.ObjectId | string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: LeadStatus;
  source: LeadSource;
  tags?: string[];
  assignedToUserId?: Types.ObjectId | string | null;
  assignedAt?: Date | null;
  schemaVersion?: number;
  metadata?: Record<string, unknown>;
  deletedAt?: Date | null;
}
