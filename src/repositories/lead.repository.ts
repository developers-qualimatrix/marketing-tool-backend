import { Types } from "mongoose";

import { LeadModel } from "../models/lead.model";
import type { CreateLeadInput } from "../types/lead";

interface LeadQueryOptions {
  status?: string;
  source?: string;
  assignedToUserId?: string;
  search?: string;
  limit?: number;
}

export const leadRepository = {
  create: (payload: CreateLeadInput) => LeadModel.create(payload),

  countAll: () =>
    LeadModel.countDocuments({
      deletedAt: null,
    }),

  insertMany: (payloads: CreateLeadInput[]) =>
    LeadModel.insertMany(payloads, {
      ordered: true,
    }),

  findByBusinessId: (
    businessId: string | Types.ObjectId,
    options: LeadQueryOptions = {},
  ) =>
    LeadModel.find({
      businessId,
      ...(options.status ? { status: options.status } : {}),
      ...(options.source ? { source: options.source } : {}),
      ...(options.assignedToUserId
        ? { assignedToUserId: options.assignedToUserId }
        : {}),
      ...(options.search
        ? {
            $or: [
              { firstName: { $regex: options.search, $options: "i" } },
              { lastName: { $regex: options.search, $options: "i" } },
              { email: { $regex: options.search, $options: "i" } },
              { phone: { $regex: options.search, $options: "i" } },
            ],
          }
        : {}),
      deletedAt: null,
    })
      .sort({ createdAt: -1 })
      .limit(options.limit ?? 0),

  countByBusinessId: (businessId: string | Types.ObjectId, status?: string) =>
    LeadModel.countDocuments({
      businessId,
      ...(status ? { status } : {}),
      deletedAt: null,
    }),

  countByBusinessIdAndSource: (
    businessId: string | Types.ObjectId,
    source?: string,
  ) =>
    LeadModel.countDocuments({
      businessId,
      ...(source ? { source } : {}),
      deletedAt: null,
    }),

  findByIdAndBusinessId: (
    leadId: string | Types.ObjectId,
    businessId: string | Types.ObjectId,
  ) =>
    LeadModel.findOne({
      _id: leadId,
      businessId,
      deletedAt: null,
    }),

  updateById: (leadId: string | Types.ObjectId, payload: Record<string, unknown>) =>
    LeadModel.findOneAndUpdate(
      {
        _id: leadId,
        deletedAt: null,
      },
      {
        $set: payload,
      },
      {
        new: true,
      },
    ),
};
