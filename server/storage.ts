import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";
import { eq, desc, and, gte } from "drizzle-orm";
import { 
  users, 
  urges, 
  favorites, 
  accountabilityPartners,
  type User, 
  type InsertUser, 
  type Urge, 
  type InsertUrge,
  type Favorite,
  type InsertFavorite,
  type AccountabilityPartner,
  type InsertAccountabilityPartner
} from "@shared/schema";

const client = new Client({ connectionString: process.env.DATABASE_URL! });
client.connect();
const db = drizzle(client);

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  deleteUser(id: string): Promise<void>;
  
  // Urges
  getUrges(userId: string): Promise<Urge[]>;
  getUrgesLast30Days(userId: string): Promise<Urge[]>;
  createUrge(urge: InsertUrge): Promise<Urge>;
  
  // Favorites
  getFavorites(userId: string): Promise<Favorite[]>;
  createFavorite(favorite: InsertFavorite): Promise<Favorite>;
  deleteFavorite(userId: string, contentId: string): Promise<void>;
  
  // Accountability Partners
  getAccountabilityPartners(userId: string): Promise<AccountabilityPartner[]>;
  createAccountabilityPartner(partner: InsertAccountabilityPartner): Promise<AccountabilityPartner>;
  deleteAccountabilityPartner(id: string): Promise<void>;
  updateAccountabilityPartnerStatus(id: string, status: string): Promise<AccountabilityPartner>;
}

export class DBStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const result = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return result[0];
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async getUrges(userId: string): Promise<Urge[]> {
    return await db.select().from(urges).where(eq(urges.userId, userId)).orderBy(desc(urges.createdAt));
  }

  async getUrgesLast30Days(userId: string): Promise<Urge[]> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    return await db.select().from(urges)
      .where(and(
        eq(urges.userId, userId),
        gte(urges.createdAt, thirtyDaysAgo)
      ))
      .orderBy(desc(urges.createdAt));
  }

  async createUrge(urge: InsertUrge): Promise<Urge> {
    const result = await db.insert(urges).values(urge).returning();
    return result[0];
  }

  async getFavorites(userId: string): Promise<Favorite[]> {
    return await db.select().from(favorites).where(eq(favorites.userId, userId));
  }

  async createFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const result = await db.insert(favorites).values(favorite).returning();
    return result[0];
  }

  async deleteFavorite(userId: string, contentId: string): Promise<void> {
    await db.delete(favorites).where(
      and(eq(favorites.userId, userId), eq(favorites.contentId, contentId))
    );
  }

  async getAccountabilityPartners(userId: string): Promise<AccountabilityPartner[]> {
    return await db.select().from(accountabilityPartners).where(eq(accountabilityPartners.userId, userId));
  }

  async createAccountabilityPartner(partner: InsertAccountabilityPartner): Promise<AccountabilityPartner> {
    const result = await db.insert(accountabilityPartners).values(partner).returning();
    return result[0];
  }

  async deleteAccountabilityPartner(id: string): Promise<void> {
    await db.delete(accountabilityPartners).where(eq(accountabilityPartners.id, id));
  }

  async updateAccountabilityPartnerStatus(id: string, status: string): Promise<AccountabilityPartner> {
    const result = await db.update(accountabilityPartners)
      .set({ status })
      .where(eq(accountabilityPartners.id, id))
      .returning();
    return result[0];
  }
}

export const storage = new DBStorage();
