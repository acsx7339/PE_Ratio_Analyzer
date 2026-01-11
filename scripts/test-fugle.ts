
import 'dotenv/config';
import axios from 'axios';

async function testFugle() {
    console.log('Testing Fugle API...');
    const token = process.env.FUGLE_API_KEY;
    if (!token || token === 'YOUR_FUGLE_API_KEY') {
        console.error('FUGLE_API_KEY is not set or is default!');
        return;
    }

    try {
        // Fugle Market Data API v1
        // Endpoint: /intraday/quote/{symbol} or /historical/candle/{symbol}
        // Note: New Fugle API (v0.3 or v1) often requires paid for historical?
        // Let's try standardized endpoints.
        // https://api.fugle.tw/marketdata/v1.0/stock/historical/candles/2881

        const response = await axios.get(`https://api.fugle.tw/marketdata/v1.0/stock/historical/candles/2881`, {
            headers: { 'X-API-KEY': token },
            params: {
                from: '2025-01-01',
                to: '2025-01-10',
                fields: 'open,high,low,close,volume,turnover,change'
            }
        });

        console.log('Fugle Response Status:', response.status);
        console.log('Data:', response.data);
    } catch (e: any) {
        console.error('Fugle Error:', e.message);
        if (e.response) console.error('Data:', e.response.data);
    }
}

testFugle();
