import { Router } from "express";

import analyticsRouter from "./analytics.routes";
import authRouter from "./auth.routes";
import businessRouter from "./business.routes";
import campaignsRouter from "./campaigns.routes";
import companyRouter from "./company.routes";
import leadsRouter from "./leads.routes";
import pagesRouter from "./pages.routes";
import platformAdminRouter from "./platform-admin.routes";
import socialRouter from "./social.routes";
import webhooksRouter from "./webhooks.routes";

const apiRouter = Router();

apiRouter.use("/analytics", analyticsRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/companies", companyRouter);
apiRouter.use("/businesses", businessRouter);
apiRouter.use("/campaigns", campaignsRouter);
apiRouter.use("/leads", leadsRouter);
apiRouter.use("/pages", pagesRouter);
apiRouter.use("/platform-admin", platformAdminRouter);
apiRouter.use("/social", socialRouter);
apiRouter.use("/webhooks", webhooksRouter);

export default apiRouter;
