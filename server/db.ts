import { eq, and, desc, gte, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { InsertUser, users, stocks, stockDailyData, marketIndex, news, apiCallLog, Stock, StockDailyData, MarketIndex, News, InsertStock, InsertStockDailyData, InsertMarketIndex, InsertNews, InsertApiCallLog } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      const client = postgres(process.env.DATABASE_URL);
      _db = drizzle(client);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onConflictDoUpdate({
      target: users.openId,
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// 股票相關查詢
export async function getOrCreateStock(symbol: string, name: string, market: string, category: string): Promise<Stock> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db.select().from(stocks).where(eq(stocks.symbol, symbol)).limit(1);
  if (existing.length > 0) return existing[0];

  const result = await db.insert(stocks).values({ symbol, name, market, category });
  const inserted = await db.select().from(stocks).where(eq(stocks.symbol, symbol)).limit(1);
  return inserted[0];
}

export async function getStockBySymbol(symbol: string): Promise<Stock | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(stocks).where(eq(stocks.symbol, symbol)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getStockDailyData(stockId: number, date: Date): Promise<StockDailyData | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const dateStr = date.toISOString().split('T')[0] as any;
  const result = await db.select().from(stockDailyData).where(and(eq(stockDailyData.stockId, stockId), eq(stockDailyData.date, dateStr))).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function upsertStockDailyData(data: InsertStockDailyData): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.insert(stockDailyData).values(data).onConflictDoUpdate({
    target: [stockDailyData.stockId, stockDailyData.date],
    set: data,
  });
}

export async function getStockDailyDataRange(stockId: number, startDate: Date, endDate: Date): Promise<StockDailyData[]> {
  const db = await getDb();
  if (!db) return [];
  const startStr = startDate.toISOString().split('T')[0] as any;
  const endStr = endDate.toISOString().split('T')[0] as any;
  return await db.select().from(stockDailyData).where(and(eq(stockDailyData.stockId, stockId), gte(stockDailyData.date, startStr), lte(stockDailyData.date, endStr))).orderBy(desc(stockDailyData.date));
}

// 大盤指數相關查詢
export async function upsertMarketIndex(data: InsertMarketIndex): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.insert(marketIndex).values(data).onConflictDoUpdate({
    target: [marketIndex.symbol, marketIndex.date],
    set: data,
  });
}

export async function getMarketIndexBySymbolAndDate(symbol: string, date: Date): Promise<MarketIndex | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const dateStr = date.toISOString().split('T')[0] as any;
  const result = await db.select().from(marketIndex).where(and(eq(marketIndex.symbol, symbol), eq(marketIndex.date, dateStr))).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getMarketIndexRange(symbol: string, startDate: Date, endDate: Date): Promise<MarketIndex[]> {
  const db = await getDb();
  if (!db) return [];
  const startStr = startDate.toISOString().split('T')[0] as any;
  const endStr = endDate.toISOString().split('T')[0] as any;
  return await db.select().from(marketIndex).where(and(eq(marketIndex.symbol, symbol), gte(marketIndex.date, startStr), lte(marketIndex.date, endStr))).orderBy(desc(marketIndex.date));
}

// 新聞相關查詢
export async function insertNews(data: InsertNews): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.insert(news).values(data);
}

export async function getRecentNews(limit: number = 20): Promise<News[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(news).orderBy(desc(news.publishedAt)).limit(limit);
}

// API 調用計數相關查詢
export async function logApiCall(apiName: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  const now = new Date();
  const hourStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0, 0);

  const existing = await db.select().from(apiCallLog).where(and(eq(apiCallLog.apiName, apiName), eq(apiCallLog.hourStart, hourStart))).limit(1);

  if (existing.length > 0) {
    await db.update(apiCallLog).set({ callCount: sql`call_count + 1` }).where(eq(apiCallLog.id, existing[0].id));
  } else {
    await db.insert(apiCallLog).values({ apiName, callCount: 1, hourStart });
  }
}

export async function getApiCallCount(apiName: string): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const now = new Date();
  const hourStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0, 0);

  const result = await db.select().from(apiCallLog).where(and(eq(apiCallLog.apiName, apiName), eq(apiCallLog.hourStart, hourStart))).limit(1);
  return result.length > 0 ? result[0].callCount || 0 : 0;
}
