
import 'dotenv/config';
import { getDb } from '../server/db';
import { sql } from 'drizzle-orm';

async function verify() {
    const db = await getDb();
    if (!db) return;

    const stockCount = await db.execute(sql`SELECT count(*) as count FROM stocks`);
    const dataCount = await db.execute(sql`SELECT count(*) as count FROM stock_daily_data`);
    const dateRange = await db.execute(sql`SELECT min(date) as min_date, max(date) as max_date FROM stock_daily_data`);
    const invalidDates = await db.execute(sql`SELECT count(*) as count FROM stock_daily_data WHERE date < '1900-01-01'`);

    // Check TSMC (2330)
    const tsmc = await db.execute(sql`
        SELECT s.symbol, s.name, d.date, d.close_price, d.pbr, d.dividend_yield 
        FROM stocks s 
        LEFT JOIN stock_daily_data d ON s.id = d.stock_id 
        WHERE s.symbol = '2330'
        ORDER BY d.date DESC 
        LIMIT 10
    `);

    console.log('--- Verification Result ---');
    console.log(`Stocks count: ${stockCount[0].count}`);
    console.log(`Daily Data count: ${dataCount[0].count}`);
    console.log(`Date Range: ${dateRange[0].min_date} ~ ${dateRange[0].max_date}`);
    console.log(`Invalid Dates (year < 1900): ${invalidDates[0].count}`);
    console.log('\nTSMC Data (Last 10 records):');
    console.log(tsmc);
}

verify().then(() => process.exit(0));
