import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { db } from "./db";
import { reports, teamMembers, complaints } from "@shared/schema";

interface BulkImportItem {
  type: "manhole" | "drain";
  latitude: number;
  longitude: number;
  address: string;
  description?: string;
  severity?: "low" | "medium" | "high" | "critical";
  photoUrl?: string;
  area?: string;
}

interface BulkImportRequest {
  items: BulkImportItem[];
  importedBy: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/reports/bulk-import", async (req: Request, res: Response) => {
    try {
      const { items, importedBy } = req.body as BulkImportRequest;

      if (!items || !Array.isArray(items)) {
        return res.status(400).json({ error: "Items array is required" });
      }

      if (items.length > 1000) {
        return res.status(400).json({ error: "Maximum 1000 items per batch. Use multiple requests for larger imports." });
      }

      const reportsToInsert = items.map((item) => ({
        type: item.type || "manhole",
        status: "reported",
        latitude: item.latitude,
        longitude: item.longitude,
        address: item.address || "Unknown Location",
        description: item.description || "Imported manhole location",
        photos: item.photoUrl ? [item.photoUrl] : [],
        severity: item.severity || "medium",
        reporterName: importedBy || "Bulk Import",
        reporterId: "bulk_import",
        verificationCount: 0,
        importedFrom: "bulk_import",
        area: item.area,
      }));

      const insertedReports = await db.insert(reports).values(reportsToInsert).returning();

      res.json({
        success: true,
        message: `Successfully imported ${insertedReports.length} locations to database`,
        count: insertedReports.length,
      });
    } catch (error) {
      console.error("Bulk import error:", error);
      res.status(500).json({ error: "Failed to import locations" });
    }
  });

  app.get("/api/reports", async (req: Request, res: Response) => {
    try {
      const allReports = await db.select().from(reports);
      res.json(allReports);
    } catch (error) {
      console.error("Error fetching reports:", error);
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });

  app.get("/api/team", async (req: Request, res: Response) => {
    try {
      const allMembers = await db.select().from(teamMembers);
      res.json(allMembers);
    } catch (error) {
      console.error("Error fetching team:", error);
      res.status(500).json({ error: "Failed to fetch team members" });
    }
  });

  app.get("/api/health", (req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);

  return httpServer;
}
