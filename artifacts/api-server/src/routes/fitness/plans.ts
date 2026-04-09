import { Router } from "express";
import { db } from "@workspace/db";
import { plansTable, userProfilesTable, checkinsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const plans = await db.select().from(plansTable).orderBy(desc(plansTable.createdAt));
    return res.json(plans);
  } catch (err) {
    req.log.error({ err }, "Failed to list plans");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/active", async (req, res) => {
  try {
    const plans = await db
      .select()
      .from(plansTable)
      .where(eq(plansTable.isActive, true))
      .orderBy(desc(plansTable.createdAt))
      .limit(1);

    if (plans.length === 0) {
      return res.status(404).json({ error: "No active plan" });
    }
    return res.json(plans[0]);
  } catch (err) {
    req.log.error({ err }, "Failed to get active plan");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:planId", async (req, res) => {
  try {
    const planId = parseInt(req.params.planId, 10);
    if (isNaN(planId)) return res.status(400).json({ error: "Invalid plan id" });

    const plans = await db.select().from(plansTable).where(eq(plansTable.id, planId));
    if (plans.length === 0) return res.status(404).json({ error: "Plan not found" });
    return res.json(plans[0]);
  } catch (err) {
    req.log.error({ err }, "Failed to get plan");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const profiles = await db.select().from(userProfilesTable).limit(1);
    if (profiles.length === 0) {
      return res.status(400).json({ error: "User profile required before generating a plan" });
    }
    const profile = profiles[0];

    const { adaptFromCheckinId } = req.body ?? {};
    let adaptationContext = "";
    let adaptationReason = "";

    if (adaptFromCheckinId) {
      const checkins = await db
        .select()
        .from(checkinsTable)
        .where(eq(checkinsTable.id, adaptFromCheckinId));
      if (checkins.length > 0) {
        const checkin = checkins[0];
        adaptationContext = `
Recent check-in data to adapt from:
- Did workout yesterday: ${checkin.didWorkout ? "Yes" : "No"}
- Sleep hours: ${checkin.sleepHours}
- Mood: ${checkin.mood}
- Available time yesterday: ${checkin.timeAvailableMinutes} minutes
- Notes: ${checkin.notes || "none"}

Based on this data, adapt the plan accordingly. If the user had low sleep or low mood, reduce intensity and make meals simpler. If they've been consistent, increase difficulty slightly.`;
        adaptationReason = `Adapted based on check-in: ${checkin.sleepHours}h sleep, mood: ${checkin.mood}, workout: ${checkin.didWorkout ? "done" : "skipped"}`;
      }
    }

    const existingPlans = await db.select().from(plansTable);
    const weekNumber = existingPlans.length + 1;

    const prompt = `You are an expert fitness and nutrition coach. Create a personalized 7-day workout and meal plan.

User Profile:
- Age: ${profile.age} years
- Weight: ${profile.weightKg} kg
- Height: ${profile.heightCm} cm
- Gender: ${profile.gender}
- Goal: ${profile.goal.replace("_", " ")}
- Activity Level: ${profile.activityLevel}
- Dietary Restrictions: ${profile.dietaryRestrictions || "none"}
- Daily Budget: ${profile.budgetPerDay ? `$${profile.budgetPerDay}` : "flexible"}
- Available Time Per Day: ${profile.availableTimeMinutes || 60} minutes
${adaptationContext}

Respond in JSON format with these three keys:
{
  "workoutPlan": "A detailed 7-day workout plan in markdown. Include day-by-day breakdown with specific exercises, sets, reps, and rest times. Make it specific and actionable.",
  "mealPlan": "A practical 7-day meal plan in markdown. Include breakfast, lunch, dinner and snacks for each day. Focus on real foods that match the dietary restrictions and budget. Include rough calorie counts.",
  "tips": "3-5 personalized tips for success in markdown bullet points based on their specific goal and profile."
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content ?? "{}";
    let parsed: { workoutPlan?: string; mealPlan?: string; tips?: string };
    try {
      parsed = JSON.parse(content);
    } catch {
      parsed = { workoutPlan: content, mealPlan: "", tips: "" };
    }

    await db.update(plansTable).set({ isActive: false });

    const goalLabels: Record<string, string> = {
      fat_loss: "Fat Loss",
      muscle_gain: "Muscle Gain",
      endurance: "Endurance",
      general_fitness: "General Fitness",
      maintain: "Maintenance",
    };

    const [newPlan] = await db
      .insert(plansTable)
      .values({
        title: `Week ${weekNumber} ${goalLabels[profile.goal] || profile.goal} Plan`,
        goal: profile.goal,
        weekNumber,
        isActive: true,
        workoutPlan: parsed.workoutPlan || "Plan not generated",
        mealPlan: parsed.mealPlan || "Plan not generated",
        tips: parsed.tips || "Stay consistent!",
        adaptationReason: adaptationReason || null,
      })
      .returning();

    return res.json(newPlan);
  } catch (err) {
    req.log.error({ err }, "Failed to generate plan");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
