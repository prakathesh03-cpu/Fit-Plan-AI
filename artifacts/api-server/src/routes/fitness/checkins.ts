import { Router } from "express";
import { db } from "@workspace/db";
import { checkinsTable } from "@workspace/db";
import { CreateCheckinBody } from "@workspace/api-zod";
import { desc, eq, and, gte, sql } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const checkins = await db.select().from(checkinsTable).orderBy(desc(checkinsTable.createdAt));
    return res.json(checkins);
  } catch (err) {
    req.log.error({ err }, "Failed to list check-ins");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/today", async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const checkins = await db
      .select()
      .from(checkinsTable)
      .where(eq(checkinsTable.date, today))
      .limit(1);

    if (checkins.length === 0) {
      return res.status(404).json({ error: "No check-in today" });
    }
    return res.json(checkins[0]);
  } catch (err) {
    req.log.error({ err }, "Failed to get today check-in");
    return res.status(500).json({ error: "Internal server error" });
  }
});

function calculateConsistencyScore(checkins: typeof checkinsTable.$inferSelect[]): number {
  if (checkins.length === 0) return 0;
  const recentCheckins = checkins.slice(0, 7);
  let score = 0;
  for (const c of recentCheckins) {
    if (c.didWorkout) score += 10;
    if (c.sleepHours >= 7) score += 5;
    if (c.mood === "high") score += 5;
    else if (c.mood === "medium") score += 3;
  }
  return Math.min(100, Math.round((score / (recentCheckins.length * 20)) * 100));
}

router.post("/", async (req, res) => {
  try {
    const body = CreateCheckinBody.parse(req.body);
    const today = body.date ?? new Date().toISOString().split("T")[0];

    const allCheckins = await db.select().from(checkinsTable).orderBy(desc(checkinsTable.createdAt));
    const score = calculateConsistencyScore(allCheckins);

    const existing = await db
      .select()
      .from(checkinsTable)
      .where(eq(checkinsTable.date, today))
      .limit(1);

    let checkin;
    if (existing.length > 0) {
      const [updated] = await db
        .update(checkinsTable)
        .set({
          ...body,
          date: today,
          consistencyScore: score,
        })
        .where(eq(checkinsTable.id, existing[0].id))
        .returning();
      checkin = updated;
    } else {
      const [created] = await db
        .insert(checkinsTable)
        .values({
          ...body,
          date: today,
          consistencyScore: score,
        })
        .returning();
      checkin = created;
    }

    return res.json(checkin);
  } catch (err) {
    req.log.error({ err }, "Failed to create check-in");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
