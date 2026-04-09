import { Router } from "express";
import { db } from "@workspace/db";
import { userProfilesTable } from "@workspace/db";
import { CreateOrUpdateUserProfileBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/profile", async (req, res) => {
  try {
    const profiles = await db.select().from(userProfilesTable).limit(1);
    if (profiles.length === 0) {
      return res.status(404).json({ error: "Profile not found" });
    }
    return res.json(profiles[0]);
  } catch (err) {
    req.log.error({ err }, "Failed to get user profile");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/profile", async (req, res) => {
  try {
    const body = CreateOrUpdateUserProfileBody.parse(req.body);
    const now = new Date();

    const profiles = await db.select().from(userProfilesTable).limit(1);

    if (profiles.length > 0) {
      const [updated] = await db
        .update(userProfilesTable)
        .set({ ...body, updatedAt: now })
        .where(eq(userProfilesTable.id, profiles[0].id))
        .returning();
      return res.json(updated);
    } else {
      const [created] = await db
        .insert(userProfilesTable)
        .values({ ...body, createdAt: now, updatedAt: now })
        .returning();
      return res.json(created);
    }
  } catch (err) {
    req.log.error({ err }, "Failed to upsert user profile");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
