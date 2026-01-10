/**
 * 統一股票資料服務
 * 
 * 策略：Fugle（主要）→ FinMind（備援）
 * 
 * - Fugle：提供即時行情、成交量（速度快、無限制）
 * - FinMind：提供 PBR、PER、殖利率等財務指標（600次/小時限制）
 */

import { ScannerResult, MarketResult, FINANCIAL_STOCKS, LONG_TERM_STOCKS } from "../types";
import { checkFugleHealth, scanStocksWithFugle, getStockQuote } from "./fugleService";
import { scanFinancialStocks as scanWithFinMind, getRateLimitStatus } from "./finmindService";

// ============================================
// 服務狀態
// ============================================

type DataSource = 'fugle' | 'finmind' | 'hybrid';

interface ServiceStatus {
    fugleAvailable: boolean;
    finmindAvailable: boolean;
    currentSource: DataSource;
    lastCheck: number;
}

let serviceStatus: ServiceStatus = {
    fugleAvailable: false,
    finmindAvailable: true,
    currentSource: 'finmind',
    lastCheck: 0
};

// ============================================
// 服務初始化與健康檢查
// ============================================

/**
 * 檢查所有資料源可用性
 */
export const checkDataSources = async (): Promise<ServiceStatus> => {
    console.log('[StockService] 檢查資料源可用性...');

    // 檢查 Fugle
    try {
        serviceStatus.fugleAvailable = await checkFugleHealth();
    } catch {
        serviceStatus.fugleAvailable = false;
    }

    // FinMind 檢查（透過速率限制狀態）
    const finmindStatus = getRateLimitStatus();
    serviceStatus.finmindAvailable = finmindStatus.remaining > 0;

    // 決定使用哪個資料源
    if (serviceStatus.fugleAvailable && serviceStatus.finmindAvailable) {
        serviceStatus.currentSource = 'hybrid'; // 兩者結合：Fugle 價格 + FinMind 財務
    } else if (serviceStatus.fugleAvailable) {
        serviceStatus.currentSource = 'fugle';
    } else {
        serviceStatus.currentSource = 'finmind';
    }

    serviceStatus.lastCheck = Date.now();

    console.log(`[StockService] 資料源狀態: Fugle=${serviceStatus.fugleAvailable}, FinMind=${serviceStatus.finmindAvailable}`);
    console.log(`[StockService] 使用模式: ${serviceStatus.currentSource}`);

    return serviceStatus;
};

// ============================================
// 主要掃描函數（帶 Fallback）
// ============================================

/**
 * 掃描金融股或長線投資標的
 * 
 * 策略：
 * 1. 嘗試使用 Fugle 取得即時價格
 * 2. 使用 FinMind 取得 PBR/PER/殖利率等財務指標
 * 3. 合併資料回傳
 * 4. 若 Fugle 失敗，完全使用 FinMind
 */
export const scanFinancialStocks = async (
    isBroadMarket: boolean = false
): Promise<ScannerResult[]> => {
    const startTime = Date.now();
    console.log(`[StockService] 開始掃描（模式: ${isBroadMarket ? '長線' : '金融'}）`);

    // 先檢查資料源
    if (Date.now() - serviceStatus.lastCheck > 60000) { // 每分鐘檢查一次
        await checkDataSources();
    }

    try {
        // 策略 1: 混合模式（Fugle 價格 + FinMind 財務）
        if (serviceStatus.currentSource === 'hybrid') {
            console.log('[StockService] 使用混合模式');
            return await scanHybridMode(isBroadMarket);
        }

        // 策略 2: 僅 Fugle（缺少財務指標）
        if (serviceStatus.currentSource === 'fugle') {
            console.log('[StockService] 使用 Fugle 模式（部分資料）');
            const fugleData = await scanStocksWithFugle(isBroadMarket);
            return fugleData.map(d => ({
                ...createEmptyResult(d.ticker || ''),
                ...d
            })) as ScannerResult[];
        }

        // 策略 3: 僅 FinMind（完整資料但有速率限制）
        console.log('[StockService] 使用 FinMind 模式');
        return await scanWithFinMind(isBroadMarket);

    } catch (error) {
        console.error('[StockService] 掃描失敗，嘗試備援:', error);

        // Fallback: 嘗試另一個資料源
        if (serviceStatus.currentSource !== 'finmind') {
            console.log('[StockService] Fallback 至 FinMind');
            return await scanWithFinMind(isBroadMarket);
        }

        throw new Error('所有資料源均不可用');
    } finally {
        console.log(`[StockService] 掃描完成，耗時 ${Date.now() - startTime}ms`);
    }
};

/**
 * 混合模式掃描
 * Fugle 提供即時價格，FinMind 提供財務指標
 */
const scanHybridMode = async (isBroadMarket: boolean): Promise<ScannerResult[]> => {
    // 同時啟動兩邊查詢
    const [finmindResults] = await Promise.all([
        scanWithFinMind(isBroadMarket),
        // Fugle 資料可用於即時價格更新，但這裡先以 FinMind 為主
    ]);

    // 若有 Fugle 資料，可以用來更新即時價格
    // 目前先直接回傳 FinMind 結果（因為它有完整的 PBR 資料）
    return finmindResults;
};

/**
 * 建立空的 ScannerResult（補全缺少的欄位）
 */
const createEmptyResult = (ticker: string): ScannerResult => ({
    ticker,
    name: ticker,
    currentPrice: 0,
    currentPB: 0,
    greenThreshold: 1.0,
    gapToThreshold: 0,
    isGreenZone: false,
    dividendYield: 0,
    consecutiveYears: 0,
    roe: 0,
    avgRoe3Y: 0,
    eps: 0,
    epsGrowth: 0,
    isRoeStable: false,
    averageVolume20d: 0,
    isLiquid: false,
    isSafe: false,
    isLongTermInvest: false,
    retailCountCurrent: 0,
    retailCountPrevious: 0,
    isRetailDecreasing: false,
    monthlyTrendDesc: '',
    dailyPullbackDesc: ''
});

// ============================================
// 匯出服務狀態
// ============================================

export const getServiceStatus = () => ({
    ...serviceStatus,
    finmindRateLimit: getRateLimitStatus()
});

// 預設匯出
export default {
    scanFinancialStocks,
    checkDataSources,
    getServiceStatus
};
