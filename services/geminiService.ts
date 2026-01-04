
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, ScannerResult, MarketResult, NewsResponse, FINANCIAL_STOCKS, LONG_TERM_STOCKS, MARKET_TICKERS } from "../types";

const cleanAndParseJSON = (text: string | undefined) => {
  if (!text) return null;

  // 1. Remove Markdown code blocks
  let cleaned = text.replace(/```json/g, '').replace(/```/g, '');

  // 2. Extract JSON object (find first '{' and last '}')
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }

  // 3. Remove trailing commas (common AI error)
  cleaned = cleaned.replace(/,(\s*[}\]])/g, '$1');

  // 4. Remove comments
  cleaned = cleaned.replace(/\/\/.*$/gm, '');

  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Failed to parse JSON response:", e);
    return null;
  }
};

export const analyzeStock = async (ticker: string): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const formattedTicker = ticker.includes('.') ? ticker : `${ticker}.TW`;
  
  const prompt = `你是一位精通「行為金融學」與「基本面分析」的資深投資顧問。請分析台股 "${formattedTicker}"。找出最新的每股淨值 (BVPS)、目前股價、幣別、歷史 PB 分位數 (25th, 50th, 75th, 90th)、連續配息年數、現金殖利率、ROE (最新與3年均)、20日均量。請以專業口吻撰寫 narrative。`;
  
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      temperature: 0,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: ["stock", "chartData", "narrative"],
        properties: {
          stock: {
            type: Type.OBJECT,
            required: ["ticker", "name", "currentPrice", "bvps", "pb25", "pb50", "pb75", "pb90", "currency", "dividendYield", "consecutiveDividendYears", "isProfitable", "roe", "avgRoe3Y", "isRoeStable", "averageVolume20d", "isLiquid"],
            properties: {
              ticker: { type: Type.STRING },
              name: { type: Type.STRING },
              currentPrice: { type: Type.NUMBER },
              bvps: { type: Type.NUMBER },
              pb25: { type: Type.NUMBER },
              pb50: { type: Type.NUMBER },
              pb75: { type: Type.NUMBER },
              pb90: { type: Type.NUMBER },
              currency: { type: Type.STRING },
              dividendYield: { type: Type.NUMBER },
              consecutiveDividendYears: { type: Type.INTEGER },
              isProfitable: { type: Type.BOOLEAN },
              roe: { type: Type.NUMBER },
              avgRoe3Y: { type: Type.NUMBER },
              isRoeStable: { type: Type.BOOLEAN },
              averageVolume20d: { type: Type.NUMBER },
              isLiquid: { type: Type.BOOLEAN }
            }
          },
          chartData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ["date", "price", "river25", "river50", "river75", "river90"],
              properties: {
                date: { type: Type.STRING },
                price: { type: Type.NUMBER },
                river25: { type: Type.NUMBER },
                river50: { type: Type.NUMBER },
                river75: { type: Type.NUMBER },
                river90: { type: Type.NUMBER }
              }
            }
          },
          narrative: {
            type: Type.OBJECT,
            required: ["conflictReason", "story", "outlook"],
            properties: {
              conflictReason: { type: Type.STRING },
              story: {
                type: Type.OBJECT,
                required: ["protagonist", "events", "actions"],
                properties: {
                  protagonist: { type: Type.STRING },
                  events: { type: Type.STRING },
                  actions: { type: Type.STRING }
                }
              },
              outlook: { type: Type.STRING }
            }
          }
        }
      }
    }
  });

  const result = cleanAndParseJSON(response.text);
  
  if (!result || !result.stock) {
    throw new Error("Invalid analysis data returned from model");
  }

  const currentPB = result.stock.currentPrice / result.stock.bvps;
  let status: AnalysisResult['status'] = 'fair';
  
  if (currentPB < result.stock.pb25) status = 'cheap';
  else if (currentPB < result.stock.pb75) status = 'fair';
  else if (currentPB < result.stock.pb90) status = 'expensive';
  else status = 'overvalued';

  let safetyScore: AnalysisResult['safetyScore'] = 'low';
  if ((result.stock.consecutiveDividendYears || 0) >= 5 && (result.stock.roe > 4 || (result.stock.avgRoe3Y || 0) > 8)) {
    safetyScore = 'high';
  }

  return { ...result, currentPB, status, safetyScore };
};

