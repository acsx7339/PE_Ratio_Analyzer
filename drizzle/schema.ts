import { pgTable, serial, varchar, text, timestamp, decimal, integer, date, pgEnum, index, uniqueIndex } from "drizzle-orm/pg-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */

// Enums
export const roleEnum = pgEnum("role", ["user", "admin"]);
export const sentimentEnum = pgEnum("sentiment", ["positive", "negative", "neutral"]);

export const users = pgTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: serial("id").primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: roleEnum("role").default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// 股票基本信息表
export const stocks = pgTable("stocks", {
  id: serial("id").primaryKey(),
  symbol: varchar("symbol", { length: 10 }).notNull().unique(),
  name: text("name"),
  market: varchar("market", { length: 10 }), // TSE, OTC
  category: varchar("category", { length: 20 }), // 金融股、其他
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
}, (table) => ({
  symbolIdx: index("idx_symbol").on(table.symbol),
}));

export type Stock = typeof stocks.$inferSelect;
export type InsertStock = typeof stocks.$inferInsert;

// 股票每日數據表（PBR、ROE、殖利率、股價等）
export const stockDailyData = pgTable("stock_daily_data", {
  id: serial("id").primaryKey(),
  stockId: integer("stock_id").notNull(),
  date: date("date").notNull(),
  closePrice: decimal("close_price", { precision: 10, scale: 2 }),
  pbr: decimal("pbr", { precision: 8, scale: 4 }), // 股價淨值比
  roe: decimal("roe", { precision: 8, scale: 4 }), // 股東權益報酬率
  dividendYield: decimal("dividend_yield", { precision: 8, scale: 4 }), // 殖利率
  consecutiveDividendYears: integer("consecutive_dividend_years"), // 連續配息年數
  retailOwnershipRatio: decimal("retail_ownership_ratio", { precision: 8, scale: 4 }), // 散戶持股比例
  ma5: decimal("ma5", { precision: 10, scale: 2 }), // 5日均線
  ma10: decimal("ma10", { precision: 10, scale: 2 }), // 10日均線
  ma20: decimal("ma20", { precision: 10, scale: 2 }), // 20日均線 (月線)
  ma60: decimal("ma60", { precision: 10, scale: 2 }), // 60日均線
  ma240: decimal("ma240", { precision: 10, scale: 2 }), // 240日均線
  tradingVolume: integer("trading_volume"), // 成交量
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  stockDateIdx: uniqueIndex("idx_stock_date").on(table.stockId, table.date),
}));

export type StockDailyData = typeof stockDailyData.$inferSelect;
export type InsertStockDailyData = typeof stockDailyData.$inferInsert;

// 大盤指數表
export const marketIndex = pgTable("market_index", {
  id: serial("id").primaryKey(),
  symbol: varchar("symbol", { length: 10 }).notNull(), // TAIEX, 0050, 0056
  date: date("date").notNull(),
  closePrice: decimal("close_price", { precision: 10, scale: 2 }),
  ma60: decimal("ma60", { precision: 10, scale: 2 }),
  ma240: decimal("ma240", { precision: 10, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  indexSymbolDateIdx: uniqueIndex("idx_index_symbol_date").on(table.symbol, table.date),
}));

export type MarketIndex = typeof marketIndex.$inferSelect;
export type InsertMarketIndex = typeof marketIndex.$inferInsert;

// 新聞表
export const news = pgTable("news", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content"),
  source: varchar("source", { length: 100 }),
  url: text("url"),
  sentiment: sentimentEnum("sentiment"),
  themes: text("themes"), // JSON array of themes
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  publishedAtIdx: index("idx_published_at").on(table.publishedAt),
}));

export type News = typeof news.$inferSelect;
export type InsertNews = typeof news.$inferInsert;

// API 調用計數表（用於管理 FinMind 600/hr 限制）
export const apiCallLog = pgTable("api_call_log", {
  id: serial("id").primaryKey(),
  apiName: varchar("api_name", { length: 50 }).notNull(), // finmind, fugle, gemini
  callCount: integer("call_count").default(0),
  hourStart: timestamp("hour_start").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  apiHourIdx: index("idx_api_hour").on(table.apiName, table.hourStart),
}));

export type ApiCallLog = typeof apiCallLog.$inferSelect;
export type InsertApiCallLog = typeof apiCallLog.$inferInsert;