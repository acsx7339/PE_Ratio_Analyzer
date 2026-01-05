import { useState, useCallback } from 'react';
import { useFinancialScanner } from './useFinancialScanner';
import { useMarketStatus } from './useMarketStatus';
import { useMarketNews } from './useMarketNews';

interface UseGlobalScanResult {
    loading: boolean;
    error: string | null;
    scan: () => Promise<void>;
}

export const useGlobalScan = (
    financialScan: () => Promise<void>,
    marketScan: () => Promise<void>,
    longTermScan: () => Promise<void>,
    newsScan: () => Promise<void>
): UseGlobalScanResult => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const scan = useCallback(async () => {
        setError(null);
        setLoading(true);

        try {
            // Execute sequentially to avoid "Rpc failed due to xhr error"
            // 1. Market Status (Fastest)
            await marketScan();

            // 2. Financial Scan
            await financialScan();

            // 3. Long Term Scan
            await longTermScan();

            // 4. News (Slowest, do last)
            await newsScan();
        } catch (err) {
            console.error('Global scan encountered a critical error', err);
            setError('部分掃描發生錯誤，請檢查網路連線後重試。');
        } finally {
            setLoading(false);
        }
    }, [financialScan, marketScan, longTermScan, newsScan]);

    return { loading, error, scan };
};
