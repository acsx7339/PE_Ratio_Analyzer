
import 'dotenv/config';
import { getFinmindPrice } from '../server/services/externalApis';

async function testFinmind() {
    console.log('Testing FinMind API for 2881 (Fubon Financial)...');
    try {
        const data = await getFinmindPrice('2881', '2025-01-01', '2025-01-10');
        console.log('Result:', data);
        if (data.data && data.data.length > 0) {
            console.log('Creating history backfill strategy: SUCCESS');
        } else {
            console.log('Creating history backfill strategy: NO DATA');
        }
    } catch (e: any) {
        console.error('FinMind Error:', e.message);
        if (e.response) {
            console.error('Status:', e.response.status);
            console.error('Data:', e.response.data);
        }
    }
}

testFinmind();
