import 'dotenv/config';
import axios from 'axios';
import { getDb, getOrCreateStock, upsertStockDailyData, upsertMarketIndex } from '../server/db';
import { calculateMovingAverage } from '../server/utils/utils';

// 環境變數
const FUGLE_API_KEY = process.env.FUGLE_API_KEY;
const FINMIND_TOKEN = process.env.FINMIND_TOKEN;

const FUGLE_BASE_URL = 'https://api.fugle.tw/marketdata/v1.0';
const FINMIND_BASE_URL = 'https://api.finmindtrade.com/api/v4';

// 批次處理設定
const BATCH_SIZE = 50;
const BATCH_DELAY = 10000; // 10 秒
const API_CALL_DELAY = 200; // API 調用之間的延遲 (毫秒)

// 進度追蹤
let totalStocks = 0;
let processedStocks = 0;
let errors: Array<{ symbol: string; error: string }> = [];

// 工具函數：延遲
function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// 工具函數：安全的 API 調用
async function safeApiCall<T>(
    apiCall: () => Promise<T>,
    retries = 3
): Promise<T | null> {
    for (let i = 0; i < retries; i++) {
        try {
            await delay(API_CALL_DELAY);
            return await apiCall();
        } catch (error: any) {
            console.error(`API call failed (attempt ${i + 1}/${retries}):`, error.message);
            if (i === retries - 1) return null;
            await delay(1000 * (i + 1)); // 指數退避
        }
    }
    return null;
}

// ========== 步驟 1: 下載股票清單 ==========
interface FinmindStockInfo {
    stock_id: string;
    stock_name: string;
    industry_category: string;
    type: string; // 上市、上櫃
}

export async function downloadStockList(): Promise<FinmindStockInfo[]> {
    console.log('\n📋 Step 1: Downloading stock list from FinMind...');

    if (!FINMIND_TOKEN) {
        throw new Error('FINMIND_TOKEN not configured');
    }

    try {
        const response = await axios.get(`${FINMIND_BASE_URL}/data`, {
            params: {
                dataset: 'TaiwanStockInfo',
                token: FINMIND_TOKEN,
            },
        });

        const stocks = response.data.data as FinmindStockInfo[];
        console.log(`✓ Downloaded ${stocks.length} stocks`);

        // 查看前幾筆資料以了解 type 的值
        if (stocks.length > 0) {
            console.log('Sample stock:', stocks[0]);
        }

        // 篩選上市和上櫃股票 (不篩選，保留所有股票)
        const filteredStocks = stocks.filter(s =>
            s.stock_id && s.stock_name // 只要有代號和名稱即可
        );

        console.log(`✓ Filtered to ${filteredStocks.length} stocks`);
        return filteredStocks;
    } catch (error: any) {
        console.error('❌ Failed to download stock list:', error.message);
        throw error;
    }
}

// ========== 步驟 2: 儲存股票基本資料 ==========
export async function saveStockInfo(stocks: FinmindStockInfo[]): Promise<void> {
    console.log('\n💾 Step 2: Saving stock information to database...');

    // Check DATABASE_URL
    if (!process.env.DATABASE_URL) {
        throw new Error('DATABASE_URL not configured in environment variables');
    }

    console.log('  Database URL configured');

    const db = await getDb();
    if (!db) {
        console.error('  Failed to connect to database');
        throw new Error('Database not available');
    }

    console.log('  Database connection established');

    let saved = 0;
    for (const stock of stocks) {
        try {
            const created = await getOrCreateStock(
                stock.stock_id,
                stock.stock_name,
                stock.type === 'twse' ? 'TSE' : stock.type === 'tpex' ? 'OTC' : 'OTHER',
                stock.industry_category
            );
            saved++;

            if (saved % 100 === 0) {
                console.log(`  Saved ${saved}/${stocks.length} stocks...`);
            }
        } catch (error: any) {
            console.error(`  Error saving ${stock.stock_id}:`, error.message);
        }
    }

    console.log(`✓ Saved ${saved}/${stocks.length} stocks to database`);
}

// ========== 步驟 3: 下載歷史價格 ==========
interface FinmindPriceData {
    date: string;
    stock_id: string;
    Trading_Volume: number;
    Trading_money: number;
    open: number;
    max: number;
    min: number;
    close: number;
    spread: number;
    Trading_turnover: number;
}

