
import yahooFinance from 'yahoo-finance2';
import { ScannerResult, FINANCIAL_STOCKS, LONG_TERM_STOCKS } from '../types';

export const getStockData = async (ticker: string) => {
  const symbol = ticker.includes('.') ? ticker : `${ticker}.TW`;
  try {
    const quote = await yahooFinance.quote(symbol);
    const summaryDetail = await yahooFinance.quoteSummary(symbol, { modules: ['summaryDetail', 'defaultKeyStatistics'] });
    
    return {
      ticker,
      name: quote.shortName || quote.longName || ticker,
      currentPrice: quote.regularMarketPrice,
      currentPB: quote.priceToBook,
      dividendYield: quote.trailingAnnualDividendYield || 0,
      roe: summaryDetail.defaultKeyStatistics?.returnOnEquity || 0,
      bvps: summaryDetail.defaultKeyStatistics?.bookValue || 0,
      averageVolume20d: quote.averageDailyVolume3Month || 0,
    };
  } catch (error) {
    console.error(`Error fetching data for ${symbol}:`, error);
    return null;
  }
};

export const scanStocks = async (tickers: string[]): Promise<ScannerResult[]> => {
  const results = await Promise.all(tickers.map(async (ticker) => {
    const data = await getStockData(ticker);
    if (!data) return null;

    // Simplified logic for demonstration
    const isGreenZone = (data.currentPB || 0) < 1.0; // Example threshold
    
    return {
      ticker: data.ticker,
      name: data.name,
      currentPrice: data.currentPrice || 0,
      currentPB: data.currentPB || 0,
      greenThreshold: 1.0,
      gapToThreshold: data.currentPB ? (data.currentPB - 1.0) / 1.0 * 100 : 0,
      isGreenZone,
      dividendYield: data.dividendYield * 100,
      consecutiveYears: 0, // Yahoo Finance doesn't easily provide this
      roe: data.roe * 100,
      avgRoe3Y: data.roe * 100,
      eps: 0,
      epsGrowth: 0,
      isRoeStable: true,
      averageVolume20d: data.averageVolume20d,
      isLiquid: data.averageVolume20d > 100000,
      isSafe: true,
      isLongTermInvest: isGreenZone,
      retailCountCurrent: 0,
      retailCountPrevious: 0,
      isRetailDecreasing: false,
      monthlyTrendDesc: "N/A",
      dailyPullbackDesc: "N/A"
    } as ScannerResult;
  }));

  return results.filter((r): r is ScannerResult => r !== null);
};
