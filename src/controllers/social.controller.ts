import type { Request, Response } from "express";

import { asyncHandler } from "../common/async-handler";
import { aiService } from "../services/ai.service";
import { socialAccountService } from "../services/social-account.service";
import { socialPostService } from "../services/social-post.service";

export const socialController = {
  listAccounts: asyncHandler(async (req: Request, res: Response) => {
    const result = await socialAccountService.listByBusinessId(req.params.businessId);

    res.status(200).json({
      data: result,
    });
  }),

  createAccount: asyncHandler(async (req: Request, res: Response) => {
    const result = await socialAccountService.create({
      businessId: req.params.businessId,
      ...req.body,
    });

    res.status(201).json({
      data: result,
    });
  }),

  updateAccountTokens: asyncHandler(async (req: Request, res: Response) => {
    const result = await socialAccountService.updateTokens(
      req.params.businessId,
      req.params.accountId,
      req.body,
    );

    res.status(200).json({
      data: result,
    });
  }),

  listPosts: asyncHandler(async (req: Request, res: Response) => {
    const result = await socialPostService.listPosts(req.params.businessId, req.query);

    res.status(200).json({
      data: result,
    });
  }),

  getPostById: asyncHandler(async (req: Request, res: Response) => {
    const result = await socialPostService.getById(
      req.params.businessId,
      req.params.postId,
    );

    res.status(200).json({
      data: result,
    });
  }),

  createPost: asyncHandler(async (req: Request, res: Response) => {
    const result = await socialPostService.createPost(req.params.businessId, req.body);

    res.status(201).json({
      data: result,
    });
  }),

  updatePost: asyncHandler(async (req: Request, res: Response) => {
    const result = await socialPostService.updatePost(
      req.params.businessId,
      req.params.postId,
      req.body,
    );

    res.status(200).json({
      data: result,
    });
  }),

  publishNow: asyncHandler(async (req: Request, res: Response) => {
    const result = await socialPostService.publishNow(
      req.params.businessId,
      req.params.postId,
    );

    res.status(200).json({
      data: result,
    });
  }),

  getPostEngagement: asyncHandler(async (req: Request, res: Response) => {
    const result = await socialPostService.getEngagement(
      req.params.businessId,
      req.params.postId,
    );

    res.status(200).json({
      data: result,
    });
  }),

  generateAiContent: asyncHandler(async (req: Request, res: Response) => {
    const result = await aiService.generateContent(req.body);

    res.status(200).json({
      data: result,
    });
  }),

  suggestHashtags: asyncHandler(async (req: Request, res: Response) => {
    const result = await aiService.suggestHashtags(req.body);

    res.status(200).json({
      data: result,
    });
  }),

  suggestOptimalTime: asyncHandler(async (req: Request, res: Response) => {
    const result = await aiService.suggestOptimalTime(req.body);

    res.status(200).json({
      data: result,
    });
  }),
};
