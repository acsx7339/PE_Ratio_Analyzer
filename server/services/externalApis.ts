import axios from 'axios';
import { getApiCallCount, logApiCall } from '../db';
import { calculatePercentiles, calculateDeviation } from '../utils/utils';

// 環境變數
const FUGLE_API_KEY = process.env.FUGLE_API_KEY;
const FINMIND_TOKEN = process.env.FINMIND_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const FUGLE_BASE_URL = 'https://api.fugle.tw/marketdata/v1.0';
const FINMIND_BASE_URL = 'https://api.finmindtrade.com/api/v4';
const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

// Fugle API 調用
export async function getFugleQuote(symbol: string) {
  if (!FUGLE_API_KEY) throw new Error('FUGLE_API_KEY not configured');

  try {
    const response = await axios.get(`${FUGLE_BASE_URL}/stock/intraday/quote/${symbol}`, {
      headers: { 'X-API-KEY': FUGLE_API_KEY },
    });
    return response.data;
  } catch (error) {
    console.error(`[Fugle] Error fetching quote for ${symbol}:`, error);
    throw error;
  }
}

export async function getFugleCandles(symbol: string, from?: string, to?: string) {
  if (!FUGLE_API_KEY) throw new Error('FUGLE_API_KEY not configured');

  try {
    const params: Record<string, string> = {};
    if (from) params.from = from;
    if (to) params.to = to;

    const response = await axios.get(`${FUGLE_BASE_URL}/stock/historical/candles/${symbol}`, {
      headers: { 'X-API-KEY': FUGLE_API_KEY },
      params,
    });
    return response.data;
  } catch (error) {
    console.error(`[Fugle] Error fetching candles for ${symbol}:`, error);
    throw error;
  }
}

// FinMind API 調用
export async function checkFinmindApiLimit(): Promise<boolean> {
  const callCount = await getApiCallCount('finmind');
  return callCount < 600; // 保留一些緩衝空間
}

export async function getFinmindData(dataset: string, params: Record<string, any>) {
  if (!FINMIND_TOKEN) throw new Error('FINMIND_TOKEN not configured');

  // 檢查 API 調用次數限制
  const canCall = await checkFinmindApiLimit();
  if (!canCall) {
    throw new Error('FinMind API call limit exceeded for this hour');
  }

  try {
    const response = await axios.get(`${FINMIND_BASE_URL}/data`, {
      params: {
        dataset,
        token: FINMIND_TOKEN,
        ...params,
      },
    });

    // 記錄 API 調用
    await logApiCall('finmind');

    return response.data;
  } catch (error) {
    console.error(`[FinMind] Error fetching ${dataset}:`, error);
    throw error;
  }
}

export async function getFinmindPBR(symbol: string, start_date: string, end_date: string) {
  return getFinmindData('TaiwanStockPBR', {
    stock_id: symbol,
    start_date,
    end_date,
  });
}

export async function getFinmindROE(symbol: string, start_date: string, end_date: string) {
  return getFinmindData('TaiwanStockFinancialStatements', {
    stock_id: symbol,
    start_date,
    end_date,
  });
}

export async function getFinmindDividend(symbol: string) {
  return getFinmindData('TaiwanStockDividend', {
    stock_id: symbol,
  });
}

export async function getFinmindPrice(symbol: string, start_date: string, end_date: string) {
  return getFinmindData('TaiwanStockPrice', {
    stock_id: symbol,
    start_date,
    end_date,
  });
}

export async function getFinmindNews(start_date: string, end_date: string) {
  return getFinmindData('TaiwanStockNews', {
    start_date,
    end_date,
  });
}

export async function getFinmindShareholding(symbol: string, start_date: string, end_date: string) {
  return getFinmindData('TaiwanStockShareholding', {
    stock_id: symbol,
    start_date,
    end_date,
  });
}

// Google Gemini API 調用 - 新聞情緒分析
export async function analyzeNewsSentiment(title: string, content: string): Promise<{
  sentiment: string;
  themes: string[];
  confidence: number;
}> {
  if (!GEMINI_API_KEY) throw new Error('GEMINI_API_KEY not configured');

  try {
    const prompt = `分析以下新聞的情緒與主題。
    
標題: ${title}
內容: ${content}

請以 JSON 格式回應，包含以下欄位：
- sentiment: "positive"、"negative" 或 "neutral"
- themes: 相關主題的陣列（例如：["升息循環", "AI浪潮"]）
- confidence: 信心度（0-1 之間）

只回應 JSON，不要其他文本。`;

    const response = await axios.post(
      `${GEMINI_BASE_URL}?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      }
    );

    // 記錄 API 調用
    await logApiCall('gemini');

    const responseText = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!responseText) throw new Error('Invalid Gemini response');

    // 解析 JSON 回應
    const result = JSON.parse(responseText);
    return result;
  } catch (error) {
    console.error('[Gemini] Error analyzing sentiment:', error);
    throw error;
  }
}

// 導出共用的計算函數（保持向後兼容）
export { calculatePercentiles, calculateDeviation };
