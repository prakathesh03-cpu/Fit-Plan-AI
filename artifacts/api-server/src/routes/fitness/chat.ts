import { Router } from "express";
import { db } from "@workspace/db";
import { plansTable, userProfilesTable } from "@workspace/db";
import { SendChatMessageBody } from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";
import { eq } from "drizzle-orm";

const router = Router();

router.post("/message", async (req, res) => {
  try {
    const body = SendChatMessageBody.parse(req.body);

    const profiles = await db.select().from(userProfilesTable).limit(1);
    const profile = profiles[0];

    let planContext = "";
    if (body.planId) {
      const plans = await db.select().from(plansTable).where(eq(plansTable.id, body.planId));
      if (plans.length > 0) {
        planContext = `\n\nCurrent plan context:\nGoal: ${plans[0].goal}\nWorkout Summary: ${plans[0].workoutPlan.slice(0, 500)}...`;
      }
    }

    const profileContext = profile
      ? `User profile: ${profile.age}y, ${profile.weightKg}kg, goal: ${profile.goal}, level: ${profile.activityLevel}, dietary: ${profile.dietaryRestrictions || "none"}`
      : "No profile set up yet.";

    const systemPrompt = `You are FitCoach AI, an adaptive personal fitness and nutrition coach. You give brief, practical, motivating advice. Keep responses concise (2-4 sentences max). Always be supportive, never judgmental. If someone says they're tired or missed a workout, acknowledge it and give them a realistic alternative.

${profileContext}${planContext}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 512,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: body.message },
      ],
    });

    const reply = response.choices[0]?.message?.content ?? "I'm here to help! Ask me anything about your fitness journey.";
    return res.json({ reply });
  } catch (err) {
    req.log.error({ err }, "Failed to send chat message");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
