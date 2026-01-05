/**
 * 台股 API 測試腳本
 * 
 * 執行方式：
 * npx tsx test-taiwan-stock-api.ts
 */

import {
    getStockInfo,
    getCurrentPrice,
    getCompleteStockData,
} from './services/taiwanStockAPI';

async function testAPI() {
    console.log('=================================');
    console.log('台股 API 測試開始');
    console.log('=================================\n');

    // 測試股票：富邦金 (2881)
    const testTicker = '2881';

    try {
        // 測試 1: 獲取股票基本資訊
        console.log(`\n【測試 1】獲取 ${testTicker} 基本資訊...`);
        const info = await getStockInfo(testTicker);
        if (info) {
            console.log('✓ 成功！');
            console.log(`  股票名稱: ${info.stock_name}`);
            console.log(`  產業別: ${info.industry_category}`);
        } else {
            console.log('✗ 失敗：無法獲取資訊');
        }

        // 測試 2: 獲取當前股價
        console.log(`\n【測試 2】獲取 ${testTicker} 當前股價...`);
        const price = await getCurrentPrice(testTicker);
        if (price) {
            console.log('✓ 成功！');
            console.log(`  當前股價: $${price}`);
        } else {
            console.log('✗ 失敗：無法獲取股價');
        }

        // 測試 3: 綜合分析
        console.log(`\n【測試 3】綜合分析 ${testTicker}...`);
        console.log('這需要一些時間，請稍候...\n');

        const complete = await getCompleteStockData(testTicker);
        if (complete) {
            console.log('✓ 成功！');
            console.log('\n===== 完整分析結果 =====');
            console.log(`股票代號: ${complete.ticker}`);
            console.log(`股票名稱: ${complete.name}`);
            console.log(`當前股價: $${complete.currentPrice || 'N/A'}`);
            console.log(`當前 PB: ${complete.currentPB?.toFixed(2) || 'N/A'}`);
            console.log(`PB 25分位: ${complete.pb25?.toFixed(2) || 'N/A'}`);
            console.log(`PB 50分位: ${complete.pb50?.toFixed(2) || 'N/A'}`);
            console.log(`PB 75分位: ${complete.pb75?.toFixed(2) || 'N/A'}`);
            console.log(`ROE: ${complete.roe?.toFixed(2) || 'N/A'}%`);
            console.log(`連續配息: ${complete.consecutiveDividends} 年`);
            console.log(`平均成交量(20日): ${complete.avgVolume20d?.toFixed(0) || 'N/A'} 張`);
            console.log(`散戶人數(本週): ${complete.retailCountCurrent}`);
            console.log(`散戶人數(上週): ${complete.retailCountPrevious}`);
            console.log('========================\n');
        } else {
            console.log('✗ 失敗：無法完成綜合分析');
        }

        // 測試 4: 測試多檔股票
        console.log('\n【測試 4】批次分析多檔金融股...');
        const testTickers = ['2881', '2882', '2880'];
        console.log(`測試股票: ${testTickers.join(', ')}\n`);

        for (const ticker of testTickers) {
            const data = await getCompleteStockData(ticker);
            if (data) {
                console.log(`✓ ${ticker} ${data.name}`);
                console.log(`  股價: $${data.currentPrice?.toFixed(2) || 'N/A'}`);
                console.log(`  PB: ${data.currentPB?.toFixed(2) || 'N/A'}`);
                console.log(`  ROE: ${data.roe?.toFixed(2) || 'N/A'}%`);
                console.log(`  連續配息: ${data.consecutiveDividends} 年\n`);
            } else {
                console.log(`✗ ${ticker} 分析失敗\n`);
            }
        }

        console.log('\n=================================');
        console.log('✓ 所有測試完成！');
        console.log('=================================\n');

    } catch (error) {
        console.error('\n✗ 測試過程發生錯誤:', error);
    }
}

// 執行測試
testAPI().then(() => {
    console.log('測試結束');
    process.exit(0);
}).catch(error => {
    console.error('測試失敗:', error);
    process.exit(1);
});
