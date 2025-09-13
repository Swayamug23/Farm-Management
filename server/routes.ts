import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { hashPassword, comparePassword, signToken, requireAuth } from "./auth";
import { getAIRecommendations } from "./ai-service";
import { insertUserSchema, insertAnimalSchema, insertDrugSchema, insertTreatmentSchema, insertResidueTestSchema, insertMrlStandardSchema } from "@shared/schema";
import { ZodError } from "zod";

function handleError(res: Response, error: any) {
  if (error instanceof ZodError) {
    return res.status(400).json({ error: "Validation error", details: error.errors });
  }
  
  if (error.message === "Unauthorized") {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  if (error.message === "Forbidden") {
    return res.status(403).json({ error: "Forbidden" });
  }
  
  console.error("Server error:", error);
  res.status(500).json({ error: "Internal server error" });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(409).json({ error: "User already exists" });
      }
      
      // Hash password and create user
      const hashedPassword = await hashPassword(userData.password);
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });
      
      const token = signToken({ id: user.id, role: user.role });
      
      res.status(201).json({
        user: { id: user.id, email: user.email, role: user.role },
        token,
      });
    } catch (error) {
      handleError(res, error);
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const isValid = await comparePassword(password, user.password);
      if (!isValid) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const token = signToken({ id: user.id, role: user.role });
      
      res.json({
        user: { id: user.id, email: user.email, role: user.role },
        token,
      });
    } catch (error) {
      handleError(res, error);
    }
  });

  // Animal routes
  app.get("/api/animals", async (req: Request, res: Response) => {
    try {
      const animals = await storage.getAnimals();
      res.json(animals);
    } catch (error) {
      handleError(res, error);
    }
  });

  app.get("/api/animals/:id", async (req: Request, res: Response) => {
    try {
      const animal = await storage.getAnimal(req.params.id);
      if (!animal) {
        return res.status(404).json({ error: "Animal not found" });
      }
      res.json(animal);
    } catch (error) {
      handleError(res, error);
    }
  });

  app.post("/api/animals", async (req: Request, res: Response) => {
    try {
      await requireAuth(["MANAGER"])(req as any);
      const animalData = insertAnimalSchema.parse(req.body);
      const animal = await storage.createAnimal(animalData);
      res.status(201).json(animal);
    } catch (error) {
      handleError(res, error);
    }
  });

  app.put("/api/animals/:id", async (req: Request, res: Response) => {
    try {
      await requireAuth(["MANAGER"])(req as any);
      const animalData = insertAnimalSchema.partial().parse(req.body);
      const animal = await storage.updateAnimal(req.params.id, animalData);
      res.json(animal);
    } catch (error) {
      handleError(res, error);
    }
  });

  app.delete("/api/animals/:id", async (req: Request, res: Response) => {
    try {
      await requireAuth(["MANAGER"])(req as any);
      await storage.deleteAnimal(req.params.id);
      res.status(204).send();
    } catch (error) {
      handleError(res, error);
    }
  });

  // Drug routes
  app.get("/api/drugs", async (req: Request, res: Response) => {
    try {
      const drugs = await storage.getDrugs();
      res.json(drugs);
    } catch (error) {
      handleError(res, error);
    }
  });

  app.post("/api/drugs", async (req: Request, res: Response) => {
    try {
      await requireAuth(["MANAGER"])(req as any);
      const drugData = insertDrugSchema.parse(req.body);
      const drug = await storage.createDrug(drugData);
      res.status(201).json(drug);
    } catch (error) {
      handleError(res, error);
    }
  });

  // Treatment routes
  app.get("/api/treatments", async (req: Request, res: Response) => {
    try {
      const treatments = await storage.getTreatments();
      res.json(treatments);
    } catch (error) {
      handleError(res, error);
    }
  });

  app.post("/api/treatments", async (req: Request, res: Response) => {
    try {
      const user = await requireAuth(["STAFF", "VETERINARIAN", "MANAGER"])(req as any);
      const treatmentData = insertTreatmentSchema.parse(req.body);
      
      // Get drug to calculate withdrawal period
      const drug = await storage.getDrug(treatmentData.drugId);
      if (!drug) {
        return res.status(404).json({ error: "Drug not found" });
      }
      
      // Calculate withdrawal end date
      const treatmentDate = treatmentData.treatmentDate || new Date();
      const withdrawalEndDate = new Date(
        treatmentDate.getTime() + (drug.milkWithdrawalHours || 0) * 60 * 60 * 1000
      );
      
      const treatment = await storage.createTreatment({
        ...treatmentData,
        administeredById: user.id,
        treatmentDate,
        withdrawalEndDate,
      });
      
      res.status(201).json(treatment);
    } catch (error) {
      handleError(res, error);
    }
  });

  // Residue test routes
  app.get("/api/residue-tests", async (req: Request, res: Response) => {
    try {
      await requireAuth(["STAFF", "VETERINARIAN", "MANAGER"])(req as any);
      const residueTests = await storage.getResidueTests();
      res.json(residueTests);
    } catch (error) {
      handleError(res, error);
    }
  });

  app.get("/api/residue-tests/:id", async (req: Request, res: Response) => {
    try {
      await requireAuth(["STAFF", "VETERINARIAN", "MANAGER"])(req as any);
      const residueTest = await storage.getResidueTest(req.params.id);
      if (!residueTest) {
        return res.status(404).json({ error: "Residue test not found" });
      }
      res.json(residueTest);
    } catch (error) {
      handleError(res, error);
    }
  });

  app.post("/api/residue-tests", async (req: Request, res: Response) => {
    try {
      const user = await requireAuth(["STAFF", "VETERINARIAN", "MANAGER"])(req as any);
      const residueTestData = insertResidueTestSchema.parse(req.body);
      
      const residueTest = await storage.createResidueTest({
        ...residueTestData,
        testedById: user.id,
      });
      
      res.status(201).json(residueTest);
    } catch (error) {
      handleError(res, error);
    }
  });

  app.put("/api/residue-tests/:id", async (req: Request, res: Response) => {
    try {
      await requireAuth(["STAFF", "VETERINARIAN", "MANAGER"])(req as any);
      const residueTestData = insertResidueTestSchema.partial().parse(req.body);
      const residueTest = await storage.updateResidueTest(req.params.id, residueTestData);
      res.json(residueTest);
    } catch (error) {
      handleError(res, error);
    }
  });

  app.delete("/api/residue-tests/:id", async (req: Request, res: Response) => {
    try {
      await requireAuth(["MANAGER"])(req as any);
      await storage.deleteResidueTest(req.params.id);
      res.status(204).send();
    } catch (error) {
      handleError(res, error);
    }
  });

  // MRL standards routes
  app.get("/api/mrl-standards", async (req: Request, res: Response) => {
    try {
      await requireAuth(["STAFF", "VETERINARIAN", "MANAGER"])(req as any);
      const mrlStandards = await storage.getMrlStandards();
      res.json(mrlStandards);
    } catch (error) {
      handleError(res, error);
    }
  });

  app.post("/api/mrl-standards", async (req: Request, res: Response) => {
    try {
      await requireAuth(["MANAGER"])(req as any);
      const mrlStandardData = insertMrlStandardSchema.parse(req.body);
      const mrlStandard = await storage.createMrlStandard(mrlStandardData);
      res.status(201).json(mrlStandard);
    } catch (error) {
      handleError(res, error);
    }
  });

  app.put("/api/mrl-standards/:id", async (req: Request, res: Response) => {
    try {
      await requireAuth(["MANAGER"])(req as any);
      const mrlStandardData = insertMrlStandardSchema.partial().parse(req.body);
      const mrlStandard = await storage.updateMrlStandard(req.params.id, mrlStandardData);
      res.json(mrlStandard);
    } catch (error) {
      handleError(res, error);
    }
  });

  app.delete("/api/mrl-standards/:id", async (req: Request, res: Response) => {
    try {
      await requireAuth(["MANAGER"])(req as any);
      await storage.deleteMrlStandard(req.params.id);
      res.status(204).send();
    } catch (error) {
      handleError(res, error);
    }
  });

  // Stats route
  app.get("/api/stats", async (req: Request, res: Response) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      handleError(res, error);
    }
  });

  // Residue stats route
  app.get("/api/residue-stats", async (req: Request, res: Response) => {
    try {
      await requireAuth(["STAFF", "VETERINARIAN", "MANAGER"])(req as any);
      const residueStats = await storage.getResidueStats();
      res.json(residueStats);
    } catch (error) {
      handleError(res, error);
    }
  });

  // AI recommendations route
  app.post("/api/ai/recommend", async (req: Request, res: Response) => {
    try {
      const { diagnosis, animalSpecies } = req.body;
      const recommendations = getAIRecommendations({ diagnosis, animalSpecies });
      res.json(recommendations);
    } catch (error) {
      handleError(res, error);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
