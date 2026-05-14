import { Router } from "express";
import { db } from "@workspace/db";
import { smsLogsTable } from "@workspace/db/schema";
import { desc } from "drizzle-orm";
import { authMiddleware } from "../middleware/auth";

const router = Router();
router.use(authMiddleware);

router.get("/sms-logs", async (_req, res) => {
  try {
    const logs = await db
      .select()
      .from(smsLogsTable)
      .orderBy(desc(smsLogsTable.criadoEm))
      .limit(200);
    res.json(logs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao listar logs de SMS" });
  }
});

export default router;
