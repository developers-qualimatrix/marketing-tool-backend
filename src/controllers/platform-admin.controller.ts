import type { Request, Response } from "express";

import { asyncHandler } from "../common/async-handler";
import { platformAdminService } from "../services/platform-admin.service";

export const platformAdminController = {
  listOnboardingQueue: asyncHandler(async (_req: Request, res: Response) => {
    const result = await platformAdminService.listOnboardingQueue();

    res.status(200).json({
      data: result,
    });
  }),

  updateBusinessOnboarding: asyncHandler(async (req: Request, res: Response) => {
    const result = await platformAdminService.updateBusinessOnboarding(
      req.params.businessId,
      req.body,
    );

    res.status(200).json({
      data: result,
    });
  }),

  listAccessAssignments: asyncHandler(async (_req: Request, res: Response) => {
    const result = await platformAdminService.listAccessAssignments();

    res.status(200).json({
      data: result,
    });
  }),

  inviteAccessAssignment: asyncHandler(async (req: Request, res: Response) => {
    const result = await platformAdminService.inviteAccessAssignment(
      req.auth!.userId,
      req.body,
    );

    res.status(201).json({
      data: result,
    });
  }),

  updateAccessAssignment: asyncHandler(async (req: Request, res: Response) => {
    const result = await platformAdminService.updateAccessAssignment(
      req.params.roleMappingId,
      req.body,
    );

    res.status(200).json({
      data: result,
    });
  }),
};
