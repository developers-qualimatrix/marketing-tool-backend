import type { Request, Response } from "express";

import { asyncHandler } from "../common/async-handler";
import { companyAccessService } from "../services/company-access.service";

export const companyAccessController = {
  listAssignments: asyncHandler(async (req: Request, res: Response) => {
    const result = await companyAccessService.listAssignments(req.params.companyId);

    res.status(200).json({
      data: result,
    });
  }),

  inviteAssignments: asyncHandler(async (req: Request, res: Response) => {
    const result = await companyAccessService.inviteAssignments(
      req.params.companyId,
      req.auth!.userId,
      req.body,
    );

    res.status(201).json({
      data: result,
    });
  }),

  updateAssignment: asyncHandler(async (req: Request, res: Response) => {
    const result = await companyAccessService.updateAssignment(
      req.params.companyId,
      req.params.roleMappingId,
      req.body,
    );

    res.status(200).json({
      data: result,
    });
  }),
};
