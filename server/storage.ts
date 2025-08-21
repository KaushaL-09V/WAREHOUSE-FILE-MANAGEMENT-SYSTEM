import {
  users,
  racks,
  shelves,
  boxes,
  files,
  fileHistory,
  type User,
  type UpsertUser,
  type Rack,
  type InsertRack,
  type RackWithStats,
  type Shelf,
  type InsertShelf,
  type ShelfWithStats,
  type Box,
  type InsertBox,
  type BoxWithStats,
  type File,
  type InsertFile,
  type FileWithLocation,
  type InsertFileHistory,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, sql, desc } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Rack operations
  createRack(rack: InsertRack): Promise<Rack>;
  getRacks(): Promise<RackWithStats[]>;
  getRackById(id: string): Promise<Rack | undefined>;
  updateRack(id: string, rack: Partial<InsertRack>): Promise<Rack>;
  deleteRack(id: string): Promise<void>;
  
  // Shelf operations
  createShelf(shelf: InsertShelf): Promise<Shelf>;
  getShelvesByRackId(rackId: string): Promise<ShelfWithStats[]>;
  getShelfById(id: string): Promise<Shelf | undefined>;
  updateShelf(id: string, shelf: Partial<InsertShelf>): Promise<Shelf>;
  deleteShelf(id: string): Promise<void>;
  
  // Box operations
  createBox(box: InsertBox): Promise<Box>;
  getBoxesByShelfId(shelfId: string): Promise<BoxWithStats[]>;
  getBoxById(id: string): Promise<Box | undefined>;
  updateBox(id: string, box: Partial<InsertBox>): Promise<Box>;
  deleteBox(id: string): Promise<void>;
  
  // File operations
  createFile(file: InsertFile): Promise<File>;
  getFiles(): Promise<FileWithLocation[]>;
  getFilesByBoxId(boxId: string): Promise<File[]>;
  getFileById(id: string): Promise<File | undefined>;
  getFileByBarcode(barcode: string): Promise<FileWithLocation | undefined>;
  updateFile(id: string, file: Partial<InsertFile>): Promise<File>;
  deleteFile(id: string): Promise<void>;
  checkOutFile(fileId: string, checkedOutBy: string): Promise<File>;
  checkInFile(fileId: string): Promise<File>;
  
  // File history operations
  addFileHistory(history: InsertFileHistory): Promise<void>;
  getFileHistory(fileId: string): Promise<any[]>;
  getRecentActivity(limit?: number): Promise<any[]>;
  
  // Statistics
  getStorageStats(): Promise<{
    totalFiles: number;
    activeRacks: number;
    totalCapacity: number;
    usedCapacity: number;
    utilization: number;
    recentScans: number;
  }>;
  
  // Barcode generation
  generateBarcode(rackBarcode: string, shelfPosition: number, boxPosition: number): string;
  isFileLocationAvailable(boxId: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Rack operations
  async createRack(rack: InsertRack): Promise<Rack> {
    const [newRack] = await db.insert(racks).values(rack).returning();
    
    // Create default shelves for the rack
    for (let i = 1; i <= (rack.capacity || 5); i++) {
      const shelf = await this.createShelf({
        rackId: newRack.id,
        name: `SHELF-${i}`,
        barcode: `${rack.barcode}S${i.toString().padStart(2, '0')}`,
        position: i,
      });
      
      // Create default boxes for each shelf
      for (let j = 1; j <= 6; j++) {
        await this.createBox({
          shelfId: shelf.id,
          name: `BOX-${j}`,
          barcode: `${shelf.barcode}B${j.toString().padStart(2, '0')}`,
          position: j,
        });
      }
    }
    
    return newRack;
  }

  async getRacks(): Promise<RackWithStats[]> {
    const result = await db
      .select({
        id: racks.id,
        name: racks.name,
        barcode: racks.barcode,
        capacity: racks.capacity,
        isActive: racks.isActive,
        createdAt: racks.createdAt,
        updatedAt: racks.updatedAt,
        shelfCount: sql<number>`count(distinct ${shelves.id})`,
        fileCount: sql<number>`count(${files.id})`,
      })
      .from(racks)
      .leftJoin(shelves, eq(racks.id, shelves.rackId))
      .leftJoin(boxes, eq(shelves.id, boxes.shelfId))
      .leftJoin(files, eq(boxes.id, files.boxId))
      .groupBy(racks.id)
      .orderBy(racks.createdAt);

    return result.map(r => ({
      ...r,
      utilization: Math.round((r.fileCount / (r.capacity * 6 * 50)) * 100),
    }));
  }

  async getRackById(id: string): Promise<Rack | undefined> {
    const [rack] = await db.select().from(racks).where(eq(racks.id, id));
    return rack;
  }

  async updateRack(id: string, rack: Partial<InsertRack>): Promise<Rack> {
    const [updatedRack] = await db
      .update(racks)
      .set({ ...rack, updatedAt: new Date() })
      .where(eq(racks.id, id))
      .returning();
    return updatedRack;
  }

  async deleteRack(id: string): Promise<void> {
    await db.delete(racks).where(eq(racks.id, id));
  }

  // Shelf operations
  async createShelf(shelf: InsertShelf): Promise<Shelf> {
    const [newShelf] = await db.insert(shelves).values(shelf).returning();
    return newShelf;
  }

  async getShelvesByRackId(rackId: string): Promise<ShelfWithStats[]> {
    const result = await db
      .select({
        id: shelves.id,
        rackId: shelves.rackId,
        name: shelves.name,
        barcode: shelves.barcode,
        position: shelves.position,
        capacity: shelves.capacity,
        createdAt: shelves.createdAt,
        updatedAt: shelves.updatedAt,
        boxCount: sql<number>`count(distinct ${boxes.id})`,
        fileCount: sql<number>`count(${files.id})`,
      })
      .from(shelves)
      .leftJoin(boxes, eq(shelves.id, boxes.shelfId))
      .leftJoin(files, eq(boxes.id, files.boxId))
      .where(eq(shelves.rackId, rackId))
      .groupBy(shelves.id)
      .orderBy(shelves.position);

    return result.map(s => ({
      ...s,
      utilization: Math.round((s.fileCount / (s.capacity * 50)) * 100),
    }));
  }

  async getShelfById(id: string): Promise<Shelf | undefined> {
    const [shelf] = await db.select().from(shelves).where(eq(shelves.id, id));
    return shelf;
  }

  async updateShelf(id: string, shelf: Partial<InsertShelf>): Promise<Shelf> {
    const [updatedShelf] = await db
      .update(shelves)
      .set({ ...shelf, updatedAt: new Date() })
      .where(eq(shelves.id, id))
      .returning();
    return updatedShelf;
  }

  async deleteShelf(id: string): Promise<void> {
    await db.delete(shelves).where(eq(shelves.id, id));
  }

  // Box operations
  async createBox(box: InsertBox): Promise<Box> {
    const [newBox] = await db.insert(boxes).values(box).returning();
    return newBox;
  }

  async getBoxesByShelfId(shelfId: string): Promise<BoxWithStats[]> {
    const result = await db
      .select({
        id: boxes.id,
        shelfId: boxes.shelfId,
        name: boxes.name,
        barcode: boxes.barcode,
        position: boxes.position,
        capacity: boxes.capacity,
        createdAt: boxes.createdAt,
        updatedAt: boxes.updatedAt,
        fileCount: sql<number>`count(${files.id})`,
      })
      .from(boxes)
      .leftJoin(files, eq(boxes.id, files.boxId))
      .where(eq(boxes.shelfId, shelfId))
      .groupBy(boxes.id)
      .orderBy(boxes.position);

    return result.map(b => ({
      ...b,
      utilization: Math.round((b.fileCount / b.capacity) * 100),
    }));
  }

  async getBoxById(id: string): Promise<Box | undefined> {
    const [box] = await db.select().from(boxes).where(eq(boxes.id, id));
    return box;
  }

  async updateBox(id: string, box: Partial<InsertBox>): Promise<Box> {
    const [updatedBox] = await db
      .update(boxes)
      .set({ ...box, updatedAt: new Date() })
      .where(eq(boxes.id, id))
      .returning();
    return updatedBox;
  }

  async deleteBox(id: string): Promise<void> {
    await db.delete(boxes).where(eq(boxes.id, id));
  }

  // File operations
  async createFile(file: InsertFile): Promise<File> {
    const [newFile] = await db.insert(files).values(file).returning();
    
    // Add to history
    await this.addFileHistory({
      fileId: newFile.id,
      action: "registered",
      newLocation: file.barcode,
      performedBy: "system",
    });
    
    return newFile;
  }

  async getFiles(): Promise<FileWithLocation[]> {
    const result = await db
      .select({
        id: files.id,
        name: files.name,
        barcode: files.barcode,
        boxId: files.boxId,
        patientName: files.patientName,
        patientAge: files.patientAge,
        hospitalName: files.hospitalName,
        patientAddress: files.patientAddress,
        status: files.status,
        checkedOutBy: files.checkedOutBy,
        checkedOutAt: files.checkedOutAt,
        createdAt: files.createdAt,
        updatedAt: files.updatedAt,
        rackName: racks.name,
        shelfName: shelves.name,
        boxName: boxes.name,
        rackBarcode: racks.barcode,
        shelfPosition: shelves.position,
        boxPosition: boxes.position,
      })
      .from(files)
      .innerJoin(boxes, eq(files.boxId, boxes.id))
      .innerJoin(shelves, eq(boxes.shelfId, shelves.id))
      .innerJoin(racks, eq(shelves.rackId, racks.id))
      .orderBy(desc(files.updatedAt));

    return result.map(f => ({
      ...f,
      fullLocation: `${f.rackName} → ${f.shelfName} → ${f.boxName}`,
      locationCode: `${f.rackBarcode}S${f.shelfPosition}B${f.boxPosition}`,
    }));
  }

  async getFilesByBoxId(boxId: string): Promise<File[]> {
    return await db.select().from(files).where(eq(files.boxId, boxId));
  }

  async getFileById(id: string): Promise<File | undefined> {
    const [file] = await db.select().from(files).where(eq(files.id, id));
    return file;
  }

  async getFileByBarcode(barcode: string): Promise<FileWithLocation | undefined> {
    const result = await db
      .select({
        id: files.id,
        name: files.name,
        barcode: files.barcode,
        boxId: files.boxId,
        patientName: files.patientName,
        patientAge: files.patientAge,
        hospitalName: files.hospitalName,
        patientAddress: files.patientAddress,
        status: files.status,
        checkedOutBy: files.checkedOutBy,
        checkedOutAt: files.checkedOutAt,
        createdAt: files.createdAt,
        updatedAt: files.updatedAt,
        rackName: racks.name,
        shelfName: shelves.name,
        boxName: boxes.name,
        rackBarcode: racks.barcode,
        shelfPosition: shelves.position,
        boxPosition: boxes.position,
      })
      .from(files)
      .innerJoin(boxes, eq(files.boxId, boxes.id))
      .innerJoin(shelves, eq(boxes.shelfId, shelves.id))
      .innerJoin(racks, eq(shelves.rackId, racks.id))
      .where(eq(files.barcode, barcode))
      .limit(1);

    if (result.length === 0) return undefined;

    const f = result[0];
    return {
      ...f,
      fullLocation: `${f.rackName} → ${f.shelfName} → ${f.boxName}`,
      locationCode: `${f.rackBarcode}S${f.shelfPosition}B${f.boxPosition}`,
    };
  }

  async updateFile(id: string, file: Partial<InsertFile>): Promise<File> {
    const [updatedFile] = await db
      .update(files)
      .set({ ...file, updatedAt: new Date() })
      .where(eq(files.id, id))
      .returning();
    return updatedFile;
  }

  async deleteFile(id: string): Promise<void> {
    await db.delete(files).where(eq(files.id, id));
  }

  async checkOutFile(fileId: string, checkedOutBy: string): Promise<File> {
    const [updatedFile] = await db
      .update(files)
      .set({
        status: "checked_out",
        checkedOutBy,
        checkedOutAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(files.id, fileId))
      .returning();

    await this.addFileHistory({
      fileId,
      action: "checked_out",
      performedBy: checkedOutBy,
    });

    return updatedFile;
  }

  async checkInFile(fileId: string): Promise<File> {
    const [updatedFile] = await db
      .update(files)
      .set({
        status: "checked_in",
        checkedOutBy: null,
        checkedOutAt: null,
        updatedAt: new Date(),
      })
      .where(eq(files.id, fileId))
      .returning();

    await this.addFileHistory({
      fileId,
      action: "checked_in",
      performedBy: "system",
    });

    return updatedFile;
  }

  // File history operations
  async addFileHistory(history: InsertFileHistory): Promise<void> {
    await db.insert(fileHistory).values(history);
  }

  async getFileHistory(fileId: string): Promise<any[]> {
    return await db
      .select()
      .from(fileHistory)
      .where(eq(fileHistory.fileId, fileId))
      .orderBy(desc(fileHistory.timestamp));
  }

  async getRecentActivity(limit: number = 10): Promise<any[]> {
    const result = await db
      .select({
        id: fileHistory.id,
        action: fileHistory.action,
        fileName: files.name,
        fileBarcode: files.barcode,
        timestamp: fileHistory.timestamp,
        performedBy: fileHistory.performedBy,
      })
      .from(fileHistory)
      .innerJoin(files, eq(fileHistory.fileId, files.id))
      .orderBy(desc(fileHistory.timestamp))
      .limit(limit);

    return result;
  }

  // Statistics
  async getStorageStats(): Promise<{
    totalFiles: number;
    activeRacks: number;
    totalCapacity: number;
    usedCapacity: number;
    utilization: number;
    recentScans: number;
  }> {
    const [fileStats] = await db
      .select({
        totalFiles: sql<number>`count(*)`,
      })
      .from(files);

    const [rackStats] = await db
      .select({
        activeRacks: sql<number>`count(*)`,
        totalCapacity: sql<number>`sum(${racks.capacity}) * 6 * 50`,
      })
      .from(racks)
      .where(eq(racks.isActive, true));

    const [recentActivity] = await db
      .select({
        recentScans: sql<number>`count(*)`,
      })
      .from(fileHistory)
      .where(sql`${fileHistory.timestamp} > NOW() - INTERVAL '24 HOURS'`);

    const utilization = rackStats.totalCapacity > 0 
      ? Math.round((fileStats.totalFiles / rackStats.totalCapacity) * 100)
      : 0;

    return {
      totalFiles: fileStats.totalFiles,
      activeRacks: rackStats.activeRacks,
      totalCapacity: rackStats.totalCapacity,
      usedCapacity: fileStats.totalFiles,
      utilization,
      recentScans: recentActivity.recentScans,
    };
  }

  // Barcode generation
  generateBarcode(rackBarcode: string, shelfPosition: number, boxPosition: number): string {
    return `${rackBarcode}S${shelfPosition}B${boxPosition}`;
  }

  async isFileLocationAvailable(boxId: string): Promise<boolean> {
    const box = await this.getBoxById(boxId);
    if (!box) return false;
    
    const filesInBox = await this.getFilesByBoxId(boxId);
    return filesInBox.length < box.capacity;
  }
}

export const storage = new DatabaseStorage();
