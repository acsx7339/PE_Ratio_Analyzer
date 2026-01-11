
import 'dotenv/config';
import { getOrCreateStock, getStockDailyDataRange } from '../server/db';
import { calculatePercentiles, calculateDeviation } from '../server/utils/utils';

const FINANCIAL_STOCKS = [
    '2881', '2882', '2886', '2891', // Just a subset to test
];

async function testScanner() {
    console.log('Testing Scanner Logic against Local Database...');
    const today = new Date();
    const oneYearAgo = new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000);

    for (const symbol of FINANCIAL_STOCKS) {
        try {
            console.log(`\nAnalyzing ${symbol}...`);
            const stock = await getOrCreateStock(symbol, `Stock ${symbol}`, 'TSE', 'financial');

            // 1. Fetch History
            const dailyData = await getStockDailyDataRange(stock.id, oneYearAgo, today);
            console.log(`   Fetched ${dailyData.length} records.`);

            if (dailyData.length === 0) {
                console.log('   No data.');
                continue;
            }

            const latest = dailyData[0];
            const currentPrice = parseFloat(latest.closePrice || '0');
            const currentPBR = parseFloat(latest.pbr || '0');

            console.log(`   Latest: ${latest.date}, Price: ${currentPrice}, PBR: ${currentPBR}`);
            console.log(`   MA60: ${latest.ma60}, MA240: ${latest.ma240}`);

            // 2. Calc Percentiles
            const estimatedBookValue = currentPBR > 0 ? currentPrice / currentPBR : 0;
            const pbrValues = dailyData.map(d => {
                if (d.pbr) return parseFloat(d.pbr);
                // Fallback using constant BV
                const p = parseFloat(d.closePrice || '0');
                if (estimatedBookValue > 0) return p / estimatedBookValue;
                return 0;
            }).filter(v => v > 0);

            const percentiles = calculatePercentiles(pbrValues);
            console.log(`   PBR Percentiles: P25=${percentiles.p25.toFixed(2)}, P50=${percentiles.p50.toFixed(2)}, P75=${percentiles.p75.toFixed(2)}`);

            if (currentPBR < percentiles.p25) {
                console.log('   ✅ CHEAP (PBR < P25)');
            } else {
                console.log('   ❌ EXPENSIVE/FAIR (PBR >= P25)');
            }

        } catch (e: any) {
            console.error(e);
        }
    }

    process.exit(0);
}

testScanner();
