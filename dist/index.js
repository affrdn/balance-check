// src/server.ts
import express from "express";
import helmet from "helmet";
import cors from "cors";
import { pinoHttp } from "pino-http";

// src/logger.ts
import pino from "pino";
var loggerOptions = {
  level: process.env.LOG_LEVEL ?? "info"
};
if (process.env.NODE_ENV !== "production") {
  loggerOptions.transport = { target: "pino-pretty" };
}
var logger = pino(loggerOptions);

// src/routes/index.ts
import { Router as Router3 } from "express";

// src/routes/health.ts
import { Router } from "express";
var router = Router();
router.get("/", (_req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

// src/routes/evm.ts
import { Router as Router2 } from "express";
import { z as z2 } from "zod";

// src/lib/evmReader.ts
import { ethers } from "ethers";

// src/config.ts
import "dotenv/config";
import { z } from "zod";
var schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3e3),
  EVM_RPC: z.string().url().optional()
});
var _parsed = schema.safeParse(process.env);
if (!_parsed.success) {
  console.error(
    "\u274C Invalid environment variables:",
    _parsed.error.flatten().fieldErrors
  );
  process.exit(1);
}
var config = _parsed.data;

// src/lib/evmReader.ts
function getProvider() {
  const url = config.EVM_RPC ?? "https://rpc.ankr.com/eth";
  return new ethers.JsonRpcProvider(url);
}
async function getEthBalance(address) {
  const provider = getProvider();
  const balance = await provider.getBalance(address);
  return {
    address,
    wei: balance.toString(),
    eth: ethers.formatEther(balance)
  };
}

// src/routes/evm.ts
var router2 = Router2();
var Params = z2.object({ address: z2.string().regex(/^0x[a-fA-F0-9]{40}$/) });
router2.get("/balance/:address", async (req, res) => {
  const parsed = Params.safeParse(req.params);
  if (!parsed.success)
    return res.status(400).json({ error: "Invalid address" });
  try {
    const result = await getEthBalance(parsed.data.address);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err?.message ?? "Failed to fetch balance" });
  }
});

// src/routes/index.ts
var router3 = Router3();
router3.use("/health", router);
router3.use("/evm", router2);

// src/server.ts
function createServer() {
  const app2 = express();
  app2.use(helmet());
  app2.use(cors());
  app2.use(express.json({ limit: "1mb" }));
  app2.use(pinoHttp({ logger }));
  app2.get("/", (_req, res) => {
    res.json({ name: "solaym", status: "ok" });
  });
  app2.use("/api", router3);
  app2.use((_req, res) => {
    res.status(404).json({ error: "Not Found" });
  });
  app2.use(
    (err, _req, res, _next) => {
      const code = err.statusCode ?? 500;
      logger.error({ err }, "Unhandled error");
      res.status(code).json({ error: err?.message ?? "Internal Server Error" });
    }
  );
  return app2;
}

// src/index.ts
var app = createServer();
app.listen(config.PORT, () => {
  logger.info(
    `\u{1F680} Server running on http://localhost:${config.PORT} (env: ${config.NODE_ENV})`
  );
});
