import { downloadStockList, saveStockInfo } from './data-import';

async function main() {
    console.log('╔════════════════════════════════════════╗');
    console.log('║  僅匯入股票清單                       ║');
    console.log('╚════════════════════════════════════════╝\n');

    try {
        const stocks = await downloadStockList();
        await saveStockInfo(stocks);

        console.log('\n✅ Stock list import completed!');
        process.exit(0);
    } catch (error: any) {
        console.error('\n💥 Error:', error.message);
        process.exit(1);
    }
}

main();
