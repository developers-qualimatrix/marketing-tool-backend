import type { Request, Response } from "express";

import { asyncHandler } from "../common/async-handler";
import { pageService } from "../services/page.service";

export const pagesController = {
  getPublicPage: asyncHandler(async (req: Request, res: Response) => {
    const result = await pageService.getActivePublicPage(
      req.params.businessId,
      req.params.slug,
    );

    res.status(200).json({
      data: result,
    });
  }),

  listPages: asyncHandler(async (req: Request, res: Response) => {
    const result = await pageService.listPages(req.params.businessId);

    res.status(200).json({
      data: result,
    });
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const result = await pageService.getById(
      req.params.businessId,
      req.params.pageId,
    );

    res.status(200).json({
      data: result,
    });
  }),

  createPage: asyncHandler(async (req: Request, res: Response) => {
    const result = await pageService.createPage(req.params.businessId, req.body);

    res.status(201).json({
      data: result,
    });
  }),

  updatePage: asyncHandler(async (req: Request, res: Response) => {
    const result = await pageService.updatePage(
      req.params.businessId,
      req.params.pageId,
      req.body,
    );

    res.status(200).json({
      data: result,
    });
  }),

  submitLeadForm: asyncHandler(async (req: Request, res: Response) => {
    const result = await pageService.submitLeadForm(req.params.pageId, req.body);

    res.status(202).json({
      data: result,
    });
  }),
};
