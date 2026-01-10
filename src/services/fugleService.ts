/**
 * Fugle 行情 API 服務（主要資料源）
 * 
 * 使用 REST API 而非 Node.js SDK（瀏覽器相容）
 * 官方文件：https://developer.fugle.tw/docs/data/intro
 */

import { ScannerResult, FINANCIAL_STOCKS, LONG_TERM_STOCKS } from "../types";

// ============================================
// 設定
// ============================================

const FUGLE_API_KEY = process.env.FUGLE_API_KEY || "";
const FUGLE_BASE_URL = "https://api.fugle.tw/marketdata/v1.0/stock";

// ============================================
// REST API 請求函數
// ============================================

/**
 * 發送 Fugle API 請求
 */
const fugleFetch = async (endpoint: string): Promise<any> => {
    if (!FUGLE_API_KEY) {
        throw new Error('[Fugle] 未設定 FUGLE_API_KEY');
    }

    const url = `${FUGLE_BASE_URL}${endpoint}`;

    try {
        const response = await fetch(url, {
            headers: {
                'X-API-KEY': FUGLE_API_KEY,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`Fugle API 錯誤: ${response.status} ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error(`[Fugle] API 請求失敗 (${endpoint}):`, error);
        throw error;
    }
};

// ============================================
// 行情查詢函數
// ============================================

/**
 * 取得股票即時行情快照
 */
export const getStockQuote = async (symbol: string): Promise<any> => {
    try {
        const data = await fugleFetch(`/intraday/quote/${symbol}`);
        return data;
    } catch (error) {
        console.error(`[Fugle] 取得 ${symbol} 報價失敗:`, error);
        throw error;
    }
};

/**
 * 取得股票歷史 K 線資料
 */
export const getStockCandles = async (
    symbol: string,
    from: string,
    to: string
): Promise<any> => {
    try {
        const data = await fugleFetch(`/historical/candles/${symbol}?from=${from}&to=${to}`);
        return data;
    } catch (error) {
        console.error(`[Fugle] 取得 ${symbol} K線失敗:`, error);
        throw error;
    }
};

/**
 * 取得多檔股票快照
 */
export const getMultipleQuotes = async (symbols: string[]): Promise<any[]> => {
    const results: any[] = [];

    for (const symbol of symbols) {
        try {
            const data = await getStockQuote(symbol);
            results.push({ symbol, ...data });
        } catch (error) {
            console.warn(`[Fugle] ${symbol} 查詢失敗，跳過`);
        }
    }

    return results;
};

// ============================================
// 主要掃描函數
// ============================================

/**
 * 使用 Fugle API 掃描股票
 * 注意：Fugle 不提供 PBR/PER，只有價格和成交量資料
 */
export const scanStocksWithFugle = async (
    isBroadMarket: boolean = false
): Promise<Partial<ScannerResult>[]> => {
    const tickers = isBroadMarket ? LONG_TERM_STOCKS : FINANCIAL_STOCKS;
    const results: Partial<ScannerResult>[] = [];

    console.log(`[Fugle] 開始掃描 ${tickers.length} 檔股票...`);

    for (const ticker of tickers) {
        try {
            const quote = await getStockQuote(ticker);

            if (quote) {
                results.push({
                    ticker,
                    name: quote.name || ticker,
                    currentPrice: quote.closePrice || quote.lastPrice || 0,
                    averageVolume20d: quote.avgVolume || 0,
                    isLiquid: (quote.avgVolume || 0) > 100000,
                    // Fugle 不提供以下資料，需要從 FinMind 補充
                    currentPB: undefined,
                    greenThreshold: undefined,
                    dividendYield: undefined,
                    roe: undefined
                });
            }
        } catch (error) {
            console.warn(`[Fugle] ${ticker} 處理失敗`);
        }
    }

    console.log(`[Fugle] 掃描完成: ${results.length}/${tickers.length} 檔`);
    return results;
};

// ============================================
// 健康檢查
// ============================================

/**
 * 檢查 Fugle API 是否可用
 */
export const checkFugleHealth = async (): Promise<boolean> => {
    if (!FUGLE_API_KEY) {
        console.warn('[Fugle] 未設定 API Key');
        return false;
    }

    try {
        // 測試查詢台積電
        await getStockQuote('2330');
        console.log('[Fugle] API 連線正常');
        return true;
    } catch (error) {
        console.error('[Fugle] API 連線失敗:', error);
        return false;
    }
};

export default {
    getStockQuote,
    getStockCandles,
    getMultipleQuotes,
    scanStocksWithFugle,
    checkFugleHealth
};
