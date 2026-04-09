import { pgTable, serial, integer, real, boolean, text, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const checkinsTable = pgTable("checkins", {
  id: serial("id").primaryKey(),
  planId: integer("plan_id"),
  date: date("date").notNull(),
  didWorkout: boolean("did_workout").notNull(),
  sleepHours: real("sleep_hours").notNull(),
  mood: text("mood").notNull(),
  timeAvailableMinutes: integer("time_available_minutes").notNull(),
  notes: text("notes"),
  consistencyScore: real("consistency_score"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCheckinSchema = createInsertSchema(checkinsTable).omit({
  id: true,
  createdAt: true,
});

export type InsertCheckin = z.infer<typeof insertCheckinSchema>;
export type Checkin = typeof checkinsTable.$inferSelect;
