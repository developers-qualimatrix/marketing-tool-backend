import { extname } from "node:path";
import csvParser from "csv-parser";
import { Readable } from "stream";
import XLSX from "xlsx";

import { AppError } from "../common/errors";
import { serializeLead } from "../common/serializers";
import { businessRepository } from "../repositories/business.repository";
import { leadRepository } from "../repositories/lead.repository";
import { roleMappingRepository } from "../repositories/role-mapping.repository";
import { userRepository } from "../repositories/user.repository";
import type {
  CreateLeadInput,
  LeadCapturePayload,
  LeadCsvRow,
  LeadIngestionJobData,
  LeadSource,
  LeadStatus,
} from "../types/lead";
import { csvLeadRowSchema } from "../validators/lead.validators";

const normalizeTags = (value?: string[] | string | null) =>
  Array.from(
    new Set(
      (Array.isArray(value) ? value : value?.split(/[;,]/g) ?? [])
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  );

const normalizeLeadInsert = (
  payload: Omit<CreateLeadInput, "schemaVersion" | "deletedAt">,
): CreateLeadInput => ({
  ...payload,
  firstName: payload.firstName.trim(),
  lastName: payload.lastName.trim(),
  email: payload.email.trim().toLowerCase(),
  phone: payload.phone.trim(),
  tags: normalizeTags(payload.tags),
  assignedToUserId: payload.assignedToUserId ?? null,
  assignedAt:
    payload.assignedToUserId != null
      ? (payload.assignedAt ?? new Date())
      : null,
  schemaVersion: 1,
  metadata: payload.metadata ?? {},
  deletedAt: null,
});

const normalizeCsvLikeRow = (row: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      normalizeCsvHeader(key),
      typeof value === "string" ? value.trim() : value,
    ]),
  );

const parseCsvBuffer = async (fileBuffer: Buffer) =>
  new Promise<LeadCsvRow[]>((resolve, reject) => {
    const rows: LeadCsvRow[] = [];

    Readable.from([fileBuffer])
      .pipe(
        csvParser({
          mapHeaders: ({ header }) => normalizeCsvHeader(header),
          mapValues: ({ value }) =>
            typeof value === "string" ? value.trim() : value,
        }),
      )
      .on("data", (row: Record<string, unknown>) => {
        try {
          rows.push(csvLeadRowSchema.parse(row));
        } catch (error) {
          reject(error);
        }
      })
      .on("error", reject)
      .on("end", () => resolve(rows));
  });

const parseExcelBuffer = (fileBuffer: Buffer) => {
  const workbook = XLSX.read(fileBuffer, { type: "buffer" });
  const [firstSheetName] = workbook.SheetNames;

  if (!firstSheetName) {
    throw AppError.badRequest("Spreadsheet file does not contain any sheets");
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
  });

  return rawRows.map((row) => csvLeadRowSchema.parse(normalizeCsvLikeRow(row)));
};

const normalizeCsvHeader = (header: string) => {
  const compactHeader = header.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");

  switch (compactHeader) {
    case "firstname":
      return "firstName";
    case "lastname":
      return "lastName";
    case "email":
      return "email";
    case "phone":
      return "phone";
    case "status":
      return "status";
    case "tags":
      return "tags";
    default:
      return compactHeader;
  }
};

const assertBusinessExists = async (businessId: string) => {
  const business = await businessRepository.findById(businessId);

  if (!business) {
    throw AppError.notFound("Business not found");
  }

  return business;
};

const assertAssignableUser = async (
  businessId: string,
  assignedToUserId: string | null | undefined,
) => {
  if (assignedToUserId == null) {
    return null;
  }

  const [user, membership] = await Promise.all([
    userRepository.findById(assignedToUserId),
    roleMappingRepository.findActiveByUserIdAndBusinessId(
      assignedToUserId,
      businessId,
    ),
  ]);

  if (!user || user.status !== "active") {
    throw AppError.badRequest("Assigned user must be an active user");
  }

  if (!membership) {
    throw AppError.badRequest("Assigned user must belong to this business");
  }

  return user;
};

