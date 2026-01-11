import 'dotenv/config';
import axios from 'axios';
import { getDb, getOrCreateStock, upsertStockDailyData } from '../server/db';
import { sql } from 'drizzle-orm';
import { stockDailyData } from '../drizzle/schema';

// TWSE API 基本設定
const TWSE_BASE_URL = 'https://openapi.twse.com.tw/v1';

// 批次處理設定
const BATCH_SIZE = 100;
const DELAY_BETWEEN_BATCHES = 1000;

// 工具函數：延遲
function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// 工具函數：轉換民國年日期 (1150109 -> 2026-01-09)
function parseTwseDate(twseDate: string): string {
    // 預期格式: YYYYMMDD (其中 YYYY 是民國年，如 1150109)
    const cleanDate = twseDate.replace(/\//g, '');
    const yearPart = cleanDate.length === 7 ? cleanDate.substring(0, 3) : cleanDate.substring(0, 2);
    const monthPart = cleanDate.substring(cleanDate.length - 4, cleanDate.length - 2);
    const dayPart = cleanDate.substring(cleanDate.length - 2);

    const year = parseInt(yearPart) + 1911;
    return `${year}-${monthPart}-${dayPart}`;
}

interface TWSEStockDay {
    Date: string;
    Code: string;
    Name: string;
    TradeVolume: string;
    TradeValue: string;
    OpeningPrice: string;
    HighestPrice: string;
    LowestPrice: string;
    ClosingPrice: string;
    Change: string;
    Transaction: string;
}

interface TWSEPBR {
    Date: string;
    Code: string;
    Name: string;
    PEratio: string;
    DividendYield: string;
    PBratio: string;
}

// ========== 步驟 1: 下載資料 ==========
export async function downloadTWSEStockDayData(): Promise<TWSEStockDay[]> {
    console.log('\n📋 Downloading daily stock data from TWSE OpenAPI...');
    const response = await axios.get(`${TWSE_BASE_URL}/exchangeReport/STOCK_DAY_ALL`);
    return response.data as TWSEStockDay[];
}

export async function downloadTWSEPBRData(): Promise<TWSEPBR[]> {
    console.log('\n📊 Downloading PBR data from TWSE OpenAPI...');
    const response = await axios.get(`${TWSE_BASE_URL}/exchangeReport/BWIBBU_ALL`);
    return response.data as TWSEPBR[];
}

// ========== 步驟 3: 處理並儲存 ==========
export async function processAndSaveTWSEData(
    stockDayData: TWSEStockDay[],
    pbrData: TWSEPBR[]
): Promise<void> {
    console.log('\n💾 Processing and saving data to database...');

    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // 0. 清除無效日期的資料 (年份 < 1900)
    console.log('🧹 Cleaning up invalid date records...');
    await db.delete(stockDailyData).where(sql`date < '1900-01-01'`);

    // 建立 PBR Map
    const pbrMap = new Map<string, TWSEPBR>();
    pbrData.forEach(item => pbrMap.set(item.Code, item));

    // 分組
    const stockGroups = new Map<string, TWSEStockDay[]>();
    stockDayData.forEach(item => {
        if (!stockGroups.has(item.Code)) stockGroups.set(item.Code, []);
        stockGroups.get(item.Code)!.push(item);
    });

    const totalStocks = stockGroups.size;
    let processedStocks = 0;

    console.log(`Total stocks to process: ${totalStocks}`);

    const stockCodes = Array.from(stockGroups.keys());

    for (let i = 0; i < stockCodes.length; i += BATCH_SIZE) {
        const batch = stockCodes.slice(i, i + BATCH_SIZE);
        console.log(`📦 Processing batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(stockCodes.length / BATCH_SIZE)}`);

        for (const code of batch) {
            try {
                const records = stockGroups.get(code)!;
                const firstRecord = records[0];
                const market = code.startsWith('00') ? 'ETF' : 'TSE';

                // Ensure stock exists
                const stock = await getOrCreateStock(
                    code,
                    firstRecord.Name,
                    market,
                    market === 'ETF' ? 'ETF' : '一般股票'
                );

                const pbr = pbrMap.get(code);

                for (const record of records) {
                    const closePrice = parseFloat(record.ClosingPrice);
                    if (isNaN(closePrice)) continue;

                    // Convert Date!
                    const correctDate = parseTwseDate(record.Date);
                    // Check if PBR data date matches (approx) or just use it as latest
                    // TWSE API data is usually aligned (same day)

                    await upsertStockDailyData({
                        stockId: stock.id,
                        date: correctDate,
                        closePrice: record.ClosingPrice,
                        pbr: pbr?.PBratio && pbr.PBratio !== '-' ? pbr.PBratio : null,
                        dividendYield: pbr?.DividendYield && pbr.DividendYield !== '-' ? pbr.DividendYield : null,
                        tradingVolume: record.TradeVolume ? parseInt(record.TradeVolume.replace(/,/g, '')) : null,
                        // Null for others
                        roe: null,
                        consecutiveDividendYears: null,
                        retailOwnershipRatio: null,
                        ma60: null,
                        ma240: null
                    });
                }
                processedStocks++;
            } catch (error: any) {
                console.error(`  ❌ Failed to process ${code}:`, error.message);
            }
        }
        await delay(DELAY_BETWEEN_BATCHES);
    }
    console.log(`\n✅ Successfully processed ${processedStocks}/${totalStocks} stocks.`);
}

async function main() {
    try {
        console.log('╔════════════════════════════════════════╗');
        console.log('║  TWSE OpenAPI Snapshot Import          ║');
        console.log('╚════════════════════════════════════════╝');

        const dayData = await downloadTWSEStockDayData();
        const pbrData = await downloadTWSEPBRData();
        await processAndSaveTWSEData(dayData, pbrData);

        process.exit(0);
    } catch (e: any) {
        console.error(e);
        process.exit(1);
    }
}

main();
