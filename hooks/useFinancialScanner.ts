import { useState, useCallback } from 'react';
import { scanFinancialStocks } from '../services/geminiService';
import { ScannerResult } from '../types';
import { logError, getUserFriendlyMessage } from '../utils/errorHandler';
import { ERROR_MESSAGES } from '../constants/uiConstants';

export const useFinancialScanner = () => {
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<ScannerResult[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    const scan = useCallback(async (isBroadMarket: boolean = false) => {
        setLoading(true);
        setError(null);
        try {
            const data = await scanFinancialStocks(isBroadMarket);
            setResults(data);
        } catch (e) {
            const err = e as Error;
            logError(err, `${isBroadMarket ? 'Long term' : 'Financial'} scanner`);
            const message = getUserFriendlyMessage(err) || ERROR_MESSAGES.scanFailed;
            setError(message);
        } finally {
            setLoading(false);
        }
    }, []);

    return { loading, results, error, scan };
};
