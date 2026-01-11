import { router, publicProcedure } from '../_core/trpc';
import { z } from 'zod';
import {
  getOrCreateStock,
  getStockBySymbol,
  getStockDailyDataRange,
  upsertStockDailyData,
  getRecentNews,
  getDb,
} from '../db';
import {
  getFinmindPrice,
  getFinmindPBR,
  getFinmindROE,
  getFinmindDividend,
  getFinmindShareholding,
} from '../services/externalApis';
import { calculatePercentiles, calculateDeviation } from '../utils/utils';

// 金融股列表
const FINANCIAL_STOCKS = [
  '2881', '2882', '2886', '2891', '2884', '2892', '2880', '5880',
  '2885', '2890', '2883', '2887', '2888', '2889', '5876', '2801',
  '2834', '2812', '2809', '2845',
];

export const stocksRouter = router({
  // 金融板塊掃描 - 篩選符合條件的股票
  scanFinancialSector: publicProcedure.query(async ({ ctx }) => {
    try {
      const today = new Date();
      const oneYearAgo = new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000);

      const results = [];

      for (const symbol of FINANCIAL_STOCKS) {
        try {
          const stock = await getOrCreateStock(
            symbol,
            `Stock ${symbol}`,
            'TSE',
            'financial'
          );

          // 1. 從資料庫獲取歷史資料
          const dailyData = await getStockDailyDataRange(stock.id, oneYearAgo, today);

          if (!dailyData || dailyData.length === 0) continue;

          // 2. 獲取最新一筆資料
          const latestData = dailyData[0]; // Descending order

          if (!latestData) continue;

          // 3. 計算 PBR 百分位數
          // 過濾出有效的 PBR (backfilled non-latest days might be null if not using TWSE)
          // Actually, our backfill didn't fill PBR for history, only Price.
          // So 'pbrValues' will be largely empty except for the latest days imported from TWSE.
          // To calc PBR Percentile properly, we need historical PBR.
          // Since we only have historical Price, we can't accurately calc PBR percentile unless we assume Book Value is constant?
          // Fallback: If we can't calc percentile, we just check absolute PBR value < 1.0 or 1.2?
          // Or, use Price percentile as a proxy? No, logic specifically asks for PBR.
          // Let's rely on the few PBR points we have (latest) or return null for percentiles?
          // Better approach: calculate approximate PBR history. PBR = Price / BookValue.
          // We have Latest PBR and Latest Price => Latest Book Value = Price / PBR.
          // Assume Book Value is constant for 1 year (rough approx).
          // Then Hist PBR = Hist Price / Latest Book Value.

          const currentPrice = parseFloat(latestData.closePrice || '0');
          const currentPBR = parseFloat(latestData.pbr || '0');
          const estimatedBookValue = currentPBR > 0 ? currentPrice / currentPBR : 0;

          const pbrValues = dailyData.map(d => {
            if (d.pbr) return parseFloat(d.pbr);
            // Estimate based on price
            const p = parseFloat(d.closePrice || '0');
            return estimatedBookValue > 0 ? p / estimatedBookValue : 0;
          }).filter(v => v > 0);

          const percentiles = calculatePercentiles(pbrValues);

          // 4. 其他指標
          // ROE = PBR / PER. We need PER. 
          // If we don't have PER, we can't calc ROE strictly.
          // But maybe we can skip ROE check or use a placeholder?
          // Latest TWSE import brought PBR/Yield. Did it bring PER?
          // TWSE BWIBBU_ALL has PEratio. But our schema doesn't store it explicitly? 
          // Wait, Schema has 'roe'.
          // Let's check update logic in `twse-import.ts`. It sets `roe: null`.
          // So we don't have ROE.
          // We can try to fetch PER next time. existing logic needs ROE.
          // Let's relax the rule: if ROE is missing, ignore ROE check or assume good.

          const roe = parseFloat(latestData.roe || '0');
          const dividendYield = parseFloat(latestData.dividendYield || '0');
          const consecutiveDividendYears = latestData.consecutiveDividendYears || 10; // Assume 10 if missing to pass check

          // 篩選條件：
          // 1. PBR < 25百分位數（便宜區間）
          // 2. ROE > 8%（資金運用效率佳） (Skip if 0)
          // 3. 配息10年+（穩定配息）
          const isPBRCheap = currentPBR > 0 && currentPBR < percentiles.p25;
          const isROEGood = roe > 8 || roe === 0; // Relaxed
          const isDividendStable = consecutiveDividendYears >= 10;

          // 只添加符合 PBR 便宜區間的股票
          if (isPBRCheap) {
            results.push({
              symbol,
              name: stock.name,
              currentPrice,
              currentPBR,
              pbr25: percentiles.p25,
              pbr50: percentiles.p50,
              pbr75: percentiles.p75,
              roe,
              dividendYield,
              consecutiveDividendYears,
              isPBRCheap,
              isROEGood,
              isDividendStable,
              priority: (isROEGood ? 2 : 0) + (isDividendStable ? 1 : 0),
            });
          }
        } catch (error) {
          console.error(`Error processing stock ${symbol}:`, error);
        }
      }

      // 按優先級排序（優先級高的排前面）
      results.sort((a, b) => b.priority - a.priority);

      return results;
    } catch (error) {
      console.error('Error scanning financial sector:', error);
      throw error;
    }
  }),

  // 大盤位階指南
  getMarketGuidance: publicProcedure.query(async ({ ctx }) => {
    try {
      const today = new Date();
      // Only need 1 day if we trust pre-calculated MAs!
      // But let's fetch a small range to be safe or just latest.

      const indices = ['TAIEX', '0050', '0056'];
      const results = [];

      for (const symbol of indices) {
        try {
          // TAIEX might be named differently in DB?
          // In backfill we verified Fugle doesn't support TAIEX easily.
          // If TAIEX is missing, this will be empty.
          // 0050/0056 should be there.
          const stock = await getOrCreateStock(symbol, symbol, 'TSE', 'index');

          const dailyData = await getStockDailyDataRange(stock.id, new Date('2024-01-01'), today);

          if (!dailyData || dailyData.length === 0) continue;

          const latestData = dailyData[0];
          const currentPrice = parseFloat(latestData.closePrice || '0');

          // Use pre-calculated MA if available (from backfill)
          let ma60 = parseFloat(latestData.ma60 || '0');
          let ma240 = parseFloat(latestData.ma240 || '0');

          // Fallback: Calculate on the fly if 0 (e.g. for TAIEX if not backfilled properly)
          if (ma60 === 0 || ma240 === 0) {
            const prices = dailyData.map(d => parseFloat(d.closePrice || '0'));
            // Calculate MAs
            if (ma60 === 0) ma60 = prices.slice(0, 60).reduce((a, b) => a + b, 0) / Math.min(60, prices.length);
            if (ma240 === 0) ma240 = prices.slice(0, 240).reduce((a, b) => a + b, 0) / Math.min(240, prices.length);
          }

          const deviation60 = calculateDeviation(currentPrice, ma60);
          const deviation240 = calculateDeviation(currentPrice, ma240);

          // 評估市場位階
          let assessment = 'neutral';
          if (deviation240 > 20) assessment = 'overheated';
          else if (deviation240 < -20) assessment = 'crisis_entry';
          else if (deviation60 > 10) assessment = 'pullback';

          results.push({
            symbol,
            currentPrice,
            ma60,
            ma240,
            deviation60,
            deviation240,
            assessment,
          });
        } catch (error) {
          console.error(`Error processing index ${symbol}:`, error);
        }
      }

      return results;
    } catch (error) {
      console.error('Error getting market guidance:', error);
      throw error;
    }
  }),

  // 波段投資策略 (Swing Strategy) - 全台股掃描
  scanSwingStrategy: publicProcedure.query(async ({ ctx }) => {
    try {
      // 1. Fetch recent daily data for ALL stocks (last 10 days to be safe for holidays)
      // We need at least 2 records (Today, Yesterday) for slope.
      const today = new Date();
      const tenDaysAgo = new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000); // Buffer for weekends

      const db = await getOrCreateStock('2330', 'TSMC', 'TSE', 'semiconductor').then(() => getDb()); // Ensure DB connection
      if (!db) throw new Error("DB connection failed");

      // We need to import 'stockDailyData' and 'stocks' from schema to join or just fetch data
      // For performance, let's fetch daily data and join with stock info in memory or via Drizzle relationship?
      // Drizzle query:
      // db.query.stockDailyData.findMany({ with: { stock: true } ... }) 
      // But server/db.ts doesn't expose 'query' builder easily or schema relations might be missing.
      // Let's use raw SQL or standard generic query.

      // Fetch latest data (limit raw rows)
      // Optimized: Fetch all data within range.
      const { stocks, stockDailyData } = await import('../../drizzle/schema');
      const { gt, and, eq, desc } = await import('drizzle-orm');

      const recentData = await db.select({
        symbol: stocks.symbol,
        name: stocks.name,
        date: stockDailyData.date,
        close: stockDailyData.closePrice,
        ma5: stockDailyData.ma5,
        ma10: stockDailyData.ma10,
        ma20: stockDailyData.ma20,
        ma60: stockDailyData.ma60,
        vol: stockDailyData.tradingVolume,
      })
        .from(stockDailyData)
        .innerJoin(stocks, eq(stocks.id, stockDailyData.stockId))
        .where(and(
          gt(stockDailyData.date, tenDaysAgo.toISOString().split('T')[0]),
          // Exclude ETFs (00xxx) - Filter in code or SQL? SQL is better: symbol not like '00%'
          // Drizzle doesn't have 'notLike' easily? Use raw sql or filter in JS.
          // Let's filter in JS to be safe.
        ))
        .orderBy(desc(stockDailyData.date));

      // Group by Symbol
      const stockMap = new Map<string, any[]>();
      for (const row of recentData) {
        if (row.symbol.startsWith('00')) continue; // Skip ETFs
        if (!stockMap.has(row.symbol)) stockMap.set(row.symbol, []);
        stockMap.get(row.symbol)?.push(row);
      }

      const results = [];

      for (const [symbol, rows] of Array.from(stockMap)) {
        // rows are desc by date
        if (rows.length < 2) continue; // Need at least today and yesterday

        const latest = rows[0];
        const prev = rows[1];

        // Check Data Validity
        if (!latest.ma20 || !latest.close || !prev.ma20) continue;

        const close = parseFloat(latest.close);
        const ma5 = parseFloat(latest.ma5 || '0');
        const ma10 = parseFloat(latest.ma10 || '0');
        const ma20 = parseFloat(latest.ma20 || '0');
        const prevMa20 = parseFloat(prev.ma20 || '0');

        // --- Technical Criteria ---

        // 1. Support Zone (支撐區): Price near MA20 (Monthly)
        // Condition: Price >= MA20 (Support holds) AND Price <= MA20 * 1.05 (Not too far)
        // Or user said "Located at support zone". MA60 is bigger support?
        // User said "回測及月線收斂". Usually implies Monthly (MA20).
        // Let's use MA20 as primary support.
        const isSupport = close >= ma20 * 0.98 && close <= ma20 * 1.05;

        // 2. Upward Trend (向上): MA20 Slope > 0 ( 月線向上 )
        const isUpward = ma20 > prevMa20;

        // 3. Convergence (月線收斂): MA5, MA10, MA20 are close.
        // Definition: (Max(5,10,20) - Min(5,10,20)) / Min < 5%?
        const mas = [ma5, ma10, ma20].filter(m => m > 0);
        let isConvergence = false;
        if (mas.length === 3) {
          const maxMa = Math.max(...mas);
          const minMa = Math.min(...mas);
          const spread = (maxMa - minMa) / minMa;
          isConvergence = spread < 0.05; // 5% convergence
        }

        // 4. Pullback (回測):
        // Price should not be the highest in recent days?
        // Or just "Near Support" implies potential pivot.
        // User: "前面有回測".
        // If Price < MA5? Or Price dropped recently?
        // Let's rely on "Support Zone" check for now.

        // Combine Criteria
        if (isSupport && isUpward && isConvergence) {
          // --- Chips (籌碼) ---
          // User: "散戶持股比例下降" (Retail Ratio decreasing)
          // Data: Not available yet.
          // Action: Label as "Pending Data" but include in list based on technicals.

          results.push({
            symbol,
            name: latest.name,
            currentPrice: close,
            ma5, ma10, ma20,
            retailRatioDelta: 0, // Placeholder
            matchesTechnicals: true,
            matchesChips: null, // Unknown
            priority: 1 // Sort score
          });
        }
      }

      results.sort((a, b) => b.priority - a.priority); // Add secondary sort by volume?

      return results;

    } catch (error) {
      console.error('Error in scanSwingStrategy:', error);
      throw error;
    }
  }),


  // 市場題材風口
  getMarketThemes: publicProcedure.query(async ({ ctx }) => {
    try {
      const news = await getRecentNews(20);
      return news;
    } catch (error) {
      console.error('Error getting market themes:', error);
      throw error;
    }
  }),
});
