import { z } from "zod";

import { mongoIdSchema } from "./common.validators";

export const analyticsBusinessParamsSchema = z
  .object({
    businessId: mongoIdSchema,
  })
  .strict();

export const analyticsCompanyParamsSchema = z
  .object({
    companyId: mongoIdSchema,
  })
  .strict();
