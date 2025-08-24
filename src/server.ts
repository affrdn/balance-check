import express from "express";
import helmet from "helmet";
import cors from "cors";
import { pinoHttp } from "pino-http";
import { logger } from "./logger.js";
import { router as apiRouter } from "./routes/index.js";

export function createServer() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));
  app.use(pinoHttp({ logger }));

  app.get("/", (_req, res) => {
    res.json({ name: "solaym", status: "ok" });
  });

  app.use("/api", apiRouter);

  // 404 handler
  app.use((_req, res) => {
    res.status(404).json({ error: "Not Found" });
  });

  // Error handler
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use(
    (
      err: any,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      const code = err.statusCode ?? 500;
      logger.error({ err }, "Unhandled error");
      res.status(code).json({ error: err?.message ?? "Internal Server Error" });
    }
  );

  return app;
}
