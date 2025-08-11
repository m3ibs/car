import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, numeric, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  joinDate: timestamp("join_date").defaultNow(),
  postsCount: numeric("posts_count").default("0"),
  soldCount: numeric("sold_count").default("0"),
});

export const carPosts = pgTable("car_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  carType: text("car_type").notNull(), // sedan, hatchback, suv, truck, coupe, wagon
  carBrand: text("car_brand").notNull(),
  carModel: text("car_model").notNull(),
  year: numeric("year").notNull(),
  currency: text("currency").notNull(), // usd, sdg
  priceRange: text("price_range").notNull(),
  images: jsonb("images").$type<string[]>().default([]),
  status: text("status").notNull().default("pending_payment"), // pending_payment, active, sold
  createdAt: timestamp("created_at").defaultNow(),
  soldAt: timestamp("sold_at"),
  commissionAmount: numeric("commission_amount").notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  joinDate: true,
  postsCount: true,
  soldCount: true,
});

export const insertCarPostSchema = createInsertSchema(carPosts).omit({
  id: true,
  userId: true,
  status: true,
  createdAt: true,
  soldAt: true,
  commissionAmount: true,
}).extend({
  images: z.array(z.string()).min(1, "At least one image is required"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertCarPost = z.infer<typeof insertCarPostSchema>;
export type CarPost = typeof carPosts.$inferSelect;
