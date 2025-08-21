import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Warehouse storage hierarchy
export const racks = pgTable("racks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  barcode: varchar("barcode").notNull().unique(),
  capacity: integer("capacity").notNull().default(5), // number of shelves
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const shelves = pgTable("shelves", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rackId: varchar("rack_id").notNull().references(() => racks.id),
  name: varchar("name").notNull(),
  barcode: varchar("barcode").notNull().unique(),
  position: integer("position").notNull(), // 1, 2, 3, etc.
  capacity: integer("capacity").notNull().default(6), // number of boxes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const boxes = pgTable("boxes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shelfId: varchar("shelf_id").notNull().references(() => shelves.id),
  name: varchar("name").notNull(),
  barcode: varchar("barcode").notNull().unique(),
  position: integer("position").notNull(), // 1, 2, 3, etc.
  capacity: integer("capacity").notNull().default(50), // number of files
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const files = pgTable("files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  barcode: varchar("barcode").notNull().unique(),
  boxId: varchar("box_id").notNull().references(() => boxes.id),
  
  // Patient details
  patientName: varchar("patient_name").notNull(),
  patientAge: integer("patient_age").notNull(),
  hospitalName: varchar("hospital_name").notNull(),
  patientAddress: text("patient_address").notNull(),
  
  status: varchar("status").notNull().default("checked_in"), // "checked_in", "checked_out"
  checkedOutBy: varchar("checked_out_by"),
  checkedOutAt: timestamp("checked_out_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const fileHistory = pgTable("file_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fileId: varchar("file_id").notNull().references(() => files.id),
  action: varchar("action").notNull(), // "registered", "checked_out", "checked_in", "moved"
  previousLocation: varchar("previous_location"),
  newLocation: varchar("new_location"),
  performedBy: varchar("performed_by"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Relations
export const racksRelations = relations(racks, ({ many }) => ({
  shelves: many(shelves),
}));

export const shelvesRelations = relations(shelves, ({ one, many }) => ({
  rack: one(racks, {
    fields: [shelves.rackId],
    references: [racks.id],
  }),
  boxes: many(boxes),
}));

export const boxesRelations = relations(boxes, ({ one, many }) => ({
  shelf: one(shelves, {
    fields: [boxes.shelfId],
    references: [shelves.id],
  }),
  files: many(files),
}));

export const filesRelations = relations(files, ({ one, many }) => ({
  box: one(boxes, {
    fields: [files.boxId],
    references: [boxes.id],
  }),
  history: many(fileHistory),
}));

export const fileHistoryRelations = relations(fileHistory, ({ one }) => ({
  file: one(files, {
    fields: [fileHistory.fileId],
    references: [files.id],
  }),
}));

// Insert schemas
export const insertRackSchema = createInsertSchema(racks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertShelfSchema = createInsertSchema(shelves).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBoxSchema = createInsertSchema(boxes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFileSchema = createInsertSchema(files).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFileHistorySchema = createInsertSchema(fileHistory).omit({
  id: true,
  timestamp: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type InsertRack = z.infer<typeof insertRackSchema>;
export type Rack = typeof racks.$inferSelect;

export type InsertShelf = z.infer<typeof insertShelfSchema>;
export type Shelf = typeof shelves.$inferSelect;

export type InsertBox = z.infer<typeof insertBoxSchema>;
export type Box = typeof boxes.$inferSelect;

export type InsertFile = z.infer<typeof insertFileSchema>;
export type File = typeof files.$inferSelect;

export type InsertFileHistory = z.infer<typeof insertFileHistorySchema>;
export type FileHistory = typeof fileHistory.$inferSelect;

// Extended types for API responses
export type RackWithStats = Rack & {
  shelfCount: number;
  fileCount: number;
  utilization: number;
};

export type ShelfWithStats = Shelf & {
  boxCount: number;
  fileCount: number;
  utilization: number;
};

export type BoxWithStats = Box & {
  fileCount: number;
  utilization: number;
};

export type FileWithLocation = File & {
  rackName: string;
  shelfName: string;
  boxName: string;
  fullLocation: string;
  locationCode: string; // e.g., "RACK1SHELF2BOX5"
};