export async function downloadHistoricalPrices(
    symbol: string,
    startDate: string,
    endDate: string
): Promise<FinmindPriceData[]> {
    if (!FINMIND_TOKEN) {
        throw new Error('FINMIND_TOKEN not configured');
    }

    const result = await safeApiCall(async () => {
        const response = await axios.get(`${FINMIND_BASE_URL}/data`, {
            params: {
                dataset: 'TaiwanStockPrice',
                token: FINMIND_TOKEN,
                stock_id: symbol,
                start_date: startDate,
                end_date: endDate,
            },
        });
        return response.data.data as FinmindPriceData[];
    });

    return result || [];
}

// ========== 步驟 4: 下載財務指標 ==========
interface FinmindPBRData {
    date: string;
    stock_id: string;
    PBR: number;
}

interface FinmindDividendData {
    stock_id: string;
    date: string;
    dividend: number;
    year: number;
}

export async function downloadPBR(
    symbol: string,
    startDate: string,
    endDate: string
): Promise<FinmindPBRData[]> {
    if (!FINMIND_TOKEN) return [];

    const result = await safeApiCall(async () => {
        const response = await axios.get(`${FINMIND_BASE_URL}/data`, {
            params: {
                dataset: 'TaiwanStockPBR',
                token: FINMIND_TOKEN,
                stock_id: symbol,
                start_date: startDate,
                end_date: endDate,
            },
        });
        return response.data.data as FinmindPBRData[];
    });

    return result || [];
}

export async function downloadDividend(symbol: string): Promise<FinmindDividendData[]> {
    if (!FINMIND_TOKEN) return [];

    const result = await safeApiCall(async () => {
        const response = await axios.get(`${FINMIND_BASE_URL}/data`, {
            params: {
                dataset: 'TaiwanStockDividend',
                token: FINMIND_TOKEN,
                stock_id: symbol,
            },
        });
        return response.data.data as FinmindDividendData[];
    });

    return result || [];
}

// ========== 步驟 5: 整合並儲存每日資料 ==========
export async function processAndSaveStockData(
    symbol: string,
    stockId: number,
    startDate: string,
    endDate: string
): Promise<void> {
    try {
        // 下載價格資料
        const priceData = await downloadHistoricalPrices(symbol, startDate, endDate);
        if (priceData.length === 0) {
            console.log(`  ⚠️  No price data for ${symbol}`);
            return;
        }

        // 下載 PBR 資料
        const pbrData = await downloadPBR(symbol, startDate, endDate);
        const pbrMap = new Map(pbrData.map(d => [d.date, d.PBR]));

        // 計算移動平均線
        const prices = priceData.map(d => d.close);

        // 處理每一天的資料
        for (let i = 0; i < priceData.length; i++) {
            const price = priceData[i];

            // 計算 MA60 和 MA240
            const ma60 = i >= 59 ? calculateMovingAverage(prices.slice(Math.max(0, i - 59), i + 1), 60) : null;
            const ma240 = i >= 239 ? calculateMovingAverage(prices.slice(Math.max(0, i - 239), i + 1), 240) : null;

            await upsertStockDailyData({
                stockId,
                date: price.date,
                closePrice: price.close.toString(),
                pbr: pbrMap.get(price.date)?.toString() || null,
                roe: null, // ROE 需要另外處理
                dividendYield: null, // 殖利率需要另外計算
                consecutiveDividendYears: null,
                retailOwnershipRatio: null,
                ma60: ma60?.toString() || null,
                ma240: ma240?.toString() || null,
                tradingVolume: price.Trading_Volume || null,
            });
        }

        processedStocks++;
        console.log(`  ✓ ${symbol} (${processedStocks}/${totalStocks}) - ${priceData.length} days`);
    } catch (error: any) {
        errors.push({ symbol, error: error.message });
        console.error(`  ❌ Failed to process ${symbol}:`, error.message);
    }
}

