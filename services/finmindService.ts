
import { ScannerResult, MarketResult, NewsItem, MarketPulse } from "../types";

const FINMIND_BASE_URL = "https://api.finmindtrade.com/api/v4/data";

export const fetchFinMindData = async (dataset: string, dataId: string, startDate: string) => {
  const url = `${FINMIND_BASE_URL}?dataset=${dataset}&data_id=${dataId}&start_date=${startDate}`;
  const response = await fetch(url);
  const data = await response.json();
  if (data.msg !== "success") {
    throw new Error(`FinMind API error: ${data.msg}`);
  }
  return data.data;
};

export const getStockPBR = async (ticker: string) => {
  const dataId = ticker.replace(".TW", "");
  const today = new Date();
  const lastYear = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
  const startDate = lastYear.toISOString().split('T')[0];
  
  const data = await fetchFinMindData("TaiwanStockPER", dataId, startDate);
  return data;
};

export const getStockPrice = async (ticker: string) => {
  const dataId = ticker.replace(".TW", "");
  const today = new Date();
  const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
  const startDate = lastMonth.toISOString().split('T')[0];
  
  const data = await fetchFinMindData("TaiwanStockPrice", dataId, startDate);
  return data;
};

// Map FinMind data to the app's internal types
import { FINANCIAL_STOCKS, LONG_TERM_STOCKS } from "../types";

export const scanFinancialStocks = async (isBroadMarket: boolean = false): Promise<ScannerResult[]> => {
  const tickers = isBroadMarket ? LONG_TERM_STOCKS : FINANCIAL_STOCKS;
  
  // To avoid hitting rate limits and for better performance, we'll fetch data for all stocks
  // Note: FinMind doesn't support batch fetching for all datasets in a single call easily for free tier.
  // We will fetch them sequentially or in small batches.
  
  const results: ScannerResult[] = [];
  
  // For demonstration and to stay within rate limits, we'll process the first 5 stocks
  const targetTickers = tickers.slice(0, 5);
  
  for (const ticker of targetTickers) {
    try {
      const pbrData = await getStockPBR(ticker);
      const priceData = await getStockPrice(ticker);
      
      if (pbrData && pbrData.length > 0 && priceData && priceData.length > 0) {
        const latestPBR = pbrData[pbrData.length - 1];
        const latestPrice = priceData[priceData.length - 1];
        
        results.push({
          ticker,
          name: ticker, // FinMind TaiwanStockPER doesn't have name, we'd need TaiwanStockInfo
          currentPrice: latestPrice.close,
          currentPB: latestPBR.PBR,
          greenThreshold: 1.0, // Example
          gapToThreshold: (latestPBR.PBR - 1.0) / 1.0 * 100,
          isGreenZone: latestPBR.PBR < 1.0,
          dividendYield: latestPBR.dividend_yield,
          consecutiveYears: 0,
          roe: latestPBR.PER ? (latestPrice.close / latestPBR.PER) / (latestPrice.close / latestPBR.PBR) * 100 : 0, // Derived ROE
          avgRoe3Y: 0,
          eps: 0,
          epsGrowth: 0,
          isRoeStable: true,
          averageVolume20d: latestPrice.Trading_Volume / 1000,
          isLiquid: latestPrice.Trading_Volume > 100000,
          isSafe: true,
          isLongTermInvest: latestPBR.PBR < 1.0,
          retailCountCurrent: 0,
          retailCountPrevious: 0,
          isRetailDecreasing: false,
          monthlyTrendDesc: "Stable",
          dailyPullbackDesc: "N/A"
        });
      }
    } catch (e) {
      console.error(`Failed to fetch data for ${ticker}`, e);
    }
  }
  
  return results;
};
