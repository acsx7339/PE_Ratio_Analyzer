/**
 * 更新後的掃描服務 - 使用台股 API 取代 Gemini AI
 */

import { ScannerResult } from '../types';
import { getCompleteStockData } from './taiwanStockAPI';

/**
 * 掃描金融股票（使用台股 API）
 */
export async function scanFinancialStocksWithAPI(
    tickers: string[]
): Promise<ScannerResult[]> {
    console.log(`開始掃描 ${tickers.length} 檔金融股...`);

    const results: ScannerResult[] = [];

    // 逐一分析每檔股票
    for (const ticker of tickers) {
        try {
            const stockData = await getCompleteStockData(ticker);

            if (!stockData || !stockData.currentPrice) {
                console.warn(`跳過 ${ticker}：無法獲取數據`);
                continue;
            }

            // 判斷是否在綠區（便宜區間）
            const isGreenZone = stockData.currentPB && stockData.pb25
                ? stockData.currentPB < stockData.pb25
                : false;

            // 計算當前價格位階（0-100%）
            const priceLevel = calculatePriceLevel(
                stockData.currentPB || 0,
                stockData.pb25 || 0,
                stockData.pb90 || 2.0
            );

            // 組裝結果
            const result: ScannerResult = {
                ticker,
                name: stockData.name,
                currentPrice: stockData.currentPrice,
                currentPB: stockData.currentPB || 0,
                pb25: stockData.pb25 || 0,
                pb50: stockData.pb50 || 0,
                pb75: stockData.pb75 || 0,
                pb90: stockData.pb90 || 0,
                dividendYield: 0, // TODO: 從股利資料計算
                consecutiveYears: stockData.consecutiveDividends,
                roe: stockData.roe || 0,
                avgRoe3Y: stockData.roe || 0, // TODO: 計算3年平均
                eps: 0, // TODO: 從財報提取
                epsGrowth: 0, // TODO: 計算EPS成長率
                averageVolume20d: stockData.avgVolume20d,
                isGreenZone,
                priceLevel,
                retailCountCurrent: stockData.retailCountCurrent,
                retailCountPrevious: stockData.retailCountPrevious,
                // 長予投資標的判斷
                isLongTermInvest: false, // 需要更複雜的判斷邏輯
                monthlyTrendDesc: '資料獲取中',
                dailyPullbackDesc: '資料獲取中',
            };

            results.push(result);

            console.log(`✓ ${ticker} ${stockData.name} - PB: ${stockData.currentPB?.toFixed(2)}`);

            // 避免 API 速率限制，每次請求間隔 200ms
            await sleep(200);

        } catch (error) {
            console.error(`分析 ${ticker} 時發生錯誤:`, error);
        }
    }

    console.log(`掃描完成！共 ${results.length} 檔`);
    return results;
}

/**
 * 計算價格位階（0-100%）
 */
function calculatePriceLevel(
    currentPB: number,
    minPB: number,
    maxPB: number
): number {
    if (maxPB <= minPB) return 50;

    const level = ((currentPB - minPB) / (maxPB - minPB)) * 100;
    return Math.max(0, Math.min(100, level));
}

/**
 * 延遲函數
 */
function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 第一關篩選：基本健康度（快速）
 */
export async function round1Filter(
    tickers: string[]
): Promise<string[]> {
    console.log(`第一關篩選：從 ${tickers.length} 檔開始...`);

    const passed: string[] = [];

    for (const ticker of tickers) {
        try {
            const stockData = await getCompleteStockData(ticker);

            if (!stockData) continue;

            // 篩選條件
            const passesFilter =
                stockData.consecutiveDividends >= 3 &&  // 連續配息 >= 3年
                (stockData.roe || 0) > 5 &&             // ROE > 5%
                stockData.avgVolume20d > 300;           // 平均成交量 > 300張

            if (passesFilter) {
                passed.push(ticker);
                console.log(`✓ ${ticker} 通過第一關`);
            }

            await sleep(200);

        } catch (error) {
            console.error(`篩選 ${ticker} 時發生錯誤:`, error);
        }
    }

    console.log(`第一關完成：${passed.length}/${tickers.length} 檔通過`);
    return passed;
}

/**
 * 第二關篩選：財務穩定度（中等）
 */
export async function round2Filter(
    tickers: string[]
): Promise<ScannerResult[]> {
    console.log(`第二關篩選：分析 ${tickers.length} 檔...`);

    const results = await scanFinancialStocksWithAPI(tickers);

    // 篩選條件
    const passed = results.filter(stock =>
        stock.consecutiveYears >= 5 &&       // 連續配息 >= 5年
        stock.avgRoe3Y >= 8 &&               // 3年平均 ROE >= 8%
        stock.isGreenZone === false          // 不在過熱區
    );

    console.log(`第二關完成：${passed.length}/${results.length} 檔通過`);
    return passed;
}

/**
 * 第三關篩選：投資價值（深度）
 */
export async function round3Filter(
    stocks: ScannerResult[]
): Promise<ScannerResult[]> {
    console.log(`第三關篩選：評估 ${stocks.length} 檔投資價值...`);

    // 篩選條件
    const passed = stocks.filter(stock => {
        // 價格在便宜區（PB < 25分位）
        const isUndervalued = stock.currentPB < stock.pb25;

        // 散戶籌碼減少
        const retailDecreasing = stock.retailCountCurrent < stock.retailCountPrevious;

        // ROE 穩定且高
        const goodROE = stock.roe > 10;

        return isUndervalued && retailDecreasing && goodROE;
    });

    console.log(`第三關完成：${passed.length}/${stocks.length} 檔最終通過`);
    return passed;
}

/**
 * 完整漏斗式掃描
 */
export async function funnelScan(
    allTickers: string[]
): Promise<{
    round1: string[];
    round2: ScannerResult[];
    round3: ScannerResult[];
}> {
    console.log('=== 開始漏斗式掃描 ===');

    // 第一關：基本篩選
    const round1Results = await round1Filter(allTickers);

    // 第二關：財務分析
    const round2Results = await round2Filter(round1Results);

    // 第三關：價值評估
    const round3Results = await round3Filter(round2Results);

    console.log('=== 漏斗式掃描完成 ===');
    console.log(`第一關：${round1Results.length} 檔`);
    console.log(`第二關：${round2Results.length} 檔`);
    console.log(`第三關：${round3Results.length} 檔`);

    return {
        round1: round1Results,
        round2: round2Results,
        round3: round3Results,
    };
}
