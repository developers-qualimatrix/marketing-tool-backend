import { Router } from "express";

import { socialController } from "../controllers/social.controller";
import {
  authenticate,
  authorizeBusinessAccess,
} from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  aiGenerateContentSchema,
  aiHashtagsSchema,
  aiOptimalTimeSchema,
  createSocialAccountSchema,
  createSocialPostSchema,
  socialAccountParamsSchema,
  socialBusinessParamsSchema,
  socialPostListQuerySchema,
  socialPostParamsSchema,
  updateSocialAccountTokensSchema,
  updateSocialPostSchema,
} from "../validators/social.validators";

const socialRouter = Router();

// ── Account endpoints ──────────────────────────────────────────────

socialRouter.get(
  "/accounts/:businessId",
  authenticate,
  validate({
    params: socialBusinessParamsSchema,
  }),
  authorizeBusinessAccess({ permissions: ["social:view"] }),
  socialController.listAccounts,
);

socialRouter.post(
  "/accounts/:businessId",
  authenticate,
  validate({
    params: socialBusinessParamsSchema,
    body: createSocialAccountSchema,
  }),
  authorizeBusinessAccess({ permissions: ["social:manage"] }),
  socialController.createAccount,
);

socialRouter.patch(
  "/accounts/:businessId/:accountId/tokens",
  authenticate,
  validate({
    params: socialAccountParamsSchema,
    body: updateSocialAccountTokensSchema,
  }),
  authorizeBusinessAccess({ permissions: ["social:manage"] }),
  socialController.updateAccountTokens,
);

// ── Post endpoints ─────────────────────────────────────────────────

socialRouter.get(
  "/posts/:businessId",
  authenticate,
  validate({
    params: socialBusinessParamsSchema,
    query: socialPostListQuerySchema,
  }),
  authorizeBusinessAccess({ permissions: ["social:view"] }),
  socialController.listPosts,
);

socialRouter.post(
  "/posts/:businessId",
  authenticate,
  validate({
    params: socialBusinessParamsSchema,
    body: createSocialPostSchema,
  }),
  authorizeBusinessAccess({ permissions: ["social:manage"] }),
  socialController.createPost,
);

socialRouter.get(
  "/posts/:businessId/:postId",
  authenticate,
  validate({
    params: socialPostParamsSchema,
  }),
  authorizeBusinessAccess({ permissions: ["social:view"] }),
  socialController.getPostById,
);

socialRouter.patch(
  "/posts/:businessId/:postId",
  authenticate,
  validate({
    params: socialPostParamsSchema,
    body: updateSocialPostSchema,
  }),
  authorizeBusinessAccess({ permissions: ["social:manage"] }),
  socialController.updatePost,
);

socialRouter.post(
  "/posts/:businessId/:postId/publish",
  authenticate,
  validate({
    params: socialPostParamsSchema,
  }),
  authorizeBusinessAccess({ permissions: ["social:manage"] }),
  socialController.publishNow,
);

socialRouter.get(
  "/posts/:businessId/:postId/engagement",
  authenticate,
  validate({
    params: socialPostParamsSchema,
  }),
  authorizeBusinessAccess({ permissions: ["social:view"] }),
  socialController.getPostEngagement,
);

// ── AI endpoints ───────────────────────────────────────────────────

socialRouter.post(
  "/ai/:businessId/generate",
  authenticate,
  validate({
    params: socialBusinessParamsSchema,
    body: aiGenerateContentSchema,
  }),
  authorizeBusinessAccess({ permissions: ["social:manage"] }),
  socialController.generateAiContent,
);

socialRouter.post(
  "/ai/:businessId/hashtags",
  authenticate,
  validate({
    params: socialBusinessParamsSchema,
    body: aiHashtagsSchema,
  }),
  authorizeBusinessAccess({ permissions: ["social:manage"] }),
  socialController.suggestHashtags,
);

socialRouter.post(
  "/ai/:businessId/optimal-time",
  authenticate,
  validate({
    params: socialBusinessParamsSchema,
    body: aiOptimalTimeSchema,
  }),
  authorizeBusinessAccess({ permissions: ["social:manage"] }),
  socialController.suggestOptimalTime,
);

export default socialRouter;
