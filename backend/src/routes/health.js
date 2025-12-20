import { Router } from "express";
import { healthCheck } from "../db.js";

const router = Router();

router.get("/health", async (req, res) => {
  try {
    const dbOk = await healthCheck();
    res.json({ status: "ok", db: dbOk ? "up" : "down" });
  } catch (error) {
    res.status(500).json({ status: "error", db: "down" });
  }
});

export default router;
