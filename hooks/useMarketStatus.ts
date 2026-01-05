import { useState, useCallback } from 'react';
import { scanMarketStatus } from '../services/geminiService';
import { MarketResult } from '../types';
import { logError, getUserFriendlyMessage } from '../utils/errorHandler';
import { ERROR_MESSAGES } from '../constants/uiConstants';

export const useMarketStatus = () => {
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<MarketResult[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    const scan = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await scanMarketStatus();
            setResults(data);
        } catch (e) {
            const err = e as Error;
            logError(err, 'Market status scanner');
            const message = getUserFriendlyMessage(err) || ERROR_MESSAGES.scanFailed;
            setError(message);
        } finally {
            setLoading(false);
        }
    }, []);

    return { loading, results, error, scan };
};
