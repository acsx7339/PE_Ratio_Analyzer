// Business Logic Constants

// Thresholds
export const THRESHOLDS = {
    greenZone: {
        dividendYears: 5,
        minRoe: 0,
    },
    liquidity: {
        minVolume: 300,
    },
    safetyScore: {
        minDividendYears: 5,
        minRoe: 4,
        minAvgRoe3Y: 8,
    },
} as const;

// Data Limits
export const DATA_LIMITS = {
    newsItems: 6,
    dashboardPreview: 2,
} as const;

// Animation Durations (ms)
export const ANIMATION_DURATIONS = {
    fast: 300,
    medium: 500,
    slow: 700,
    gauge: 1000,
} as const;

// CSS Classes for repeated patterns
export const COMMON_CLASSES = {
    card: 'bg-white rounded-3xl shadow-sm border border-slate-200',
    headerBadge: 'px-3 py-1.5 rounded-full text-[10px] font-black uppercase',
    strategyBadge: 'px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-[0.2em]',
    sectionTitle: 'text-2xl font-black text-slate-800',
    table: 'w-full text-left',
    tableHeader: 'bg-slate-50',
    tableHeaderCell: 'px-6 py-4 text-xs font-bold text-slate-400 uppercase',
} as const;

// API Configuration
export const API_CONFIG = {
    retryAttempts: 3,
    retryDelay: 1000,
    timeout: 30000,
} as const;
