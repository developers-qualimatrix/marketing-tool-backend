import type { Request, Response } from "express";

import { asyncHandler } from "../common/async-handler";
import { AppError } from "../common/errors";
import { leadService } from "../services/lead.service";

export const leadsController = {
  listLeads: asyncHandler(async (req: Request, res: Response) => {
    const result = await leadService.listLeads(req.params.businessId, req.query);

    res.status(200).json({
      data: result,
    });
  }),

  updateLead: asyncHandler(async (req: Request, res: Response) => {
    const result = await leadService.updateLead(
      req.params.businessId,
      req.params.leadId,
      req.body,
    );

    res.status(200).json({
      data: result,
    });
  }),

  uploadCsv: asyncHandler(async (req: Request, res: Response) => {
    if (!req.file?.buffer) {
      throw AppError.badRequest("A CSV or Excel file upload is required");
    }

    const result = await leadService.importLeadsFromFile(
      req.params.businessId,
      req.file.buffer,
      req.file.originalname,
    );

    res.status(200).json({
      data: result,
    });
  }),
};
