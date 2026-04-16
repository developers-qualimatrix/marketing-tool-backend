import { Router } from "express";

import { pagesController } from "../controllers/pages.controller";
import {
  authenticate,
  authorizeBusinessAccess,
} from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  leadCapturePayloadSchema,
} from "../validators/lead.validators";
import {
  businessPageParamsSchema,
  createPageSchema,
  pageLeadSubmissionParamsSchema,
  pageParamsSchema,
  publicPageParamsSchema,
  updatePageSchema,
} from "../validators/page.validators";

const pagesRouter = Router();

pagesRouter.get(
  "/public/:businessId/:slug",
  validate({
    params: publicPageParamsSchema,
  }),
  pagesController.getPublicPage,
);

pagesRouter.post(
  "/:pageId/submit",
  validate({
    params: pageLeadSubmissionParamsSchema,
    body: leadCapturePayloadSchema,
  }),
  pagesController.submitLeadForm,
);

pagesRouter.get(
  "/business/:businessId",
  authenticate,
  validate({
    params: businessPageParamsSchema,
  }),
  authorizeBusinessAccess({ permissions: ["page:view"] }),
  pagesController.listPages,
);

pagesRouter.post(
  "/business/:businessId",
  authenticate,
  validate({
    params: businessPageParamsSchema,
    body: createPageSchema,
  }),
  authorizeBusinessAccess({ permissions: ["page:manage"] }),
  pagesController.createPage,
);

pagesRouter.get(
  "/business/:businessId/:pageId",
  authenticate,
  validate({
    params: pageParamsSchema,
  }),
  authorizeBusinessAccess({ permissions: ["page:view"] }),
  pagesController.getById,
);

pagesRouter.patch(
  "/business/:businessId/:pageId",
  authenticate,
  validate({
    params: pageParamsSchema,
    body: updatePageSchema,
  }),
  authorizeBusinessAccess({ permissions: ["page:manage"] }),
  pagesController.updatePage,
);

export default pagesRouter;
