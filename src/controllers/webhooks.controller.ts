import type { Request, Response } from "express";

import { asyncHandler } from "../common/async-handler";
import { leadIngestionService } from "../services/lead-ingestion.service";

export const webhooksController = {
  enqueueLeadWebhook: asyncHandler(async (req: Request, res: Response) => {
    const result = await leadIngestionService.enqueueWebhookLead(
      req.params.businessId,
      req.body,
    );

    res.status(202).json({
      data: result,
    });
  }),
};
