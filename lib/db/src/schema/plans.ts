import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const plansTable = pgTable("plans", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  goal: text("goal").notNull(),
  weekNumber: integer("week_number").notNull().default(1),
  isActive: boolean("is_active").notNull().default(true),
  workoutPlan: text("workout_plan").notNull(),
  mealPlan: text("meal_plan").notNull(),
  tips: text("tips").notNull(),
  adaptationReason: text("adaptation_reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPlanSchema = createInsertSchema(plansTable).omit({
  id: true,
  createdAt: true,
});

export type InsertPlan = z.infer<typeof insertPlanSchema>;
export type Plan = typeof plansTable.$inferSelect;
