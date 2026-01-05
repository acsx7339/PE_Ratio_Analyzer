
export interface StockInfo {
  ticker: string;
  name: string;
  currentPrice: number;
  bvps: number;
  pb25: number;
  pb50: number;
  pb75: number;
  pb90: number;
  currency: string;
  dividendYield?: number;
  consecutiveDividendYears?: number;
  isProfitable?: boolean;
  roe: number;
  avgRoe3Y?: number;
  isRoeStable?: boolean;
  averageVolume20d: number;
  isLiquid: boolean;
}

export interface ChartPoint {
  date: string;
  price: number;
  river25: number;
  river50: number;
  river75: number;
  river90: number;
}

export interface AnalysisNarrative {
  conflictReason: string;
  story: {
    protagonist: string;
    events: string;
    actions: string;
  };
  outlook: string;
}

export interface AnalysisResult {
  stock: StockInfo;
  chartData: ChartPoint[];
  status: 'cheap' | 'fair' | 'expensive' | 'overvalued';
  currentPB: number;
  safetyScore: 'high' | 'medium' | 'low';
  narrative: AnalysisNarrative;
}

export interface ScannerResult {
  ticker: string;
  name: string;
  currentPrice: number;
  currentPB: number;
  greenThreshold: number;
  gapToThreshold: number;
  isGreenZone: boolean;
  dividendYield: number;
  consecutiveYears: number;
  roe: number;
  avgRoe3Y: number;
  eps: number;
  epsGrowth: number;
  isRoeStable: boolean;
  averageVolume20d: number;
  isLiquid: boolean;
  isSafe: boolean;
  isLongTermInvest: boolean;
  retailCountCurrent: number;
  retailCountPrevious: number;
  isRetailDecreasing: boolean;
  monthlyTrendDesc: string; // 月線收斂狀態說明
  dailyPullbackDesc: string; // 日線拉回狀態說明
}

export interface MarketResult {
  ticker: string;
  name: string;
  currentPrice: number;
  priceLevel: number;
  deviationFromYearly: number;
  deviationFromQuarterly: number;
  drawdownFromHigh: number;
  dividendYield: number;
  status: 'crisis_buy' | 'bull_pullback' | 'neutral' | 'overheated';
  signal: string;
  description: string;
}

export interface SectorHeat {
  name: string;
  intensity: number; // 0-100
  reason: string;
}

export interface MarketPulse {
  trendSummary: string; // 整體市場氣氛總結
  hotSectors: SectorHeat[]; // 熱門板塊列表
}

export interface NewsItem {
  title: string;
  summary: string;
  category: 'Hype' | 'Chips' | 'Community' | 'Event' | 'Policy';
  sentiment: 'positive' | 'negative' | 'neutral';
  impactLevel: 'high' | 'medium' | 'low';
  relatedTickers: string[];
  keywords: string[];
}

export interface NewsResponse {
  news: NewsItem[];
  pulse: MarketPulse;
}

// User specified fixed list (30 Financial stocks)
export const FINANCIAL_STOCKS = [
  // 金控 (Holdings)
  '2880', '2881', '2882', '2883', '2884', '2885', '2886', '2887', '2888', '2890', '2891', '2892', '5880',
  // 銀行 (Banks)
  '2801', '2809', '2812', '2834', '2836', '2838', '2845', '2849', '2897', '5876', '5878', '6005',
  // 保險/產險 (Insurance)
  '2850', '2851', '2852', '2855', '2867'
];

// Fixed Universe for Long Term Strategy (Taiwan 50 + AI + ETFs)
// This ensures consistent results across different scans.
export const LONG_TERM_STOCKS = [
  // --- 晶圓代工與半導體 (Semiconductors) ---
  '2330', // 台積電
  '2454', // 聯發科
  '2303', // 聯電
  '3711', // 日月光投控
  '3034', // 聯詠
  '2379', // 瑞昱
  '3443', // 創意
  '3661', // 世芯-KY

  // --- AI 伺服器與電腦周邊 (AI Server / PC) ---
  '2317', // 鴻海
  '2382', // 廣達
  '3231', // 緯創
  '2356', // 英業達
  '6669', // 緯穎
  '2376', // 技嘉
  '2308', // 台達電
  '2357', // 華碩
  '4938', // 和碩

  // --- 網通與光電 (Networking / Optoelectronics) ---
  '2345', // 智邦
  '3008', // 大立光
  '3037', // 欣興
  '3035', // 智原

  // --- 金融核心 (Financials - Top Picks) ---
  '2881', // 富邦金
  '2882', // 國泰金
  '2891', // 中信金
  '2886', // 兆豐金
  '2892', // 第一金
  '5880', // 合庫金
  '2884', // 玉山金

  // --- 傳產龍頭 (Traditional Leaders) ---
  '1101', // 台泥
  '1102', // 亞泥
  '1605', // 華新
  '2002', // 中鋼
  '1301', // 台塑
  '1303', // 南亞
  '1326', // 台化
  '6505', // 台塑化
  '2912', // 統一超
  '1216', // 統一
  '9910', // 豐泰

  // --- 航運 (Shipping) ---
  '2603', // 長榮
  '2609', // 陽明
  '2615', // 萬海
  '2618', // 長榮航
  '2610', // 華航

  // --- 熱門 ETF (Popular ETFs) ---
  '0050',  // 元大台灣50
  '0056',  // 元大高股息
  '00878', // 國泰永續高股息
  '00929', // 復華台灣科技優息
  '00919', // 群益台灣精選高息
  '00940', // 元大台灣價值高息
  '006208', // 富邦台50
  '00713'  // 元大台灣高息低波
];

export const MARKET_TICKERS = [
  '^TWII', '0050.TW', '0056.TW', '006208.TW', '00878.TW'
];
