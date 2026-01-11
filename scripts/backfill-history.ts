
import 'dotenv/config';
import axios from 'axios';
import { getDb, getOrCreateStock, upsertStockDailyData, getStockDailyDataRange } from '../server/db';
import { calculateMovingAverage } from '../server/utils/utils';

// 目標股票：金融股 + 大盤指數
const TARGET_STOCKS = [
    '2881', '2882', '2886', '2891', '2884', '2892', '2880', '5880',
    '2885', '2890', '2883', '2887', '2888', '2889', '5876', '2801',
    '2834', '2812', '2809', '2845',
    '0050', '0056'
];

const FUGLE_API_KEY = process.env.FUGLE_API_KEY;
// Fugle V1 historical limit might be 1 year or less per call?
// Let's safe-guard with 300 days? Or just log if it fails.
const HISTORY_DAYS = 360;

function delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchFugleHistory(symbol: string) {
    if (!FUGLE_API_KEY) throw new Error('FUGLE_API_KEY not found');

    const today = new Date();
    const fromDate = new Date(today.getTime() - HISTORY_DAYS * 24 * 60 * 60 * 1000);
    const fromStr = fromDate.toISOString().split('T')[0];
    const toStr = today.toISOString().split('T')[0];

    const url = `https://api.fugle.tw/marketdata/v1.0/stock/historical/candles/${symbol}`;

    // console.log(`   Asking Fugle: ${fromStr} to ${toStr}`);

    try {
        const res = await axios.get(url, {
            headers: { 'X-API-KEY': FUGLE_API_KEY },
            params: { from: fromStr, to: toStr, fields: 'open,high,low,close,volume' }
        });

        return res.data;
    } catch (e: any) {
        if (e.response && e.response.status === 400) {
            console.error(`   API 400 Error: ${JSON.stringify(e.response.data)}`);
        } else {
            console.error(`   Failed to fetch ${symbol}: ${e.message}`);
        }
        return null;
    }
}

async function main() {
    console.log('╔════════════════════════════════════════╗');
    console.log('║  Historical Data Backfill (Fugle API)  ║');
    console.log('╚════════════════════════════════════════╝');

    const db = await getDb();
    if (!db) throw new Error('Database not connected');

    for (const symbol of TARGET_STOCKS) {
        console.log(`\n📉 Processing ${symbol}...`);
        const data = await fetchFugleHistory(symbol);

        if (data && Array.isArray(data.data)) {
            const stock = await getOrCreateStock(symbol, `Backfilled ${symbol}`, 'TSE', 'financial');

            console.log(`   Found ${data.data.length} records.`);

            let savedCount = 0;
            for (const k of data.data) {
                if (k.close === null || k.close === undefined) continue;
                await upsertStockDailyData({
                    stockId: stock.id,
                    date: k.date,
                    closePrice: k.close.toString(),
                    tradingVolume: k.volume,
                    pbr: null,
                    dividendYield: null,
                    roe: null,
                    consecutiveDividendYears: null,
                    retailOwnershipRatio: null,
                    ma60: null,
                    ma240: null
                });
                savedCount++;
            }
            console.log(`   ✓ Saved ${savedCount} daily records.`);

            // --- Calculate MAs ---
            console.log(`   Compute Moving Averages...`);
            const allData = await getStockDailyDataRange(stock.id, new Date('2024-01-01'), new Date());

            // allData is DESC [latest ... oldest]
            // Efficient way:
            const prices = allData.map(d => parseFloat(d.closePrice || '0'));

            // Function to calc MA at specific index
            const getMA = (idx: number, period: number) => {
                if (idx + period > prices.length) return null; // Not enough history for this day
                let sum = 0;
                for (let i = 0; i < period; i++) {
                    sum += prices[idx + i];
                }
                return sum / period;
            };

            let maUpdated = 0;
            for (let i = 0; i < allData.length; i++) {
                // Only update if we have enough data points following this day
                const m60 = getMA(i, 60);
                const m240 = getMA(i, 240);

                if (m60 !== null || m240 !== null) {
                    await upsertStockDailyData({
                        stockId: stock.id,
                        date: allData[i].date as any,
                        closePrice: allData[i].closePrice,
                        ma60: m60 ? m60.toFixed(2) : null,
                        ma240: m240 ? m240.toFixed(2) : null,
                        // Preserve other fields
                        pbr: allData[i].pbr,
                        dividendYield: allData[i].dividendYield,
                        roe: allData[i].roe,
                        tradingVolume: allData[i].tradingVolume,
                        retailOwnershipRatio: allData[i].retailOwnershipRatio,
                        consecutiveDividendYears: allData[i].consecutiveDividendYears
                    });
                    maUpdated++;
                }
            }
            console.log(`   ✓ Updated MAs for ${maUpdated} records.`);

        }

        await delay(1000);
    }

    console.log('\n✅ Backfill & MA Calculation completed.');
    process.exit(0);
}

main();
