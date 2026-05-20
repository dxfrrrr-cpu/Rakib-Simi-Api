import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const simiResponsesTable = pgTable("simi_responses", {
  id: serial("id").primaryKey(),
  trigger: text("trigger").notNull(),
  responses: text("responses").array().notNull().default([]),
  userID: text("user_id").notNull(),
  userName: text("user_name").notNull().default("Unknown"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const teacherStatsTable = pgTable("teacher_stats", {
  id: serial("id").primaryKey(),
  userID: text("user_id").notNull().unique(),
  userName: text("user_name").notNull().default("Unknown"),
  teachCount: integer("teach_count").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSimiResponseSchema = createInsertSchema(simiResponsesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSimiResponse = z.infer<typeof insertSimiResponseSchema>;
export type SimiResponse = typeof simiResponsesTable.$inferSelect;

export const insertTeacherStatSchema = createInsertSchema(teacherStatsTable).omit({ id: true, updatedAt: true });
export type InsertTeacherStat = z.infer<typeof insertTeacherStatSchema>;
export type TeacherStat = typeof teacherStatsTable.$inferSelect;
