import { Router } from "express";
import { z } from "zod";
import { getEthBalance } from "../lib/evmReader.js";

export const router = Router();

const Params = z.object({ address: z.string().regex(/^0x[a-fA-F0-9]{40}$/) });

router.get("/balance/:address", async (req, res) => {
  const parsed = Params.safeParse(req.params);
  if (!parsed.success)
    return res.status(400).json({ error: "Invalid address" });
  try {
    const result = await getEthBalance(parsed.data.address);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err?.message ?? "Failed to fetch balance" });
  }
});
