import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCarPostSchema, insertUserSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import { z } from "zod";

// Configure multer for image uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
    },
  }),
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(validatedData);
      res.status(201).json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/users/generate-id", async (req, res) => {
    try {
      const userId = storage.generateUserId();
      res.json({ userId });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Car post routes
  app.get("/api/car-posts", async (req, res) => {
    try {
      const { status, brand, model, userId } = req.query;
      
      if (userId) {
        const posts = await storage.getCarPostsByUser(userId as string);
        return res.json(posts);
      }
      
      if (brand || model) {
        const posts = await storage.searchCarPosts(
          brand as string, 
          model as string
        );
        return res.json(posts);
      }
      
      if (status === "active") {
        const posts = await storage.getActiveCarPosts();
        return res.json(posts);
      }
      
      const posts = await storage.getAllCarPosts();
      res.json(posts);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/car-posts/:id", async (req, res) => {
    try {
      const post = await storage.getCarPost(req.params.id);
      if (!post) {
        return res.status(404).json({ message: "Car post not found" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/car-posts", async (req, res) => {
    try {
      const { userId, ...postData } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }
      
      // Validate user exists
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const validatedData = insertCarPostSchema.parse(postData);
      const post = await storage.createCarPost(userId, validatedData);
      res.status(201).json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/car-posts/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      
      if (!["pending_payment", "active", "sold"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const post = await storage.updateCarPostStatus(req.params.id, status);
      if (!post) {
        return res.status(404).json({ message: "Car post not found" });
      }
      
      res.json(post);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Image upload route
  app.post("/api/upload", upload.single("image"), (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }
      
      const imageUrl = `/uploads/${req.file.filename}`;
      res.json({ imageUrl });
    } catch (error) {
      res.status(500).json({ message: "Image upload failed" });
    }
  });

  // Serve uploaded images
  app.use("/uploads", (req, res, next) => {
    // In a real app, you'd serve from a proper file server or CDN
    // For now, we'll just return a placeholder
    res.status(404).json({ message: "Image not found" });
  });

  const httpServer = createServer(app);
  return httpServer;
}
