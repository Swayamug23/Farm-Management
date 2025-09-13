import { users, animals, drugs, treatments, type User, type InsertUser, type Animal, type InsertAnimal, type Drug, type InsertDrug, type Treatment, type InsertTreatment, type TreatmentWithRelations, type AnimalWithTreatments } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Animal methods
  getAnimals(): Promise<Animal[]>;
  getAnimal(id: string): Promise<AnimalWithTreatments | undefined>;
  createAnimal(animal: InsertAnimal): Promise<Animal>;
  updateAnimal(id: string, animal: Partial<InsertAnimal>): Promise<Animal>;
  deleteAnimal(id: string): Promise<void>;

  // Drug methods
  getDrugs(): Promise<Drug[]>;
  getDrug(id: string): Promise<Drug | undefined>;
  createDrug(drug: InsertDrug): Promise<Drug>;
  updateDrug(id: string, drug: Partial<InsertDrug>): Promise<Drug>;
  deleteDrug(id: string): Promise<void>;

  // Treatment methods
  getTreatments(): Promise<TreatmentWithRelations[]>;
  getTreatment(id: string): Promise<TreatmentWithRelations | undefined>;
  createTreatment(treatment: InsertTreatment & { withdrawalEndDate: Date }): Promise<TreatmentWithRelations>;
  updateTreatment(id: string, treatment: Partial<InsertTreatment>): Promise<TreatmentWithRelations>;
  deleteTreatment(id: string): Promise<void>;

  // Stats methods
  getStats(): Promise<{
    totalAnimals: number;
    activeTreatments: number;
    withdrawalAlerts: number;
    complianceScore: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAnimals(): Promise<Animal[]> {
    return await db.select().from(animals).orderBy(desc(animals.createdAt));
  }

  async getAnimal(id: string): Promise<AnimalWithTreatments | undefined> {
    const animal = await db.query.animals.findFirst({
      where: eq(animals.id, id),
      with: {
        treatments: {
          with: {
            drug: true,
            administeredBy: true,
          },
          orderBy: desc(treatments.treatmentDate),
        },
      },
    });
    return animal as AnimalWithTreatments | undefined;
  }

  async createAnimal(insertAnimal: InsertAnimal): Promise<Animal> {
    const [animal] = await db
      .insert(animals)
      .values(insertAnimal)
      .returning();
    return animal;
  }

  async updateAnimal(id: string, updateAnimal: Partial<InsertAnimal>): Promise<Animal> {
    const [animal] = await db
      .update(animals)
      .set(updateAnimal)
      .where(eq(animals.id, id))
      .returning();
    return animal;
  }

  async deleteAnimal(id: string): Promise<void> {
    await db.delete(animals).where(eq(animals.id, id));
  }

  async getDrugs(): Promise<Drug[]> {
    return await db.select().from(drugs).orderBy(drugs.name);
  }

  async getDrug(id: string): Promise<Drug | undefined> {
    const [drug] = await db.select().from(drugs).where(eq(drugs.id, id));
    return drug || undefined;
  }

  async createDrug(insertDrug: InsertDrug): Promise<Drug> {
    const [drug] = await db
      .insert(drugs)
      .values(insertDrug)
      .returning();
    return drug;
  }

  async updateDrug(id: string, updateDrug: Partial<InsertDrug>): Promise<Drug> {
    const [drug] = await db
      .update(drugs)
      .set(updateDrug)
      .where(eq(drugs.id, id))
      .returning();
    return drug;
  }

  async deleteDrug(id: string): Promise<void> {
    await db.delete(drugs).where(eq(drugs.id, id));
  }

  async getTreatments(): Promise<TreatmentWithRelations[]> {
    const results = await db.query.treatments.findMany({
      with: {
        animal: true,
        drug: true,
        administeredBy: true,
      },
      orderBy: desc(treatments.treatmentDate),
    });
    return results as TreatmentWithRelations[];
  }

  async getTreatment(id: string): Promise<TreatmentWithRelations | undefined> {
    const treatment = await db.query.treatments.findFirst({
      where: eq(treatments.id, id),
      with: {
        animal: true,
        drug: true,
        administeredBy: true,
      },
    });
    return treatment as TreatmentWithRelations | undefined;
  }

  async createTreatment(insertTreatment: InsertTreatment & { withdrawalEndDate: Date }): Promise<TreatmentWithRelations> {
    const [treatment] = await db
      .insert(treatments)
      .values(insertTreatment)
      .returning();

    const treatmentWithRelations = await db.query.treatments.findFirst({
      where: eq(treatments.id, treatment.id),
      with: {
        animal: true,
        drug: true,
        administeredBy: true,
      },
    });

    return treatmentWithRelations as TreatmentWithRelations;
  }

  async updateTreatment(id: string, updateTreatment: Partial<InsertTreatment>): Promise<TreatmentWithRelations> {
    const [treatment] = await db
      .update(treatments)
      .set(updateTreatment)
      .where(eq(treatments.id, id))
      .returning();

    const treatmentWithRelations = await db.query.treatments.findFirst({
      where: eq(treatments.id, treatment.id),
      with: {
        animal: true,
        drug: true,
        administeredBy: true,
      },
    });

    return treatmentWithRelations as TreatmentWithRelations;
  }

  async deleteTreatment(id: string): Promise<void> {
    await db.delete(treatments).where(eq(treatments.id, id));
  }

  async getStats(): Promise<{
    totalAnimals: number;
    activeTreatments: number;
    withdrawalAlerts: number;
    complianceScore: number;
  }> {
    const totalAnimals = await db.select().from(animals);
    const allTreatments = await db.select().from(treatments);
    
    const now = new Date();
    const activeTreatments = allTreatments.filter(t => new Date(t.withdrawalEndDate) > now);
    const endingSoon = activeTreatments.filter(t => {
      const endDate = new Date(t.withdrawalEndDate);
      const hoursLeft = (endDate.getTime() - now.getTime()) / (1000 * 60 * 60);
      return hoursLeft <= 24;
    });

    return {
      totalAnimals: totalAnimals.length,
      activeTreatments: activeTreatments.length,
      withdrawalAlerts: endingSoon.length,
      complianceScore: 94, // This would be calculated based on actual compliance metrics
    };
  }
}

export const storage = new DatabaseStorage();
