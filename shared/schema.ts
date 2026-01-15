import { pgTable, text, serial, integer, boolean, timestamp, jsonb, doublePrecision } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";

// === TABLE DEFINITIONS ===

// Extend user profile data (linked to auth users)
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  bio: text("bio"),
  level: text("level", { enum: ["beginner", "intermediate", "advanced"] }).default("beginner"),
  skills: jsonb("skills").$type<string[]>().default([]), // e.g. ["muscle-up", "front-lever"]
  consistencyScore: integer("consistency_score").default(0),
  location: text("location"),
  instagram: text("instagram"),
});

export const workouts = pgTable("workouts", {
  id: serial("id").primaryKey(),
  hostId: text("host_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  date: timestamp("date").notNull(),
  locationName: text("location_name").notNull(),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  difficulty: text("difficulty", { enum: ["all_levels", "beginner", "intermediate", "advanced"] }).default("all_levels"),
  type: text("type", { enum: ["freestyle", "statics", "weighted", "endurance", "basics"] }).default("basics"),
  maxParticipants: integer("max_participants"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const participants = pgTable("participants", {
  id: serial("id").primaryKey(),
  workoutId: integer("workout_id").notNull().references(() => workouts.id),
  userId: text("user_id").notNull().references(() => users.id),
  status: text("status", { enum: ["joined", "waitlist", "cancelled"] }).default("joined"),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  content: text("content"),
  imageUrl: text("image_url"),
  type: text("type", { enum: ["workout_log", "update", "achievement"] }).default("update"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull().references(() => posts.id),
  userId: text("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const likes = pgTable("likes", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull().references(() => posts.id),
  userId: text("user_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const workoutsRelations = relations(workouts, ({ one, many }) => ({
  host: one(users, {
    fields: [workouts.hostId],
    references: [users.id],
  }),
  participants: many(participants),
}));

export const participantsRelations = relations(participants, ({ one }) => ({
  workout: one(workouts, {
    fields: [participants.workoutId],
    references: [workouts.id],
  }),
  user: one(users, {
    fields: [participants.userId],
    references: [users.id],
  }),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, {
    fields: [posts.userId],
    references: [users.id],
  }),
  comments: many(comments),
  likes: many(likes),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  post: one(posts, {
    fields: [comments.postId],
    references: [posts.id],
  }),
  author: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
}));

export const likesRelations = relations(likes, ({ one }) => ({
  post: one(posts, {
    fields: [likes.postId],
    references: [posts.id],
  }),
  user: one(users, {
    fields: [likes.userId],
    references: [users.id],
  }),
}));

// === SCHEMAS ===

export const insertProfileSchema = createInsertSchema(profiles).omit({ id: true, userId: true, consistencyScore: true });
export const insertWorkoutSchema = createInsertSchema(workouts).omit({ id: true, hostId: true, createdAt: true });
export const insertPostSchema = createInsertSchema(posts).omit({ id: true, userId: true, createdAt: true });
export const insertCommentSchema = createInsertSchema(comments).omit({ id: true, userId: true, createdAt: true });

// === TYPES ===
export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type Workout = typeof workouts.$inferSelect;
export type InsertWorkout = z.infer<typeof insertWorkoutSchema>;
export type Participant = typeof participants.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Comment = typeof comments.$inferSelect;
export type Like = typeof likes.$inferSelect;
