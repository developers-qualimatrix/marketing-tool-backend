import type { Request, Response } from "express";

import { asyncHandler } from "../common/async-handler";
import { authService } from "../services/auth.service";

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.register(req.body);

    res.status(201).json({
      data: result,
    });
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login(req.body);

    res.status(200).json({
      data: result,
    });
  }),

  acceptInvite: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.acceptInvite(req.body);

    res.status(200).json({
      data: result,
    });
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.me(req.auth!.userId);

    res.status(200).json({
      data: result,
    });
  }),
};
