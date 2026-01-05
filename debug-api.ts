/**
 * 調試腳本 - 查看 FinMind API 原始數據格式
 */

import {
    getStockInfo,
    getStockPrice,
    getFinancialStatements,
    getDividendData,
    getShareholderData,
} from './services/taiwanStockAPI';

async function debugAPI() {
    const ticker = '2881'; // 富邦金

    console.log('=== 調試 FinMind API 數據格式 ===\n');

    // 1. 股票資訊
    console.log('【1】股票基本資訊：');
    const info = await getStockInfo(ticker);
    console.log(JSON.stringify(info, null, 2));
    console.log('\n---\n');

    // 2. 股價（最近5天）
    console.log('【2】股價資料（最近5天）：');
    const prices = await getStockPrice(ticker, 5);
    console.log(JSON.stringify(prices.slice(0, 2), null, 2)); // 只顯示前2筆
    console.log(`...共 ${prices.length} 筆\n`);
    console.log('---\n');

    // 3. 財務報表
    console.log('【3】財務報表（最新3筆）：');
    const financials = await getFinancialStatements(ticker);
    console.log(JSON.stringify(financials.slice(0, 3), null, 2));
    console.log(`...共 ${financials.length} 筆\n`);
    console.log('---\n');

    // 4. 股利資料
    console.log('【4】股利資料（最新5筆）：');
    const dividends = await getDividendData(ticker);
    console.log(JSON.stringify(dividends.slice(0, 5), null, 2));
    console.log(`...共 ${dividends.length} 筆\n`);
    console.log('---\n');

    // 5. 籌碼資料
    console.log('【5】籌碼資料（最新3筆）：');
    const shareholder = await getShareholderData(ticker);
    console.log(JSON.stringify(shareholder.slice(0, 3), null, 2));
    console.log(`...共 ${shareholder.length} 筆\n`);
}

debugAPI().then(() => {
    console.log('\n=== 調試完成 ===');
    process.exit(0);
}).catch(error => {
    console.error('調試失敗:', error);
    process.exit(1);
});
