import type { BusinessScopedDocumentFields } from "./persistence";

export interface PageRecord extends BusinessScopedDocumentFields {
  name: string;
  slug: string;
  htmlContent: string;
  isActive: boolean;
}

export interface CreatePageInput {
  businessId: string;
  name: string;
  slug?: string;
  htmlContent: string;
  isActive?: boolean;
  schemaVersion?: number;
  metadata?: Record<string, unknown>;
  deletedAt?: Date | null;
}
