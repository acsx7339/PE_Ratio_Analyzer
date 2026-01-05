export const MARKET_STATUS_STYLES = {
    crisis_buy: 'bg-emerald-600 text-white shadow-lg ring-2 ring-emerald-100',
    bull_pullback: 'bg-indigo-600 text-white shadow-lg ring-4 ring-indigo-100',
    overheated: 'bg-rose-600 text-white shadow-lg ring-2 ring-rose-100',
    neutral: 'bg-slate-200 text-slate-600',
} as const;

export const getMarketStatusStyle = (status: string): string => {
    return MARKET_STATUS_STYLES[status as keyof typeof MARKET_STATUS_STYLES] || MARKET_STATUS_STYLES.neutral;
};

export const getMarketStatusLabel = (status: string, deviation: number): string => {
    if (status === 'bull_pullback') {
        return deviation < 0 ? '季線黃金進場 (生命線下)' : '季線支撐佈局 (接近生命線)';
    }

    switch (status) {
        case 'crisis_buy':
            return '鑽石買點 (極度便宜)';
        case 'overheated':
            return '市場過熱 (風險警戒)';
        default:
            return '中性觀望';
    }
};
