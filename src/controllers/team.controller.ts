import type { Request, Response } from "express";

import { asyncHandler } from "../common/async-handler";
import { teamService } from "../services/team.service";

export const teamController = {
  listTeamMembers: asyncHandler(async (req: Request, res: Response) => {
    const result = await teamService.listTeamMembers(req.params.businessId);

    res.status(200).json({
      data: result,
    });
  }),

  inviteTeamMember: asyncHandler(async (req: Request, res: Response) => {
    const result = await teamService.inviteTeamMember(
      req.params.businessId,
      req.auth!.userId,
      req.body,
    );

    res.status(201).json({
      data: result,
    });
  }),

  updateRoleMapping: asyncHandler(async (req: Request, res: Response) => {
    const result = await teamService.updateRoleMapping(
      req.params.businessId,
      req.params.roleMappingId,
      req.body,
    );

    res.status(200).json({
      data: result,
    });
  }),
};
