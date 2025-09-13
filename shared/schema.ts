import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, uuid, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const roleEnum = pgEnum('role', ['MANAGER', 'STAFF', 'VETERINARIAN']);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: roleEnum("role").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const animals = pgTable("animals", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  species: text("species").notNull(),
  breed: text("breed"),
  dateOfBirth: timestamp("date_of_birth"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const drugs = pgTable("drugs", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  milkWithdrawalHours: integer("milk_withdrawal_hours").default(0),
  meatWithdrawalDays: integer("meat_withdrawal_days").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const treatments = pgTable("treatments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  animalId: uuid("animal_id").notNull().references(() => animals.id),
  drugId: uuid("drug_id").notNull().references(() => drugs.id),
  administeredById: uuid("administered_by_id").notNull().references(() => users.id),
  diagnosis: text("diagnosis").notNull(),
  dosage: text("dosage").notNull(),
  treatmentDate: timestamp("treatment_date").defaultNow(),
  withdrawalEndDate: timestamp("withdrawal_end_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  treatments: many(treatments),
}));

export const animalsRelations = relations(animals, ({ many }) => ({
  treatments: many(treatments),
}));

export const drugsRelations = relations(drugs, ({ many }) => ({
  treatments: many(treatments),
}));

export const treatmentsRelations = relations(treatments, ({ one }) => ({
  animal: one(animals, {
    fields: [treatments.animalId],
    references: [animals.id],
  }),
  drug: one(drugs, {
    fields: [treatments.drugId],
    references: [drugs.id],
  }),
  administeredBy: one(users, {
    fields: [treatments.administeredById],
    references: [users.id],
  }),
}));

// Zod schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertAnimalSchema = createInsertSchema(animals).omit({
  id: true,
  createdAt: true,
});

export const insertDrugSchema = createInsertSchema(drugs).omit({
  id: true,
  createdAt: true,
});

export const insertTreatmentSchema = createInsertSchema(treatments).omit({
  id: true,
  createdAt: true,
  withdrawalEndDate: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Animal = typeof animals.$inferSelect;
export type InsertAnimal = z.infer<typeof insertAnimalSchema>;
export type Drug = typeof drugs.$inferSelect;
export type InsertDrug = z.infer<typeof insertDrugSchema>;
export type Treatment = typeof treatments.$inferSelect;
export type InsertTreatment = z.infer<typeof insertTreatmentSchema>;

// Extended types with relations
export type TreatmentWithRelations = Treatment & {
  animal: Animal;
  drug: Drug;
  administeredBy: User;
};

export type AnimalWithTreatments = Animal & {
  treatments: TreatmentWithRelations[];
};
