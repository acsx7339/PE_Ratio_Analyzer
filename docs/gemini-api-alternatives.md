# Gemini API 使用說明與替代方案

## 🔍 您目前的程式碼如何運作

### 當前架構（使用 Gemini AI）

您的應用目前使用 **Gemini AI** 來做以下事情：

#### 1. **獲取股票數據**
```typescript
// services/geminiService.ts 第37行
const prompt = `你是一位精通「行為金融學」與「基本面分析」的資深投資顧問。
請分析台股 "${ticker}"。找出最新的每股淨值 (BVPS)、目前股價、
幣別、歷史 PB 分位數 (25th, 50th, 75th, 90th)、連續配息年數...`;

// Gemini AI 會透過 Google Search 工具去網路上找這些數據
const response = await ai.models.generateContent({
  model: "gemini-3-pro-preview",
  tools: [{ googleSearch: {} }],  // ← 這裡！AI 會上網搜尋資料
});
```

**重點：Gemini AI 在做什麼？**
- ✅ 透過 Google Search 上網搜尋股票資料
- ✅ 從網路資料中提取財務數據（股價、淨值、ROE等）
- ✅ 分析數據並計算指標
- ✅ 產生投資建議文字

---

## ❓ 為什麼使用 AI 而不是純程式碼？

### 原因分析

#### 問題：從哪裡獲取台股即時資料？

**選項 A：使用 Gemini AI（目前方案）**
```
優點：
✅ 不需要另外串接股票 API
✅ AI 會自己去網路上找資料
✅ 可以獲取各種複雜指標
✅ 實作簡單（只要寫 prompt）

缺點：
❌ 需要 API Key
❌ 每次調用有成本
❌ 網路搜尋可能不穩定
❌ 資料準確性依賴 AI 搜尋結果
```

**選項 B：直接串接股票資料 API（替代方案）**
```
優點：
✅ 資料更準確
✅ 不需要 AI API
✅ 速度更快
✅ 成本可能更低

缺點：
❌ 需要找到可靠的台股 API
❌ 需要寫更多程式碼去解析資料
❌ 不同資料來源格式不同
❌ 某些指標可能難以計算
```

**選項 C：混合方案（最佳）**
```
第一關篩選：使用台股 API（快速、準確）
第二關分析：使用 Gemini AI（智能分析）
```

---

## 🚀 替代方案：不使用 Gemini AI

### 方案 1：使用台灣股市公開 API

#### 可用的免費/付費 API：

**1. FinMind（推薦）**
```typescript
// 免費、開源、台灣團隊維護
const API_BASE = 'https://api.finmindtrade.com/api/v4/data';

// 獲取股價
async function getStockPrice(ticker: string) {
  const response = await fetch(`${API_BASE}?dataset=TaiwanStockPrice&data_id=${ticker}`);
  return response.json();
}

// 獲取財務報表
async function getFinancialStatement(ticker: string) {
  const response = await fetch(`${API_BASE}?dataset=TaiwanStockFinancialStatements&data_id=${ticker}`);
  return response.json();
}
```

**優點：**
- ✅ 免費（有速率限制）
- ✅ 台灣團隊維護，資料完整
- ✅ 包含股價、財報、籌碼等數據

**缺點：**
- ❌ 免費版有 API 調用限制
- ❌ 需要自己計算指標

---

**2. 台灣證券交易所 API（官方）**
```typescript
// 完全免費、官方資料
const TWSE_API = 'https://www.twse.com.tw/rwd/';

// 獲取個股日成交資訊
async function getTWSEDailyPrice(ticker: string, date: string) {
  const response = await fetch(
    `${TWSE_API}/zh/afterTrading/STOCK_DAY?date=${date}&stockNo=${ticker}`
  );
  return response.json();
}
```

**優點：**
- ✅ 完全免費
- ✅ 官方資料，最準確
- ✅ 無 API 限制

**缺點：**
- ❌ 資料格式較複雜
- ❌ 需要多個 API 才能組合出需要的指標
- ❌ 沒有現成的統計指標

---

**3. Yahoo Finance（國際）**
```typescript
// 使用第三方套件
import yahooFinance from 'yahoo-finance2';

async function getYahooData(ticker: string) {
  const quote = await yahooFinance.quote(`${ticker}.TW`);
  return quote;
}
```

**優點：**
- ✅ 免費
- ✅ 資料豐富

**缺點：**
- ❌ 台股資料可能不完整
- ❌ 某些指標需要自己計算

---

### 方案 2：混合式架構（推薦）⭐

**理念：用對的工具做對的事**

