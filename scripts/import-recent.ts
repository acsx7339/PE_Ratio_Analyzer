import { importAllStockData, downloadMarketIndices } from './data-import';

async function main() {
    console.log('╔════════════════════════════════════════╗');
    console.log('║  僅更新近期資料 (最近30天)            ║');
    console.log('╚════════════════════════════════════════╝\n');

    try {
        const endDate = new Date().toISOString().split('T')[0];
        const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        console.log(`Date range: ${startDate} to ${endDate}\n`);

        await importAllStockData(startDate, endDate);
        await downloadMarketIndices(startDate, endDate);

        console.log('\n✅ Recent data update completed!');
        process.exit(0);
    } catch (error: any) {
        console.error('\n💥 Error:', error.message);
        process.exit(1);
    }
}

main();
