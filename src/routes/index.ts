import { Router } from "express";
import { router as health } from "./health.js";
import { router as evm } from "./evm.js";

export const router = Router();
router.use("/health", health);
router.use("/evm", evm);
