import type { Request, Response } from "express";

import { asyncHandler } from "../common/async-handler";
import { businessService } from "../services/business.service";

export const businessController = {
  getById: asyncHandler(async (req: Request, res: Response) => {
    const result = await businessService.getById(req.params.businessId);

    res.status(200).json({
      data: result,
    });
  }),

  updateProfile: asyncHandler(async (req: Request, res: Response) => {
    const result = await businessService.updateProfile(
      req.params.businessId,
      req.body,
    );

    res.status(200).json({
      data: result,
    });
  }),
};
