import type { Request, Response } from "express";

import { asyncHandler } from "../common/async-handler";
import { companyService } from "../services/company.service";

export const companyController = {
  getById: asyncHandler(async (req: Request, res: Response) => {
    const result = await companyService.getById(req.params.companyId);

    res.status(200).json({
      data: result,
    });
  }),

  listBusinesses: asyncHandler(async (req: Request, res: Response) => {
    const result = await companyService.listBusinesses(req.params.companyId);

    res.status(200).json({
      data: result,
    });
  }),

  updateProfile: asyncHandler(async (req: Request, res: Response) => {
    const result = await companyService.updateProfile(
      req.params.companyId,
      req.body,
    );

    res.status(200).json({
      data: result,
    });
  }),
};
