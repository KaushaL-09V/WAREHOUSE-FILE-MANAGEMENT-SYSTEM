import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";
import { insertRackSchema, insertShelfSchema, insertBoxSchema, insertFileSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Rack routes
  app.get("/api/racks", isAuthenticated, async (req, res) => {
    try {
      const racks = await storage.getRacks();
      res.json(racks);
    } catch (error) {
      console.error("Error fetching racks:", error);
      res.status(500).json({ message: "Failed to fetch racks" });
    }
  });

  app.post("/api/racks", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertRackSchema.parse(req.body);
      const rack = await storage.createRack(validatedData);
      res.json(rack);
    } catch (error) {
      console.error("Error creating rack:", error);
      res.status(400).json({ message: "Failed to create rack" });
    }
  });

  app.get("/api/racks/:id", isAuthenticated, async (req, res) => {
    try {
      const rack = await storage.getRackById(req.params.id);
      if (!rack) {
        return res.status(404).json({ message: "Rack not found" });
      }
      res.json(rack);
    } catch (error) {
      console.error("Error fetching rack:", error);
      res.status(500).json({ message: "Failed to fetch rack" });
    }
  });

  // Shelf routes
  app.get("/api/racks/:rackId/shelves", isAuthenticated, async (req, res) => {
    try {
      const shelves = await storage.getShelvesByRackId(req.params.rackId);
      res.json(shelves);
    } catch (error) {
      console.error("Error fetching shelves:", error);
      res.status(500).json({ message: "Failed to fetch shelves" });
    }
  });

  app.post("/api/shelves", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertShelfSchema.parse(req.body);
      const shelf = await storage.createShelf(validatedData);
      res.json(shelf);
    } catch (error) {
      console.error("Error creating shelf:", error);
      res.status(400).json({ message: "Failed to create shelf" });
    }
  });

  // Box routes
  app.get("/api/shelves/:shelfId/boxes", isAuthenticated, async (req, res) => {
    try {
      const boxes = await storage.getBoxesByShelfId(req.params.shelfId);
      res.json(boxes);
    } catch (error) {
      console.error("Error fetching boxes:", error);
      res.status(500).json({ message: "Failed to fetch boxes" });
    }
  });

  app.post("/api/boxes", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertBoxSchema.parse(req.body);
      const box = await storage.createBox(validatedData);
      res.json(box);
    } catch (error) {
      console.error("Error creating box:", error);
      res.status(400).json({ message: "Failed to create box" });
    }
  });

  // File routes
  app.get("/api/files", isAuthenticated, async (req, res) => {
    try {
      const files = await storage.getFiles();
      res.json(files);
    } catch (error) {
      console.error("Error fetching files:", error);
      res.status(500).json({ message: "Failed to fetch files" });
    }
  });

  app.post("/api/files", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertFileSchema.parse(req.body);
      const file = await storage.createFile(validatedData);
      res.json(file);
    } catch (error) {
      console.error("Error creating file:", error);
      res.status(400).json({ message: "Failed to create file" });
    }
  });

  app.get("/api/files/barcode/:barcode", isAuthenticated, async (req, res) => {
    try {
      const file = await storage.getFileByBarcode(req.params.barcode);
      if (!file) {
        return res.status(404).json({ message: "File not found" });
      }
      res.json(file);
    } catch (error) {
      console.error("Error fetching file by barcode:", error);
      res.status(500).json({ message: "Failed to fetch file" });
    }
  });

  app.post("/api/files/:id/checkout", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const checkedOutBy = user?.email || user?.firstName || "Unknown User";
      
      const file = await storage.checkOutFile(req.params.id, checkedOutBy);
      res.json(file);
    } catch (error) {
      console.error("Error checking out file:", error);
      res.status(500).json({ message: "Failed to check out file" });
    }
  });

  app.post("/api/files/:id/checkin", isAuthenticated, async (req, res) => {
    try {
      const file = await storage.checkInFile(req.params.id);
      res.json(file);
    } catch (error) {
      console.error("Error checking in file:", error);
      res.status(500).json({ message: "Failed to check in file" });
    }
  });

  app.delete("/api/files/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteFile(req.params.id);
      res.json({ message: "File deleted successfully" });
    } catch (error) {
      console.error("Error deleting file:", error);
      res.status(500).json({ message: "Failed to delete file" });
    }
  });

  // Statistics routes
  app.get("/api/stats", isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getStorageStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  app.get("/api/activity", isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const activity = await storage.getRecentActivity(limit);
      res.json(activity);
    } catch (error) {
      console.error("Error fetching recent activity:", error);
      res.status(500).json({ message: "Failed to fetch recent activity" });
    }
  });

  // Barcode generation route
  app.post("/api/barcode/generate", isAuthenticated, async (req, res) => {
    try {
      const { rackBarcode, shelfPosition, boxPosition } = req.body;
      const barcode = storage.generateBarcode(rackBarcode, shelfPosition, boxPosition);
      res.json({ barcode });
    } catch (error) {
      console.error("Error generating barcode:", error);
      res.status(500).json({ message: "Failed to generate barcode" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