// ========== 步驟 6: 批次處理所有股票 ==========
export async function importAllStockData(startDate: string, endDate: string): Promise<void> {
    console.log('\n🚀 Starting bulk data import...');
    console.log(`Date range: ${startDate} to ${endDate}`);

    // 1. 下載並儲存股票清單
    const stocks = await downloadStockList();
    await saveStockInfo(stocks);

    // 2. 取得資料庫中的股票（確保有 ID）
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    totalStocks = stocks.length;
    processedStocks = 0;

    console.log(`\n📊 Step 3: Processing historical data for ${totalStocks} stocks...`);
    console.log(`Batch size: ${BATCH_SIZE}, Delay: ${BATCH_DELAY}ms`);

    // 3. 分批處理
    for (let i = 0; i < stocks.length; i += BATCH_SIZE) {
        const batch = stocks.slice(i, i + BATCH_SIZE);
        console.log(`\n📦 Processing batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(stocks.length / BATCH_SIZE)}`);

        for (const stock of batch) {
            const dbStock = await getOrCreateStock(
                stock.stock_id,
                stock.stock_name,
                stock.type === '上市' ? 'TSE' : 'OTC',
                stock.industry_category
            );

            if (dbStock) {
                await processAndSaveStockData(stock.stock_id, dbStock.id, startDate, endDate);
            }
        }

        // 批次之間延遲
        if (i + BATCH_SIZE < stocks.length) {
            console.log(`⏳ Waiting ${BATCH_DELAY / 1000}s before next batch...`);
            await delay(BATCH_DELAY);
        }
    }

    // 4. 顯示結果
    console.log('\n' + '='.repeat(50));
    console.log('📊 Import Summary');
    console.log('='.repeat(50));
    console.log(`Total stocks: ${totalStocks}`);
    console.log(`Successfully processed: ${processedStocks}`);
    console.log(`Errors: ${errors.length}`);

    if (errors.length > 0) {
        console.log('\n❌ Errors:');
        errors.slice(0, 10).forEach(e => {
            console.log(`  ${e.symbol}: ${e.error}`);
        });
        if (errors.length > 10) {
            console.log(`  ... and ${errors.length - 10} more`);
        }
    }

    console.log('\n✅ Data import completed!');
}

// ========== 步驟 7: 下載大盤指數 ==========
export async function downloadMarketIndices(startDate: string, endDate: string): Promise<void> {
    console.log('\n📈 Downloading market indices...');

    const indices = [
        { symbol: '^TWII', name: '加權指數' },
        { symbol: '0050', name: '元大台灣50' },
        { symbol: '0056', name: '元大高股息' },
    ];

    for (const index of indices) {
        console.log(`\n  Processing ${index.name} (${index.symbol})...`);

        try {
            const priceData = await downloadHistoricalPrices(index.symbol, startDate, endDate);

            if (priceData.length === 0) {
                console.log(`    ⚠️  No data available`);
                continue;
            }

            const prices = priceData.map(d => d.close);

            for (let i = 0; i < priceData.length; i++) {
                const price = priceData[i];
                const ma60 = i >= 59 ? calculateMovingAverage(prices.slice(Math.max(0, i - 59), i + 1), 60) : null;
                const ma240 = i >= 239 ? calculateMovingAverage(prices.slice(Math.max(0, i - 239), i + 1), 240) : null;

                await upsertMarketIndex({
                    symbol: index.symbol,
                    date: price.date,
                    closePrice: price.close.toString(),
                    ma60: ma60?.toString() || null,
                    ma240: ma240?.toString() || null,
                });
            }

            console.log(`    ✓ Saved ${priceData.length} days`);
        } catch (error: any) {
            console.log(`    ❌ Error: ${error.message}`);
        }
    }
}

// ========== 主執行函數 ==========
export async function main() {
    try {
        console.log('╔════════════════════════════════════════╗');
        console.log('║  台股資料批次匯入工具                 ║');
        console.log('╚════════════════════════════════════════╝');

        // 檢查環境變數
        if (!FINMIND_TOKEN) {
            throw new Error('FINMIND_TOKEN not set in environment variables');
        }

        // 設定日期範圍 (過去1年)
        const endDate = new Date().toISOString().split('T')[0];
        const startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        // 執行匯入
        await importAllStockData(startDate, endDate);

        // 下載大盤指數
        await downloadMarketIndices(startDate, endDate);

        console.log('\n🎉 All tasks completed successfully!');
        process.exit(0);
    } catch (error: any) {
        console.error('\n💥 Fatal error:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

// 執行
// Note: This file is imported by other scripts, main execution happens in those files

