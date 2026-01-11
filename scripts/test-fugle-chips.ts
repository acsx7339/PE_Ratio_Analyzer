
import 'dotenv/config';
import axios from 'axios';

async function testFugleChips() {
    const token = process.env.FUGLE_API_KEY;
    if (!token) return console.error('No Token');

    // Test Margin Balance (融資融券) - often a proxy for retail
    // Endpoint might be /marketdata/v1.0/stock/margin/2330?
    // Or /marketdata/v1.0/stock/intraday/quote/2330

    // Official docs usually say:
    // https://api.fugle.tw/marketdata/v1.0/stock/accumulated-turnover/{symbol} ? No.
    // Let's try to fetch standard daily data and see if it includes 'margin'?
    // Previous historical fetch mostly had OHLCV.

    // Let's try searching specific endpoints if they exist in valid paths
    const endpoints = [
        // 'margin', // random guess
        // 'institutional-investors', // random guess
        // 'shareholding', // random guess
    ];

    // Actually, let's just create a general request and inspect response headers/error for hints?
    // No, that doesn't help.

    // Let's assume for now we only have OHLCV. 
    // Retail Ownership usually comes from TDCC. 
    // If we can't get it, we might need to rely on "Volume" or "Price" patterns primarily, 
    // or use "Margin" if available.

    // Let's try to query 'margin' data just to be sure.
    // If not found, I'll recommend using Margin or just Technicals first.

    console.log("Checking Fugle documentation/capabilities via generic probe is hard. Assuming OHLCV only for now.");
}

testFugleChips();
