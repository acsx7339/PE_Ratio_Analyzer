import axios from 'axios';
import { getDb, upsertStockDailyData, getStockDailyDataRange, getOrCreateStock } from '../db';
import { calculateMovingAverage } from '../utils/utils';

const FUGLE_API_KEY = process.env.FUGLE_API_KEY;
const FUGLE_BASE_URL = 'https://api.fugle.tw/marketdata/v1.0';

// 簡單的內存緩存
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 分鐘

function getCacheKey(type: string, params: any): string {
  return `${type}:${JSON.stringify(params)}`;
}

function getFromCache(key: string): any | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  cache.delete(key);
  return null;
}

function setCache(key: string, data: any): void {
  cache.set(key, { data, timestamp: Date.now() });
}

// 獲取股票即時報價
export async function getStockQuote(symbol: string) {
  if (!FUGLE_API_KEY) throw new Error('FUGLE_API_KEY not configured');

  const cacheKey = getCacheKey('quote', { symbol });
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(`${FUGLE_BASE_URL}/stock/intraday/quote/${symbol}`, {
      headers: { 'X-API-KEY': FUGLE_API_KEY },
    });

    const data = response.data?.data;
    if (data) {
      setCache(cacheKey, data);
      return data;
    }
    return null;
  } catch (error) {
    console.error(`[Fugle] Error fetching quote for ${symbol}:`, error);
    throw error;
  }
}

// 獲取歷史 K 線數據（用於計算 MA60、MA240）
export async function getStockCandles(symbol: string, from?: string, to?: string) {
  if (!FUGLE_API_KEY) throw new Error('FUGLE_API_KEY not configured');

  const cacheKey = getCacheKey('candles', { symbol, from, to });
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const params: Record<string, string> = {};
    if (from) params.from = from;
    if (to) params.to = to;

    const response = await axios.get(`${FUGLE_BASE_URL}/stock/historical/candles/${symbol}`, {
      headers: { 'X-API-KEY': FUGLE_API_KEY },
      params,
    });

    const data = response.data?.data || [];
    if (data.length > 0) {
      setCache(cacheKey, data);
    }
    return data;
  } catch (error) {
    console.error(`[Fugle] Error fetching candles for ${symbol}:`, error);
    throw error;
  }
}

// 更新股票每日數據
export async function updateStockDailyData(symbol: string) {
  try {
    // 獲取股票基本信息
    const stock = await getOrCreateStock(symbol, `Stock ${symbol}`, 'TSE', 'financial');

    // 獲取最近 250 天的 K 線數據（用於計算 MA60 和 MA240）
    const today = new Date();
    const oneYearAgo = new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000);

    const candles = await getStockCandles(
      symbol,
      oneYearAgo.toISOString().split('T')[0],
      today.toISOString().split('T')[0]
    );

    if (!candles || candles.length === 0) {
      console.warn(`[Data Service] No candle data for ${symbol}`);
      return;
    }

    // 獲取最新報價
    const quote = await getStockQuote(symbol);
    if (!quote) {
      console.warn(`[Data Service] No quote data for ${symbol}`);
      return;
    }

    // 提取收盤價用於計算移動平均線
    const closePrices = candles.map((c: any) => parseFloat(c.close || 0)).reverse();

    // 計算 MA60 和 MA240
    const ma60 = calculateMovingAverage(closePrices, 60);
    const ma240 = calculateMovingAverage(closePrices, 240);

    // 計算 PBR（簡化版：使用股價 / 每股淨值）
    // 注意：實際 PBR 需要從財務數據獲取，這裡使用近似值
    const pbr = quote.pbRatio || 0;

    // 保存到數據庫
    const dateStr = today.toISOString().split('T')[0];
    await upsertStockDailyData({
      stockId: stock.id,
      date: dateStr as any,
      closePrice: parseFloat(quote.close || 0) as any,
      pbr: pbr as any,
      roe: 0 as any,
      dividendYield: 0 as any,
      consecutiveDividendYears: 0,
      retailOwnershipRatio: 0 as any,
      ma60: ma60 as any,
      ma240: ma240 as any,
      tradingVolume: parseInt(quote.tradeVolume || 0),
    });

    // console.log(`[Data Service] Updated ${symbol}: Close=${quote.close}, MA60=${ma60.toFixed(2)}, MA240=${ma240.toFixed(2)}`);
  } catch (error) {
    console.error(`[Data Service] Error updating ${symbol}:`, error);
  }
}

// 批量更新金融股數據
export async function updateFinancialStocksData() {
  const FINANCIAL_STOCKS = [
    '2881', '2882', '2886', '2891', '2884', '2892', '2880', '5880',
    '2885', '2890', '2883', '2887', '2888', '2889', '5876', '2801',
    '2834', '2812', '2809', '2845',
  ];

  // console.log('[Data Service] Starting financial stocks update...');
  for (const symbol of FINANCIAL_STOCKS) {
    await updateStockDailyData(symbol);
    // 避免 API 限流
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  // console.log('[Data Service] Financial stocks update completed');
}

// 獲取股票歷史數據
export async function getStockHistoricalData(symbol: string, days: number = 365) {
  try {
    const stock = await getOrCreateStock(symbol, `Stock ${symbol}`, 'TSE', 'financial');
    const today = new Date();
    const startDate = new Date(today.getTime() - days * 24 * 60 * 60 * 1000);

    const data = await getStockDailyDataRange(stock.id, startDate, today);
    return data;
  } catch (error) {
    console.error(`[Data Service] Error fetching historical data for ${symbol}:`, error);
    return [];
  }
}

// 導出共用的計算函數（保持向後兼容）
export { calculateMovingAverage };
