import { Router } from "express";

const router = Router();

router.get("/", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    dbProvider: process.env.DB_PROVIDER || "postgres",
  });
});

export default router;
