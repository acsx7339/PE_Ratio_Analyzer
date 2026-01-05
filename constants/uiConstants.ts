// UI Color Classes Constants
export const COLOR_CLASSES = {
    emerald: 'bg-emerald-500',
    indigo: 'bg-indigo-500',
    amber: 'bg-amber-500',
    fuchsia: 'bg-fuchsia-500',
    blue: 'bg-blue-600',
    slate: 'bg-slate-900',
} as const;

// Card Icons
export const CARD_ICONS = {
    financial: 'fa-microscope',
    market: 'fa-chart-area',
    longTerm: 'fa-crown',
    news: 'fa-bolt',
    dashboard: 'fa-rocket',
} as const;

// View Labels
export const VIEW_LABELS = {
    dashboard: '全域戰情室',
    scanner: '金融掃描',
    market: '大盤指南',
    longTerm: '長予投資',
    news: '市場消息',
} as const;

// Strategy Tags
export const STRATEGY_TAGS = {
    valueInvesting: 'VALUE INVESTING',
    macroAnalysis: 'MACRO ANALYSIS',
    premiumStrategy: 'PREMIUM STRATEGY',
    marketInsights: 'MARKET INSIGHTS',
} as const;

// Loading Messages
export const LOADING_MESSAGES = {
    analyzing: '正在分析數據...',
    scanning: '掃描金融股中...',
    marketAnalysis: '分析大盤數據中...',
    newsCollecting: '正在蒐集內線八卦與市場題材...',
    globalScan: '正在掃描全市場...',
    waiting: '等待啟動',
} as const;

// Error Messages
export const ERROR_MESSAGES = {
    scanFailed: '掃描失敗，請稍後重試',
    networkError: '部分掃描發生錯誤，請檢查網路連線後重試。',
    generalError: '發生錯誤，請稍後重試',
} as const;

// Empty State Messages
export const EMPTY_STATE_MESSAGES = {
    notStarted: '尚未啟動掃描',
    noResults: '目前查無符合標的',
    goToDashboard: '請至戰情室啟動掃描',
} as const;
