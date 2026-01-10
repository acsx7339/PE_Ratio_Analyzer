/**
 * FinMind API 服務
 * 
 * 速率限制：註冊會員 600 次/小時
 * API 文件：https://finmindtrade.com/
 */

import { ScannerResult, FINANCIAL_STOCKS, LONG_TERM_STOCKS } from "../types";

// ============================================
// 設定
// ============================================

const FINMIND_BASE_URL = "https://api.finmindtrade.com/api/v4/data";
const FINMIND_API_TOKEN = process.env.FINMIND_API_KEY || "";

// 速率限制設定：600次/小時 = 每 6 秒 1 次請求（保守計算）
const RATE_LIMIT_PER_HOUR = 600;
const MIN_REQUEST_INTERVAL_MS = Math.ceil((3600 * 1000) / RATE_LIMIT_PER_HOUR); // ~6000ms
const BATCH_DELAY_MS = 100; // 批次請求之間的延遲（較短，因為已有速率限制）

// ============================================
// 速率限制器
// ============================================

class RateLimiter {
  private requestCount = 0;
  private resetTime = Date.now() + 3600 * 1000;
  private lastRequestTime = 0;

  async waitForSlot(): Promise<void> {
    const now = Date.now();

    // 重置計數器（每小時）
    if (now >= this.resetTime) {
      this.requestCount = 0;
      this.resetTime = now + 3600 * 1000;
      console.log('[FinMind] 速率限制計數器已重置');
    }

    // 檢查是否超過速率限制
    if (this.requestCount >= RATE_LIMIT_PER_HOUR) {
      const waitTime = this.resetTime - now;
      console.warn(`[FinMind] 已達速率限制，等待 ${Math.ceil(waitTime / 1000)} 秒`);
      throw new Error(`已達 FinMind API 速率限制（${RATE_LIMIT_PER_HOUR}次/小時），請稍後再試`);
    }

    // 確保請求間隔
    const timeSinceLastRequest = now - this.lastRequestTime;
    if (timeSinceLastRequest < BATCH_DELAY_MS) {
      await this.delay(BATCH_DELAY_MS - timeSinceLastRequest);
    }

    this.requestCount++;
    this.lastRequestTime = Date.now();
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getStatus(): { remaining: number; resetIn: number } {
    return {
      remaining: RATE_LIMIT_PER_HOUR - this.requestCount,
      resetIn: Math.max(0, this.resetTime - Date.now())
    };
  }
}

const rateLimiter = new RateLimiter();

// ============================================
// API 請求函數
// ============================================

export const fetchFinMindData = async (
  dataset: string,
  dataId: string,
  startDate: string
): Promise<any[]> => {
  await rateLimiter.waitForSlot();

  const params = new URLSearchParams({
    dataset,
    data_id: dataId,
    start_date: startDate,
    token: FINMIND_API_TOKEN
  });

  const url = `${FINMIND_BASE_URL}?${params.toString()}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.msg !== "success") {
      console.error(`[FinMind] API 錯誤: ${data.msg}`);
      throw new Error(`FinMind API 錯誤: ${data.msg}`);
    }

    return data.data || [];
  } catch (error) {
    console.error(`[FinMind] 請求失敗 (${dataset}/${dataId}):`, error);
    throw error;
  }
};

// ============================================
// 股票資料查詢函數
// ============================================

/**
 * 取得股票 PBR（股價淨值比）資料
 */
export const getStockPBR = async (ticker: string): Promise<any[]> => {
  const dataId = ticker.replace(".TW", "");
  const today = new Date();
  const lastYear = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
  const startDate = lastYear.toISOString().split('T')[0];

  return fetchFinMindData("TaiwanStockPER", dataId, startDate);
};

/**
 * 取得股票價格資料
 */
export const getStockPrice = async (ticker: string): Promise<any[]> => {
  const dataId = ticker.replace(".TW", "");
  const today = new Date();
  const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
  const startDate = lastMonth.toISOString().split('T')[0];

  return fetchFinMindData("TaiwanStockPrice", dataId, startDate);
};

/**
 * 取得股票基本資訊（名稱等）
 */
export const getStockInfo = async (ticker: string): Promise<any> => {
  const dataId = ticker.replace(".TW", "");
  const data = await fetchFinMindData("TaiwanStockInfo", dataId, "2020-01-01");
  return data.length > 0 ? data[0] : null;
};

/**
 * 取得股票配息資料
 */
export const getStockDividends = async (ticker: string): Promise<any[]> => {
  const dataId = ticker.replace(".TW", "");
  const today = new Date();
  const tenYearsAgo = new Date(today.getFullYear() - 12, today.getMonth(), today.getDate()); // 取長一點確保覆蓋
  const startDate = tenYearsAgo.toISOString().split('T')[0];

  return fetchFinMindData("TaiwanStockDividend", dataId, startDate);
};

// ============================================
// 批次處理與快取
// ============================================

// 簡易快取（避免重複請求）
const stockInfoCache = new Map<string, { name: string; industry: string }>();

/**
 * 批次取得股票名稱
 */
const getStockNames = async (tickers: string[]): Promise<Map<string, string>> => {
  const names = new Map<string, string>();

  for (const ticker of tickers) {
    const cleanTicker = ticker.replace(".TW", "");

    // 檢查快取
    if (stockInfoCache.has(cleanTicker)) {
      names.set(ticker, stockInfoCache.get(cleanTicker)!.name);
      continue;
    }

    try {
      const info = await getStockInfo(ticker);
      if (info && info.stock_name) {
        stockInfoCache.set(cleanTicker, {
          name: info.stock_name,
          industry: info.industry_category || ""
        });
        names.set(ticker, info.stock_name);
      } else {
        names.set(ticker, cleanTicker);
      }
    } catch {
      names.set(ticker, cleanTicker);
    }
  }

  return names;
};

// ============================================
// 主要掃描函數
// ============================================

/**
 * 掃描金融股或長線投資標的
 * 
 * @param isBroadMarket - true: 長線投資清單, false: 金融股清單
 */
export const scanFinancialStocks = async (
  isBroadMarket: boolean = false
): Promise<ScannerResult[]> => {
  const tickers = isBroadMarket ? LONG_TERM_STOCKS : FINANCIAL_STOCKS;
  const results: ScannerResult[] = [];

  console.log(`[FinMind] 開始掃描 ${tickers.length} 檔股票...`);
  console.log(`[FinMind] 速率狀態: 剩餘 ${rateLimiter.getStatus().remaining} 次請求`);

  // 先取得所有股票名稱
  const stockNames = await getStockNames(tickers);

  // 處理每檔股票
  for (let i = 0; i < tickers.length; i++) {
    const ticker = tickers[i];
    const progress = `[${i + 1}/${tickers.length}]`;

    try {
      console.log(`${progress} 處理 ${ticker}...`);

      // 並行取得 PBR、價格和配息資料 (配息失敗不應影響主流程)
      const [pbrData, priceData, dividendData] = await Promise.all([
        getStockPBR(ticker),
        getStockPrice(ticker),
        getStockDividends(ticker).catch(err => {
          console.warn(`${progress} ${ticker} 配息資料獲取失敗, 將忽略:`, err);
          return [];
        })
      ]);

      if (pbrData.length === 0 || priceData.length === 0) {
        console.warn(`${progress} ${ticker}: 無資料`);
        continue;
      }

      const latestPBR = pbrData[pbrData.length - 1];
      const latestPrice = priceData[priceData.length - 1];

      // 計算 PBR 歷史分位數
      const pbrValues = pbrData.map((d: any) => d.PBR).filter((v: number) => v > 0);
      pbrValues.sort((a: number, b: number) => a - b);

      const percentile = (arr: number[], p: number) => {
        const index = Math.floor(arr.length * p);
        return arr[Math.min(index, arr.length - 1)] || 0;
      };

      const pb25 = percentile(pbrValues, 0.25);
      const pb50 = percentile(pbrValues, 0.50);
      const currentPB = latestPBR.PBR || 0;

      // 計算 20 日平均成交量
      const recentPrices = priceData.slice(-20);
      const avgVolume20d = recentPrices.reduce(
        (sum: number, d: any) => sum + (d.Trading_Volume || 0), 0
      ) / recentPrices.length;

      // 判斷條件
      const isGreenZone = currentPB < pb25 && currentPB > 0;
      const isLiquid = avgVolume20d > 100000;

      // 計算 ROE（從 PER 和 PBR 反推：ROE = PBR / PER * 100）
      const roe = latestPBR.PER && latestPBR.PER > 0
        ? (latestPBR.PBR / latestPBR.PER) * 100
        : 0;

      // 計算連續配息年數
      let consecutiveYears = 0;
      let dividendYield = latestPBR.dividend_yield || 0;

      if (dividendData && dividendData.length > 0) {
        // 整理配息資料：按年份分組 (有些公司一年配多次)
        const dividendsByYear = new Map<number, number>();

        dividendData.forEach((d: any) => {
          const year = new Date(d.date).getFullYear();
          const totalDiv = (parseFloat(d.CashEarningsDistribution || 0) + parseFloat(d.StockEarningsDistribution || 0));
          dividendsByYear.set(year, (dividendsByYear.get(year) || 0) + totalDiv);
        });

        const currentYear = new Date().getFullYear();
        // 檢查過去 10 年
        for (let y = currentYear - 1; y >= currentYear - 10; y--) {
          const div = dividendsByYear.get(y);
          if (div && div > 0) {
            consecutiveYears++;
          } else {
            // 如果當年沒配，但再前一年有，可能只是今年還沒公佈？
            // 嚴格來說，連續配息是指「不中斷」。如果中間斷掉就停。
            // 考慮到發放日期的時間差，如果是今年的資料還沒出來，不應該算斷掉。
            // 但我們是從去年開始算 (currentYear - 1)，通常都已經發了。
            // 簡單起見，一旦遇到 0 就停止。
            break;
          }
        }

        // 如果最新的殖利率是 0，嘗試用去年的配息計算
        if (dividendYield === 0 && latestPrice.close > 0) {
          const lastYearDiv = dividendsByYear.get(currentYear - 1) || 0;
          dividendYield = (lastYearDiv / latestPrice.close) * 100;
        }
      }

      results.push({
        ticker,
        name: stockNames.get(ticker) || ticker,
        currentPrice: latestPrice.close || 0,
        currentPB,
        greenThreshold: pb25,
        gapToThreshold: pb25 > 0 ? ((currentPB - pb25) / pb25) * 100 : 0,
        isGreenZone,
        dividendYield: Math.round(dividendYield * 100) / 100,
        consecutiveYears,
        roe: Math.round(roe * 100) / 100,
        avgRoe3Y: 0, // 需要歷史資料計算
        eps: 0,
        epsGrowth: 0,
        isRoeStable: roe > 5,
        averageVolume20d: Math.round(avgVolume20d / 1000),
        isLiquid,
        isSafe: roe > 5 && isLiquid,
        isLongTermInvest: isGreenZone && isLiquid,
        retailCountCurrent: 0, // FinMind 免費版無籌碼資料
        retailCountPrevious: 0,
        isRetailDecreasing: false,
        monthlyTrendDesc: "資料來源: FinMind",
        dailyPullbackDesc: currentPB < pb50 ? "低於中位數" : "高於中位數"
      });

      console.log(`${progress} ${ticker}: PB=${currentPB.toFixed(2)}, 便宜=${isGreenZone}`);

    } catch (error) {
      console.error(`${progress} ${ticker} 處理失敗:`, error);
    }
  }

  console.log(`[FinMind] 掃描完成: ${results.length}/${tickers.length} 檔成功`);
  console.log(`[FinMind] 速率狀態: 剩餘 ${rateLimiter.getStatus().remaining} 次請求`);

  // 排序：綠區優先，再依 ROE 排序
  return results.sort((a, b) => {
    if (a.isGreenZone && !b.isGreenZone) return -1;
    if (!a.isGreenZone && b.isGreenZone) return 1;
    return b.roe - a.roe;
  });
};

// 匯出速率限制狀態（供 UI 顯示）
export const getRateLimitStatus = () => rateLimiter.getStatus();

// ============================================
// 大盤位階掃描
// ============================================

import { MarketResult, MARKET_TICKERS } from "../types";

// 台股指數對應表（FinMind 使用的代碼）
const MARKET_TICKER_MAP: Record<string, { finmindId: string; name: string }> = {
  '^TWII': { finmindId: 'TAIEX', name: '台股加權指數' },
  '0050.TW': { finmindId: '0050', name: '元大台灣50' },
  '0056.TW': { finmindId: '0056', name: '元大高股息' },
  '006208.TW': { finmindId: '006208', name: '富邦台50' },
  '00878.TW': { finmindId: '00878', name: '國泰永續高股息' }
};

/**
 * 計算移動平均線
 */
const calculateMA = (prices: number[], period: number): number => {
  if (prices.length < period) return prices[prices.length - 1] || 0;
  const slice = prices.slice(-period);
  return slice.reduce((sum, p) => sum + p, 0) / period;
};

/**
 * 計算價格位階 (0-100)
 */
const calculatePriceLevel = (
  currentPrice: number,
  yearlyLow: number,
  yearlyHigh: number
): number => {
  if (yearlyHigh === yearlyLow) return 50;
  const level = ((currentPrice - yearlyLow) / (yearlyHigh - yearlyLow)) * 100;
  return Math.max(0, Math.min(100, level));
};

/**
 * 判斷市場狀態
 */
const determineMarketStatus = (
  priceLevel: number,
  deviationFromYearly: number
): 'crisis_buy' | 'bull_pullback' | 'neutral' | 'overheated' => {
  if (priceLevel < 20 || deviationFromYearly < -15) return 'crisis_buy';
  if (priceLevel > 80 || deviationFromYearly > 15) return 'overheated';
  if (priceLevel >= 50 && priceLevel <= 70) return 'bull_pullback';
  return 'neutral';
};

/**
 * 掃描大盤位階（使用 FinMind 計算，不需 Gemini）
 */
export const scanMarketStatus = async (): Promise<MarketResult[]> => {
  const results: MarketResult[] = [];

  console.log('[FinMind] 開始掃描大盤位階...');

  for (const ticker of MARKET_TICKERS) {
    const mapping = MARKET_TICKER_MAP[ticker];
    if (!mapping) continue;

    try {
      // 取得一年的歷史價格
      const today = new Date();
      const oneYearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
      const startDate = oneYearAgo.toISOString().split('T')[0];

      // 根據是否為指數選擇不同的 dataset
      let dataset = 'TaiwanStockPrice';
      let dataId = mapping.finmindId;

      if (ticker === '^TWII') {
        dataset = 'TaiwanStockTotalMarketIndex';
        dataId = 'TAIEX';
      }

      const priceData = await fetchFinMindData(dataset, dataId, startDate);

      if (!priceData || priceData.length === 0) {
        console.warn(`[FinMind] ${ticker}: 無資料`);
        continue;
      }

      // 整理價格資料
      const prices = priceData.map((d: any) => parseFloat(d.close || d.price || 0));
      const currentPrice = prices[prices.length - 1];
      const yearlyHigh = Math.max(...prices);
      const yearlyLow = Math.min(...prices);

      // 計算均線
      const ma60 = calculateMA(prices, 60);   // 季線
      const ma240 = calculateMA(prices, 240); // 年線

      // 計算指標
      const priceLevel = calculatePriceLevel(currentPrice, yearlyLow, yearlyHigh);
      const deviationFromYearly = ((currentPrice - ma240) / ma240) * 100;
      const deviationFromQuarterly = ((currentPrice - ma60) / ma60) * 100;
      const drawdownFromHigh = ((currentPrice - yearlyHigh) / yearlyHigh) * 100;

      // 判斷狀態
      const status = determineMarketStatus(priceLevel, deviationFromYearly);

      // 生成信號和描述
      let signal = '';
      let description = '';

      switch (status) {
        case 'crisis_buy':
          signal = '危機入場';
          description = `目前位於年度低點附近，偏離年線 ${deviationFromYearly.toFixed(1)}%，可考慮分批布局`;
          break;
        case 'overheated':
          signal = '過熱警示';
          description = `已接近年度高點，偏離年線 ${deviationFromYearly.toFixed(1)}%，建議減碼觀望`;
          break;
        case 'bull_pullback':
          signal = '多頭回檔';
          description = `處於季線支撐區間，技術面偏多，可留意拉回買點`;
          break;
        default:
          signal = '中性觀望';
          description = `位於合理區間，建議依個股基本面選股`;
      }

      results.push({
        ticker,
        name: mapping.name,
        currentPrice,
        priceLevel,
        deviationFromYearly: Math.round(deviationFromYearly * 100) / 100,
        deviationFromQuarterly: Math.round(deviationFromQuarterly * 100) / 100,
        drawdownFromHigh: Math.round(drawdownFromHigh * 100) / 100,
        dividendYield: 0, // 需另外查詢
        status,
        signal,
        description
      });

      console.log(`[FinMind] ${mapping.name}: 位階=${priceLevel.toFixed(0)}%, 狀態=${signal}`);

    } catch (error) {
      console.error(`[FinMind] ${ticker} 處理失敗:`, error);
    }
  }

  console.log(`[FinMind] 大盤掃描完成: ${results.length}/${MARKET_TICKERS.length} 檔`);
  return results;
};

