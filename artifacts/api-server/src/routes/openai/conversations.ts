import { Router } from "express";
import { db } from "@workspace/db";
import { conversations, messages } from "@workspace/db";
import {
  CreateOpenaiConversationBody,
  SendOpenaiMessageBody,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";
import { eq, asc } from "drizzle-orm";
import { userProfilesTable, plansTable } from "@workspace/db";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const convList = await db.select().from(conversations);
    return res.json(convList);
  } catch (err) {
    req.log.error({ err }, "Failed to list conversations");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = CreateOpenaiConversationBody.parse(req.body);
    const [conv] = await db.insert(conversations).values({ title: body.title }).returning();
    return res.json(conv);
  } catch (err) {
    req.log.error({ err }, "Failed to create conversation");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const convList = await db.select().from(conversations).where(eq(conversations.id, id));
    if (convList.length === 0) return res.status(404).json({ error: "Conversation not found" });

    const msgs = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(asc(messages.createdAt));

    return res.json({ ...convList[0], messages: msgs });
  } catch (err) {
    req.log.error({ err }, "Failed to get conversation");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/messages", async (req, res) => {
  try {
    const { id } = req.params;
    const body = SendOpenaiMessageBody.parse(req.body);

    const convList = await db.select().from(conversations).where(eq(conversations.id, id));
    if (convList.length === 0) return res.status(404).json({ error: "Conversation not found" });

    const profiles = await db.select().from(userProfilesTable).limit(1);
    const profile = profiles[0];
    const activePlans = await db
      .select()
      .from(plansTable)
      .where(eq(plansTable.isActive, true))
      .limit(1);
    const activePlan = activePlans[0];

    const systemPrompt = `You are FitCoach AI, an adaptive and motivating personal fitness and nutrition coach. You give practical, science-backed advice tailored to the user's profile. Be warm, encouraging, and direct. Keep responses helpful but concise.
${profile ? `\nUser: ${profile.age}y, ${profile.weightKg}kg, ${profile.heightCm}cm, ${profile.gender}, goal: ${profile.goal}, level: ${profile.activityLevel}, diet: ${profile.dietaryRestrictions || "no restrictions"}` : ""}
${activePlan ? `\nCurrent plan goal: ${activePlan.goal}` : ""}

If someone says they're tired, skipped a workout, or had a bad day — acknowledge it compassionately and offer a lighter alternative. Never shame them.`;

    const historyMsgs = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(asc(messages.createdAt));

    const chatMessages = [
      { role: "system" as const, content: systemPrompt },
      ...historyMsgs.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user" as const, content: body.content },
    ];

    await db.insert(messages).values({
      conversationId: id,
      role: "user",
      content: body.content,
    });

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    let fullResponse = "";

    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: chatMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    await db.insert(messages).values({
      conversationId: id,
      role: "assistant",
      content: fullResponse,
    });

    await db
      .update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, id));

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "Failed to send openai message");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