export const scanFinancialStocks = async (isBroadMarket: boolean = false): Promise<ScannerResult[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const strictFinancialList = FINANCIAL_STOCKS.join(", ");
  const longTermList = LONG_TERM_STOCKS.join(", ");
  
  // Use explicit lists for both cases to ensure consistency
  const targetList = isBroadMarket 
    ? `下列指定長線觀察清單 (共${LONG_TERM_STOCKS.length}檔): [${longTermList}]` 
    : `下列嚴格指定清單 (共${FINANCIAL_STOCKS.length}檔): [${strictFinancialList}]`;
  
  const strategyPrompt = isBroadMarket ? `
  針對清單中的「每一檔」股票，請提供最準確的原始數據 (不論是否符合策略皆須回傳)：
   1. 最新收盤價 (currentPrice)
   2. 本週與上週散戶持股人數 (<50張) (retailCountCurrent, retailCountPrevious)
   3. 簡述月線 MA5/MA20 是否向上且糾結 (monthlyTrendDesc)
   4. 簡述日線是否回測 20MA (dailyPullbackDesc)
   5. 20日均量 (averageVolume20d)
   
   長予策略定義 (供描述參考)：
   - 月線: 多頭排列且均線糾結
   - 日線: 收盤價 < 20日高點 且 > 20MA
   - 籌碼: 散戶人數減少` : 
  `針對清單中的「每一檔」股票，請提供最準確的原始數據：
   1. 最新收盤價 (currentPrice)
   2. 最新每股淨值 (BVPS)
   3. 歷史 PB 25分位數 (pb25)
   4. 連續配息年數 (consecutiveYears)
   5. 最新年度 ROE 與 近三年平均 ROE (avgRoe3Y)
   6. 本週與上週散戶持股人數變化
   7. 簡述月線與日線趨勢 (monthlyTrendDesc, dailyPullbackDesc) - 若無明顯趨勢請填寫"盤整"`;

  const prompt = `你是一個嚴格的數據提取引擎。請針對以下範圍進行分析：${targetList}。
  
  ${strategyPrompt}

  嚴格指令：
  1. 請務必使用 Google Search 獲取數據。
  2. 數據必須真實，不可造假。資料必須基於最新交易日。
  3. 請回傳清單中「所有」標的的數據，不要漏掉任何一檔。
  4. 回傳格式為 JSON，不要包含任何額外說明。
  `;
  
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      temperature: 0,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: ["results"],
        properties: {
          results: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ["ticker", "name", "currentPrice", "bvps", "pb25", "pb50", "dividendYield", "consecutiveYears", "roe", "avgRoe3Y", "eps", "epsGrowth", "averageVolume20d", "retailCountCurrent", "retailCountPrevious", "monthlyTrendDesc", "dailyPullbackDesc"],
              properties: {
                ticker: { type: Type.STRING },
                name: { type: Type.STRING },
                currentPrice: { type: Type.NUMBER },
                bvps: { type: Type.NUMBER },
                pb25: { type: Type.NUMBER },
                pb50: { type: Type.NUMBER },
                dividendYield: { type: Type.NUMBER },
                consecutiveYears: { type: Type.INTEGER },
                roe: { type: Type.NUMBER },
                avgRoe3Y: { type: Type.NUMBER },
                eps: { type: Type.NUMBER },
                epsGrowth: { type: Type.NUMBER },
                averageVolume20d: { type: Type.NUMBER },
                retailCountCurrent: { type: Type.NUMBER },
                retailCountPrevious: { type: Type.NUMBER },
                monthlyTrendDesc: { type: Type.STRING },
                dailyPullbackDesc: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  const parsed = cleanAndParseJSON(response.text);
  if (!parsed || !parsed.results) {
     throw new Error("Invalid scanner data returned from model");
  }

  // --- STRICT POST-PROCESSING LOGIC IN TYPESCRIPT ---
  const processedResults: ScannerResult[] = parsed.results.map((item: any) => {
    const currentPB = item.currentPrice / (item.bvps || 1);
    const greenThreshold = item.pb25 || 0;
    
    // 條件 1: 股價 < PB 25分位 (便宜)
    const isPriceCheap = greenThreshold > 0 && currentPB < greenThreshold;
    
    // 條件 2: 連續配息 >= 5年
    const isDividendStable = (item.consecutiveYears || 0) >= 5;
    
    // 條件 3: ROE 穩定成長 (定義：最新 ROE 大於等於 3年均 且 ROE 為正)
    const isRoeStable = (item.roe || 0) >= (item.avgRoe3Y || 0) && (item.roe || 0) > 0;

    // 只有全部滿足才是 Green Zone (AND 邏輯)
    const isGreenZone = isPriceCheap && isDividendStable && isRoeStable;

    const gapToThreshold = greenThreshold > 0 
      ? ((currentPB - greenThreshold) / greenThreshold) * 100 
      : 0;

    const isRetailDecreasing = (item.retailCountCurrent || 0) < (item.retailCountPrevious || 0);

    return {
      ...item,
      currentPB,
      isGreenZone,     // 嚴格三項聯集判斷
      greenThreshold,
      gapToThreshold,
      isSafe: isDividendStable && isRoeStable,
      isLongTermInvest: isBroadMarket ? isRetailDecreasing : (isGreenZone && isRetailDecreasing),
      isRetailDecreasing,
      isLiquid: (item.averageVolume20d || 0) > 300,
      isRoeStable: isRoeStable
    };
  });

  return processedResults;
};

export const scanMarketStatus = async (): Promise<MarketResult[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const tickers = MARKET_TICKERS.join(", ");
  const prompt = `你是一個嚴格的數據處理引擎。請針對以下特定清單進行大盤位階分析：[${tickers}]。
  使用 Google Search 查詢最新收盤價、季線 (60MA)、年線 (240MA)。判斷位階 0-100 並回傳 JSON。`;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      temperature: 0,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: ["results"],
        properties: {
          results: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ["ticker", "name", "currentPrice", "priceLevel", "deviationFromYearly", "deviationFromQuarterly", "drawdownFromHigh", "dividendYield", "status", "signal", "description"],
              properties: {
                ticker: { type: Type.STRING },
                name: { type: Type.STRING },
                currentPrice: { type: Type.NUMBER },
                priceLevel: { type: Type.NUMBER },
                deviationFromYearly: { type: Type.NUMBER },
                deviationFromQuarterly: { type: Type.NUMBER },
                drawdownFromHigh: { type: Type.NUMBER },
                dividendYield: { type: Type.NUMBER },
                status: { type: Type.STRING },
                signal: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  const parsed = cleanAndParseJSON(response.text);
  if (!parsed || !parsed.results) {
    throw new Error("Invalid market status data returned from model");
  }
  return parsed.results;
};

export const fetchMarketNews = async (): Promise<NewsResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const prompt = `搜尋最近一個月內台股市場最熱門的「題材」、「籌碼動向」與「社群熱議」話題。整理出 6 則最符合「風口」的消息與產業熱度。回傳 JSON。`;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      temperature: 0,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: ["news", "pulse"],
        properties: {
          news: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ["title", "summary", "category", "sentiment", "impactLevel", "relatedTickers", "keywords"],
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                category: { type: Type.STRING },
                sentiment: { type: Type.STRING },
                impactLevel: { type: Type.STRING },
                relatedTickers: { type: Type.ARRAY, items: { type: Type.STRING } },
                keywords: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            }
          },
          pulse: {
            type: Type.OBJECT,
            required: ["trendSummary", "hotSectors"],
            properties: {
              trendSummary: { type: Type.STRING },
              hotSectors: {
                type: Type.ARRAY,
                items: {
                   type: Type.OBJECT,
                   required: ["name", "intensity", "reason"],
                   properties: {
                      name: { type: Type.STRING },
                      intensity: { type: Type.NUMBER },
                      reason: { type: Type.STRING }
                   }
                }
              }
            }
          }
        }
      }
    }
  });

  const parsed = cleanAndParseJSON(response.text);
  if (!parsed || !parsed.news || !parsed.pulse) {
    throw new Error("Invalid news data returned from model");
  }
  return parsed;
};
