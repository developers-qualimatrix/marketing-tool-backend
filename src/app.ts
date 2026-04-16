import cors from "cors";
import express from "express";
import morgan from "morgan";

import { appConfig } from "./common/config";
import { notFoundMiddleware } from "./middlewares/not-found.middleware";
import { errorMiddleware } from "./middlewares/error.middleware";
import apiRouter from "./routes";

const app = express();

app.use(
  cors({
    origin: appConfig.frontendUrl,
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan(appConfig.nodeEnv === "production" ? "combined" : "dev"));

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "lucidmarketer-backend",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api", apiRouter);
app.use("/api/v1", apiRouter);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export { app };