const parseLeadFile = async (fileBuffer: Buffer, fileName = "import.csv") => {
  const extension = extname(fileName).toLowerCase();

  if (extension === ".xlsx" || extension === ".xls") {
    return {
      fileType: extension.slice(1),
      rows: parseExcelBuffer(fileBuffer),
    };
  }

  if (extension === ".csv" || !extension) {
    return {
      fileType: "csv",
      rows: await parseCsvBuffer(fileBuffer),
    };
  }

  throw AppError.badRequest("Only CSV, XLSX, and XLS files are supported");
};

export const leadService = {
  createFromIngestionJob: async (jobData: LeadIngestionJobData) => {
    const business = await assertBusinessExists(jobData.businessId);

    await assertAssignableUser(jobData.businessId, jobData.assignedToUserId);

    return leadRepository.create(
      normalizeLeadInsert({
        businessId: business.id,
        firstName: jobData.firstName,
        lastName: jobData.lastName,
        email: jobData.email,
        phone: jobData.phone,
        status: jobData.status,
        source: jobData.source,
        tags: jobData.tags,
        assignedToUserId: jobData.assignedToUserId ?? null,
        metadata: jobData.metadata ?? {},
      }),
    );
  },

  listLeads: async (
    businessId: string,
    filters: {
      status?: LeadStatus;
      source?: LeadSource;
      assignedToUserId?: string;
      search?: string;
    },
  ) => {
    await assertBusinessExists(businessId);

    const leads = await leadRepository.findByBusinessId(businessId, filters);

    return {
      items: leads.map(serializeLead),
      count: leads.length,
    };
  },

  updateLead: async (
    businessId: string,
    leadId: string,
    input: Partial<
      LeadCapturePayload & {
        status: LeadStatus;
      }
    >,
  ) => {
    const lead = await leadRepository.findByIdAndBusinessId(leadId, businessId);

    if (!lead) {
      throw AppError.notFound("Lead not found");
    }

    if (Object.prototype.hasOwnProperty.call(input, "assignedToUserId")) {
      await assertAssignableUser(businessId, input.assignedToUserId);
    }

    const assignedToUserId =
      input.assignedToUserId === undefined
        ? lead.assignedToUserId
        : input.assignedToUserId;

    const updatedLead = await leadRepository.updateById(leadId, {
      ...(input.firstName ? { firstName: input.firstName.trim() } : {}),
      ...(input.lastName ? { lastName: input.lastName.trim() } : {}),
      ...(input.email ? { email: input.email.trim().toLowerCase() } : {}),
      ...(typeof input.phone === "string" ? { phone: input.phone.trim() } : {}),
      ...(input.status ? { status: input.status } : {}),
      ...(input.tags ? { tags: normalizeTags(input.tags) } : {}),
      ...(Object.prototype.hasOwnProperty.call(input, "assignedToUserId")
        ? {
            assignedToUserId,
            assignedAt:
              assignedToUserId == null
                ? null
                : lead.assignedToUserId?.toString() === assignedToUserId
                  ? lead.assignedAt ?? new Date()
                  : new Date(),
          }
        : {}),
      ...(input.metadata ? { metadata: input.metadata } : {}),
    });

    if (!updatedLead) {
      throw AppError.notFound("Lead not found");
    }

    return serializeLead(updatedLead);
  },

  importLeadsFromFile: async (
    businessId: string,
    fileBuffer: Buffer,
    fileName?: string,
  ) => {
    const business = await assertBusinessExists(businessId);
    const { rows, fileType } = await parseLeadFile(fileBuffer, fileName);

    if (!rows.length) {
      throw AppError.badRequest("The uploaded file does not contain any lead rows");
    }

    const documents = rows.map((row) =>
      normalizeLeadInsert({
        businessId: business.id,
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
        phone: row.phone ?? "",
        status: row.status ?? "New",
        source: "CSV",
        tags: normalizeTags(row.tags),
        metadata: {},
      }),
    );

    const insertedLeads = await leadRepository.insertMany(documents);

    return {
      businessId,
      insertedCount: insertedLeads.length,
      fileType,
    };
  },
};
