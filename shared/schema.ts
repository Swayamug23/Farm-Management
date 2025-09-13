import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, uuid, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const roleEnum = pgEnum('role', ['MANAGER', 'STAFF', 'VETERINARIAN']);
export const testTypeEnum = pgEnum('test_type', ['MILK', 'MEAT']);
export const testResultEnum = pgEnum('test_result', ['PASS', 'WARNING', 'FAIL']);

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

export const residueTests = pgTable("residue_tests", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  animalId: uuid("animal_id").notNull().references(() => animals.id),
  treatmentId: uuid("treatment_id").references(() => treatments.id),
  testType: testTypeEnum("test_type").notNull(),
  testDate: timestamp("test_date").notNull(),
  antibiotic: text("antibiotic").notNull(),
  detectedLevel: text("detected_level").notNull(), // Store as text to handle different units
  mrlLimit: text("mrl_limit").notNull(), // Store as text to handle different units
  result: testResultEnum("result").notNull(),
  testedById: uuid("tested_by_id").notNull().references(() => users.id),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const mrlStandards = pgTable("mrl_standards", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  antibiotic: text("antibiotic").notNull(),
  testType: testTypeEnum("test_type").notNull(),
  mrlLimit: text("mrl_limit").notNull(), // µg/kg or other units
  units: text("units").notNull().default("µg/kg"),
  regulatorySource: text("regulatory_source").notNull().default("FDA"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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

export const treatmentsRelations = relations(treatments, ({ one, many }) => ({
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
  residueTests: many(residueTests),
}));

export const residueTestsRelations = relations(residueTests, ({ one }) => ({
  animal: one(animals, {
    fields: [residueTests.animalId],
    references: [animals.id],
  }),
  treatment: one(treatments, {
    fields: [residueTests.treatmentId],
    references: [treatments.id],
  }),
  testedBy: one(users, {
    fields: [residueTests.testedById],
    references: [users.id],
  }),
}));

export const mrlStandardsRelations = relations(mrlStandards, ({ many }) => ({
  // No direct relations needed, used for reference data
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

export const insertResidueTestSchema = createInsertSchema(residueTests).omit({
  id: true,
  createdAt: true,
});

export const insertMrlStandardSchema = createInsertSchema(mrlStandards).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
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
export type ResidueTest = typeof residueTests.$inferSelect;
export type InsertResidueTest = z.infer<typeof insertResidueTestSchema>;
export type MrlStandard = typeof mrlStandards.$inferSelect;
export type InsertMrlStandard = z.infer<typeof insertMrlStandardSchema>;

// Extended types with relations
export type TreatmentWithRelations = Treatment & {
  animal: Animal;
  drug: Drug;
  administeredBy: User;
};

export type ResidueTestWithRelations = ResidueTest & {
  animal: Animal;
  treatment?: Treatment;
  testedBy: User;
};

export type AnimalWithTreatments = Animal & {
  treatments: TreatmentWithRelations[];
};
