import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { authStorage } from "./replit_integrations/auth/storage";
import { z } from "zod";
import { db } from "./db";
import { participants, likes } from "@shared/schema";
import { eq, and } from "drizzle-orm";

async function seedData() {
  const existingWorkouts = await storage.getWorkouts();
  if (existingWorkouts.length === 0) {
    console.log("Seeding data...");
    // Create a dummy host if none exists (though auth users are needed, so maybe we skip seeding user-dependent data if no users exist?
    // Or we create a dummy user via storage.upsertUser directly if possible).
    // Replit Auth uses external IDs, but we can insert a dummy one for testing.
    
    // Actually, seeding might be tricky without a valid user ID that corresponds to a real login, 
    // but for "public" data we can fake a host ID.
    // Let's create a seed user.
    const seedUserId = "seed-user-1";
    await authStorage.upsertUser({
      id: seedUserId,
      email: "cali_legend@example.com",
      firstName: "Cali",
      lastName: "Legend",
      profileImageUrl: "https://ui-avatars.com/api/?name=Cali+Legend"
    });
    
    await storage.createProfile({
      userId: seedUserId,
      bio: "Street workout enthusiast since 2015. Let's bar!",
      level: "advanced",
      skills: ["muscle-up", "human-flag"],
      location: "Venice Beach",
      consistencyScore: 100
    });

    await storage.createWorkout({
      hostId: seedUserId,
      title: "Morning Muscle-ups",
      description: "Working on explosive pull power. All levels welcome if you want to learn.",
      date: new Date(Date.now() + 86400000), // tomorrow
      locationName: "Central Park Calisthenics Park",
      latitude: 40.7829,
      longitude: -73.9654,
      difficulty: "intermediate",
      type: "freestyle",
      maxParticipants: 10
    });
    
    await storage.createWorkout({
      hostId: seedUserId,
      title: "Basics & Fundamentals",
      description: "Pushups, dips, pullups. High volume basics.",
      date: new Date(Date.now() + 172800000), // day after tomorrow
      locationName: "Venice Beach",
      latitude: 33.9850,
      longitude: -118.4695,
      difficulty: "beginner",
      type: "basics",
      maxParticipants: 20
    });
    
    await storage.createPost({
      userId: seedUserId,
      content: "Just unlocked the front lever! Consistency is key fam.",
      type: "achievement"
    });
    
    console.log("Seeding complete.");
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // Seed Data
  seedData().catch(console.error);

  // === PROFILES ===
  app.get(api.profiles.get.path, async (req, res) => {
    const userId = req.params.userId;
    const profile = await storage.getProfile(userId);
    const user = await storage.getUser(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user, profile: profile || null });
  });

  app.put(api.profiles.update.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.profiles.update.input.parse(req.body);
      const existing = await storage.getProfile(userId);
      let profile;
      if (existing) {
        profile = await storage.updateProfile(userId, input);
      } else {
        // Create if not exists (upsert logic basically)
        // We need mandatory fields? Schema allows defaults/nulls for most.
        // InsertProfile schema excludes userId, so we add it.
        profile = await storage.createProfile({ ...input, userId });
      }
      res.json(profile);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // === WORKOUTS ===
  app.get(api.workouts.list.path, async (req, res) => {
    const workouts = await storage.getWorkouts();
    res.json(workouts);
  });

  app.get(api.workouts.get.path, async (req, res) => {
    const workout = await storage.getWorkout(Number(req.params.id));
    if (!workout) return res.status(404).json({ message: "Workout not found" });
    
    const participants = await storage.getWorkoutParticipants(workout.id);
    const host = await storage.getUser(workout.hostId);
    
    res.json({ ...workout, host, participants });
  });

  app.post(api.workouts.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.workouts.create.input.parse(req.body);
      const workout = await storage.createWorkout({ ...input, hostId: req.user.claims.sub });
      res.status(201).json(workout);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to create workout" });
    }
  });

  app.post(api.workouts.join.path, isAuthenticated, async (req: any, res) => {
    const workoutId = Number(req.params.id);
    const userId = req.user.claims.sub;
    try {
      // Check if already joined
      const existing = await db.select().from(participants)
        .where(and(eq(participants.workoutId, workoutId), eq(participants.userId, userId)));
      
      if (existing.length > 0) {
        return res.status(400).json({ message: "Already joined" });
      }

      await storage.joinWorkout(workoutId, userId);
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ message: "Failed to join" });
    }
  });

  app.post(api.workouts.leave.path, isAuthenticated, async (req: any, res) => {
    const workoutId = Number(req.params.id);
    const userId = req.user.claims.sub;
    try {
      await db.delete(participants)
        .where(and(eq(participants.workoutId, workoutId), eq(participants.userId, userId)));
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ message: "Failed to leave" });
    }
  });

  // === POSTS ===
  app.get(api.posts.list.path, async (req, res) => {
    const posts = await storage.getPosts();
    res.json(posts);
  });

  app.post(api.posts.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.posts.create.input.parse(req.body);
      const post = await storage.createPost({ ...input, userId: req.user.claims.sub });
      res.status(201).json(post);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to create post" });
    }
  });

  app.post(api.posts.like.path, isAuthenticated, async (req: any, res) => {
    const postId = Number(req.params.id);
    const userId = req.user.claims.sub;
    
    const existing = await db.select().from(likes)
      .where(and(eq(likes.postId, postId), eq(likes.userId, userId)));

    if (existing.length > 0) {
      await db.delete(likes).where(and(eq(likes.postId, postId), eq(likes.userId, userId)));
      res.json({ liked: false });
    } else {
      await db.insert(likes).values({ postId, userId });
      res.json({ liked: true });
    }
  });

  app.post(api.posts.comment.path, isAuthenticated, async (req: any, res) => {
    try {
      const { content } = req.body;
      if (!content) return res.status(400).json({ message: "Content required" });
      const comment = await storage.addComment(Number(req.params.id), req.user.claims.sub, content);
      res.status(201).json(comment);
    } catch (e) {
      res.status(500).json({ message: "Failed to comment" });
    }
  });

  return httpServer;
}
