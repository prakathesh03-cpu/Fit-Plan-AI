import { Router } from "express";
import { db } from "@workspace/db";
import { checkinsTable, plansTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router = Router();

router.get("/summary", async (req, res) => {
  try {
    const checkins = await db.select().from(checkinsTable).orderBy(desc(checkinsTable.createdAt));
    const plans = await db.select().from(plansTable);

    const totalCheckins = checkins.length;
    const workoutsCompleted = checkins.filter((c) => c.didWorkout).length;
    const totalPlansGenerated = plans.length;

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    const sortedByDate = [...checkins].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    for (let i = 0; i < sortedByDate.length; i++) {
      if (sortedByDate[i].didWorkout) {
        tempStreak++;
        if (i === 0 || i < 3) currentStreak = tempStreak;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        if (i < 3) currentStreak = 0;
        tempStreak = 0;
      }
    }

    const avgSleep =
      checkins.length > 0
        ? checkins.reduce((sum, c) => sum + c.sleepHours, 0) / checkins.length
        : 0;

    const moodCounts = checkins.reduce(
      (acc, c) => {
        acc[c.mood] = (acc[c.mood] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const averageMood =
      checkins.length > 0
        ? Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "medium"
        : "medium";

    const consistencyScore =
      totalCheckins > 0 ? Math.round((workoutsCompleted / totalCheckins) * 100) : 0;

    return res.json({
      totalCheckins,
      workoutsCompleted,
      currentStreak,
      longestStreak,
      consistencyScore,
      averageSleepHours: Math.round(avgSleep * 10) / 10,
      averageMood,
      totalPlansGenerated,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get stats summary");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