```typescript
// 第一關：使用 API 快速篩選（不用 AI）
async function round1Filter() {
  // 使用 FinMind API 獲取基本數據
  const stockData = await getFinMindData(ALL_STOCKS);
  
  // 純程式邏輯篩選
  const filtered = stockData.filter(stock => {
    return (
      stock.marketCap > 5_000_000_000 &&    // 市值 > 50億
      stock.dividendYears >= 3 &&            // 連續配息 >= 3年
      stock.roe > 5                          // ROE > 5%
    );
  });
  
  return filtered; // 約 500 檔
}

// 第二關：使用 AI 深度分析（需要判斷的部分）
async function round2Filter(candidates: string[]) {
  // 對於需要「判斷」的指標，使用 Gemini AI
  const analyzed = await analyzeWithGemini(candidates, {
    criteria: '獲利穩定度、產業前景、競爭優勢'
  });
  
  return analyzed.filter(s => s.score > 80);
}
```

**優勢：**
- ✅ 第一關快速（API 直接查詢）
- ✅ 第二關智能（AI 深度分析）
- ✅ 成本降低（只有部分用 AI）
- ✅ 準確性高（數據來自 API，判斷來自 AI）

---

## 📊 三種方案比較

| 方案 | 成本 | 速度 | 準確性 | 複雜度 |
|------|------|------|--------|--------|
| **純 Gemini AI**<br>（目前） | 💰💰 中 | ⏱️⏱️ 慢 | ⭐⭐⭐ 中 | 🔧 簡單 |
| **純股票 API**<br>（替代） | 💰 低 | ⚡ 快 | ⭐⭐⭐⭐ 高 | 🔧🔧🔧 複雜 |
| **混合式**<br>（推薦） | 💰💰 中 | ⚡⚡ 中快 | ⭐⭐⭐⭐⭐ 最高 | 🔧🔧 中等 |

---

## 💡 具體實作建議

### 立即可行方案：整合 FinMind API

#### Step 1：安裝套件
```bash
# 如果使用現成套件
npm install finmind
```

#### Step 2：創建 API 服務
```typescript
// services/finmindService.ts
const FINMIND_API = 'https://api.finmindtrade.com/api/v4';

export async function getStockBasicInfo(ticker: string) {
  const response = await fetch(
    `${FINMIND_API}/data?dataset=TaiwanStockInfo&data_id=${ticker}`
  );
  return response.json();
}

export async function getStockPrice(ticker: string, startDate: string) {
  const response = await fetch(
    `${FINMIND_API}/data?dataset=TaiwanStockPrice&data_id=${ticker}&start_date=${startDate}`
  );
  return response.json();
}

export async function getFinancialStatements(ticker: string) {
  const response = await fetch(
    `${FINMIND_API}/data?dataset=TaiwanStockFinancialStatements&data_id=${ticker}`
  );
  return response.json();
}
```

#### Step 3：第一關使用 API，第二關使用 AI
```typescript
// 漏斗篩選實作
async function funnelScan() {
  // 第一關：純 API + 程式邏輯（快速）
  const allStocks = getAllTaiwanStocks();
  const round1Results = [];
  
  for (const ticker of allStocks) {
    const data = await getFinmindData(ticker);
    
    // 純程式判斷
    if (
      data.roe > 5 &&
      data.dividendYears >= 3 &&
      data.marketCap > 5_000_000_000
    ) {
      round1Results.push(ticker);
    }
  }
  
  console.log(`第一關通過：${round1Results.length} 檔`);
  
  // 第二關：使用 Gemini AI（智能分析）
  const round2Results = await analyzeWithGemini(round1Results);
  
  return round2Results;
}
```

---

## 🎯 我的建議

### 短期（現在）：
**保持使用 Gemini AI**
- 如果您已經有 API Key，先繼續使用
- 功能已經可以運作
- 可以先完成其他功能

### 中期（優化）：
**整合 FinMind API**
- 第一關用 FinMind（快速、準確、免費）
- 第二/三關用 Gemini AI（深度分析）
- 降低成本，提升速度

### 長期（進階）：
**建立自己的資料庫**
- 定期從 API 抓取資料存入資料庫
- 完全不依賴外部 API
- 最快速、最可控

---

## ❓ 常見問題

**Q: 我一定要用 Gemini API 嗎？**
A: 不一定。可以用股票資料 API 替代。

**Q: 哪個方案最好？**
A: 混合式最好（第一關用 API，第二關用 AI）

**Q: FinMind 免費版夠用嗎？**
A: 對於開發測試足夠，但有速率限制。

**Q: 完全不用 AI 可以嗎？**
A: 可以，但需要自己寫更多分析邏輯。

---

## 🚀 下一步操作

**請告訴我您的偏好：**

1. **繼續使用 Gemini AI**
   - 保持現狀
   - 我提供優化建議

2. **改用 FinMind API**
   - 我幫您整合 FinMind
   - 第一關用 API，第二關用 AI

3. **完全不用 AI**
   - 純股票 API + 程式邏輯
   - 我幫您設計篩選算法

請選擇一個方案，我立即協助實作！
