import { useState, useCallback } from 'react';
import { fetchMarketNews } from '../services/geminiService';
import { NewsItem, MarketPulse } from '../types';
import { logError, getUserFriendlyMessage } from '../utils/errorHandler';
import { ERROR_MESSAGES } from '../constants/uiConstants';

export const useMarketNews = () => {
    const [loading, setLoading] = useState(false);
    const [news, setNews] = useState<NewsItem[] | null>(null);
    const [pulse, setPulse] = useState<MarketPulse | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchMarketNews();
            setNews(data.news);
            setPulse(data.pulse);
        } catch (e) {
            const err = e as Error;
            logError(err, 'Market news fetcher');
            const message = getUserFriendlyMessage(err) || ERROR_MESSAGES.scanFailed;
            setError(message);
        } finally {
            setLoading(false);
        }
    }, []);

    return { loading, news, pulse, error, fetch };
};
