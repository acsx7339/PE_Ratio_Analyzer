# 漏斗式篩選策略 - 技術分析與實作方案

## 📋 用戶需求

**漏斗式篩選流程：**
```
全市場 (1700+ 檔)
    ↓ 第一關篩選（寬鬆條件）
500 檔左右
    ↓ 第二關篩選（中等條件）
300 檔左右
    ↓ 第三關篩選（嚴格條件）
最終標的 (50-100 檔)
```

**重點：** 每一關篩選出的數量不固定，取決於符合條件的個股數量

---

## ✅ 技術可行性分析

### 這個方案非常優秀！原因：

#### 1. 🚀 大幅減少 API 調用
```
傳統方式：
- 全市場 1700 檔都需要詳細分析
- API 調用：1700 次
- 時間：1-2 小時

漏斗式篩選：
- 第一關：基本篩選（快速，不需 AI）
- 第二關：500 檔 → 只需 500 次 API 調用
- 第三關：300 檔 → 只需 300 次 API 調用
- 總計：約 800 次（比 1700 少 53%）
- 時間：約 30-40 分鐘
```

#### 2. ⚡ 逐步精煉，效率高
```
第一關（秒級）：
- 使用財報公開資料（不需 AI）
- 篩選條件：基本面健康、有配息記錄、市值門檻
- 速度：極快（本地計算或簡單 API）

第二關（分鐘級）：
- 使用 AI 分析基本財務指標
- 篩選條件：ROE、配息連續性、財務穩定度
- 速度：中等（需要 AI 但數量已減半）

第三關（分鐘級）：
- 使用 AI 深度分析
- 篩選條件：技術面、籌碼面、產業趨勢
- 速度：中等（數量已大幅減少）
```

#### 3. 💡 用戶體驗好
- 可以看到每一關的篩選進度
- 可以在中間階段停止
- 可以調整每一關的條件
- 結果更聚焦

---

## 🔧 實作方案

### 架構設計

```typescript
// 三關篩選配置
interface FilterRound {
  name: string;
  criteria: FilterCriteria;
  useAI: boolean;
  maxResults?: number;
}

const FILTER_ROUNDS: FilterRound[] = [
  // 第一關：基本篩選（不用 AI，快速）
  {
    name: '第一關：財務健康度篩選',
    useAI: false,
    criteria: {
      minMarketCap: 50_00_00_000,      // 市值 > 50億
      minDividendYears: 3,              // 連續配息 > 3年
      minROE: 5,                        // ROE > 5%
      excludeETF: true,                 // 排除 ETF
      excludeKY: true,                  // 排除 KY 股
    }
  },
  
  // 第二關：財務穩定度（使用 AI）
  {
    name: '第二關：財務穩定度分析',
    useAI: true,
    criteria: {
      minConsecutiveDividends: 5,       // 連續配息 > 5年
      minAvgROE3Y: 8,                   // 3年平均 ROE > 8%
      debtRatioMax: 60,                 // 負債比 < 60%
      profitGrowth: 'stable',           // 獲利穩定
    }
  },
  
  // 第三關：投資價值（深度 AI 分析）
  {
    name: '第三關：投資價值評估',
    useAI: true,
    criteria: {
      valuationLevel: 'undervalued',    // 估值便宜
      retailChipsTrend: 'decreasing',   // 散戶籌碼減少
      institutionalBuying: true,        // 法人買超
      industryOutlook: 'positive',      // 產業前景佳
    },
    maxResults: 100                     // 最多保留 100 檔
  }
];
```

### 核心流程

```typescript
async function runFunnelScan(): Promise<ScannerResult[]> {
  let candidates = ALL_TAIWAN_STOCKS; // 起始：全市場
  const roundResults = [];
  
  for (const round of FILTER_ROUNDS) {
    console.log(`開始 ${round.name}...`);
    console.log(`候選股票：${candidates.length} 檔`);
    
    // 執行篩選
    const filtered = await filterRound(candidates, round);
    
    console.log(`通過篩選：${filtered.length} 檔`);
    
    // 記錄每一關結果
    roundResults.push({
      round: round.name,
      input: candidates.length,
      output: filtered.length,
      stocks: filtered
    });
    
    // 準備下一關
    candidates = filtered.map(r => r.ticker);
    
    // 如果沒有候選，提前結束
    if (candidates.length === 0) {
      console.warn('沒有股票通過篩選！');
      break;
    }
  }
  
  return roundResults;
}

async function filterRound(
  tickers: string[], 
  round: FilterRound
): Promise<ScannerResult[]> {
  
  if (!round.useAI) {
    // 第一關：使用公開資料快速篩選
    return await basicFilter(tickers, round.criteria);
  } else {
    // 第二、三關：使用 AI 分析
    return await aiFilter(tickers, round.criteria);
  }
}
```

---

## 🎯 具體篩選條件設計

### 第一關：基本健康度（無需 AI）

**資料來源：**
- 公開財報資料 API（如證交所 API）
- 不需要 Gemini AI
- 速度極快

**篩選條件：**
```typescript
interface Round1Criteria {
  // 基本條件
  minMarketCap: number;           // 最小市值
  minDividendYears: number;       // 最少連續配息年數
  minROE: number;                 // 最低 ROE
  
  // 排除條件
  excludeETF: boolean;            // 排除 ETF
  excludeKY: boolean;             // 排除 KY 股
  excludeWarning: boolean;        // 排除全額交割、警示股
  
  // 流動性
  minAvgVolume: number;           // 最小平均成交量
}
```

**預期結果：**
- 從 1700 檔 → 約 400-600 檔
- 時間：< 1 分鐘

---

### 第二關：財務穩定度（使用 AI）

**資料來源：**
- Gemini AI 分析財報
- 需要 API 調用

**篩選條件：**
```typescript
interface Round2Criteria {
  // 獲利能力
  minConsecutiveDividends: number;  // 連續配息年數
  minAvgROE3Y: number;              // 3年平均 ROE
  epsGrowthTrend: 'positive' | 'stable';
  
  // 財務健康
  debtRatioMax: number;             // 最大負債比
  currentRatioMin: number;          // 最小流動比率
  
  // 配息穩定
  dividendStability: 'high' | 'medium';
}
```

**預期結果：**
- 從 500 檔 → 約 200-300 檔
- 時間：約 15-20 分鐘

---

### 第三關：投資價值（深度 AI）

**資料來源：**
- Gemini AI 深度分析
- 包含技術面、籌碼面

**篩選條件：**
```typescript
interface Round3Criteria {
  // 估值
  valuationLevel: 'cheap' | 'undervalued';
  pbRatioPercentile: number;        // PB 分位數
  
  // 籌碼面
  retailChipsTrend: 'decreasing';   // 散戶籌碼趨勢
  institutionalPosition: 'accumulating';
  
  // 產業與趨勢
  industryOutlook: 'positive';
  competitivePosition: 'strong';
  
  // 技術面（可選）
  pricePosition: 'support_zone';    // 價格位階
}
```

**預期結果：**
- 從 300 檔 → 約 50-100 檔
- 時間：約 10-15 分鐘

---

## 🚧 技術挑戰與解決方案

### 挑戰 1：第一關資料來源

**問題：** 從哪裡獲取全市場基本資料？

**解決方案：**

**選項 A：台灣證券交易所 API**
```typescript
// 公開 API（免費）
const API_ENDPOINTS = {
  allStocks: 'https://www.twse.com.tw/exchangeReport/STOCK_DAY_ALL',
  financials: 'https://mops.twse.com.tw/...',
};

// 優點：官方、免費、可靠
// 缺點：需要解析、資料格式複雜
```

**選項 B：第三方金融資料 API**
```typescript
// 如：FinMind、台灣股市資訊網
// 優點：資料整理好、易用
// 缺點：可能需要付費
```

**選項 C：簡化策略（推薦）**
```typescript
// 使用固定的「大池子」
const INITIAL_POOL = [
  ...TAIWAN_50,      // 台灣50
  ...MID_CAP_100,    // 中型100
  ...SMALL_CAP_200,  // 精選小型股
  // 總計：約 350-500 檔
];

// 從這個池子開始第一關篩選
// 優點：實作簡單、品質高
// 缺點：不是「真正的」全市場
```

---

### 挑戰 2：AI 篩選成本

**問題：** 500 檔 + 300 檔 = 800 次 AI 調用，成本如何？

**解決方案：**

**成本估算：**
```
Gemini API 定價（假設）：
- 每 1000 tokens ≈ $0.001
- 每檔股票分析 ≈ 500 tokens
- 800 檔 × 500 tokens = 400,000 tokens
- 成本：約 $0.4（非常便宜）
```

**優化策略：**
1. **批次處理**：一次傳 10 檔給 AI 分析
2. **快取結果**：相同股票 24 小時內不重複分析
3. **並行處理**：同時處理多個請求（注意速率限制）

---

### 挑戰 3：掃描時間

**問題：** 總共需要多久？

**時間估算：**
```
第一關（本地篩選）：
- 500 檔本地計算
- 時間：< 1 分鐘 ⚡

第二關（AI 篩選）：
- 500 檔 AI 分析
- 每檔 3 秒，批次處理 10 檔/次
- 時間：約 15 分鐘 ⏱️

第三關（深度分析）：
- 300 檔深度分析
- 每檔 4 秒
- 時間：約 20 分鐘 ⏱️

總計：約 35-40 分鐘
```

**優化方案：**
1. **背景執行**：讓掃描在背景進行
2. **進度顯示**：即時顯示進度條
3. **可中斷**：允許用戶暫停/繼續
4. **分段顯示**：每一關完成後立即顯示結果

---

### 挑戰 4：篩選邏輯準確性

**問題：** AI 能準確判斷篩選條件嗎？

**解決方案：**

**結構化提示（Structured Prompt）：**
```typescript
const prompt = `
分析以下股票是否符合第二關篩選條件：

股票代碼：${ticker}

【必須滿足的條件】
1. 連續配息 >= 5 年
2. 3年平均 ROE >= 8%
3. 負債比 < 60%
4. 獲利穩定（近3年 EPS 波動 < 30%）

請分析並回傳 JSON 格式：
{
  "passed": true/false,
  "consecutiveDividends": <years>,
  "avgROE3Y": <percentage>,
  "debtRatio": <percentage>,
  "epsStability": "stable" / "volatile",
  "reason": "<簡短說明>"
}
`;
```

**驗證機制：**
- 要求 AI 回傳具體數據
- 可以人工抽查驗證
- 建立信心分數機制

---

## 📊 UI/UX 設計

### 進度顯示

```typescript
interface ScanProgress {
  currentRound: number;
  totalRounds: number;
  roundName: string;
  processed: number;
  total: number;
  estimatedTime: number;
}

// UI 顯示
<div className="scan-progress">
  <h3>第 {currentRound}/{totalRounds} 關：{roundName}</h3>
  <ProgressBar value={processed} max={total} />
  <p>已處理：{processed}/{total} 檔</p>
  <p>預計剩餘時間：{estimatedTime} 分鐘</p>
</div>
```

### 每關結果顯示

```typescript
// 展示漏斗效果
<div className="funnel-visualization">
  <div className="round">
    <span>全市場</span>
    <strong>1700 檔</strong>
  </div>
  ↓
  <div className="round highlight">
    <span>第一關</span>
    <strong>523 檔</strong>
    <button>查看結果</button>
  </div>
  ↓
  <div className="round">
    <span>第二關</span>
    <strong>進行中... (125/523)</strong>
  </div>
  ↓
  <div className="round disabled">
    <span>第三關</span>
    <strong>待執行</strong>
  </div>
</div>
```

---

## ✅ 總結：技術挑戰評估

| 挑戰 | 難度 | 解決方案 | 狀態 |
|------|------|----------|------|
| 全市場資料獲取 | 🟡 中 | ⭐ 使用固定大池子（500檔起始） | ✅ 可行 |
| AI 調用成本 | 🟢 低 | 批次處理 + 快取 | ✅ 可行 |
| 掃描時間長 | 🟡 中 | 背景執行 + 進度顯示 | ✅ 可行 |
| 篩選準確性 | 🟡 中 | 結構化提示 + 驗證 | ✅ 可行 |
| UI 複雜度 | 🟢 低 | 漏斗圖 + 進度條 | ✅ 簡單 |

---

## 🎯 推薦實作方案

### 方案：**漸進式漏斗篩選**

**第一階段（MVP）：**
```typescript
const SCAN_CONFIG = {
  round1: {
    pool: CURATED_500_STOCKS,  // 起始池：精選 500 檔
    useAI: false,              // 本地篩選
    criteria: BASIC_HEALTH,
  },
  round2: {
    useAI: true,
    criteria: FINANCIAL_STABILITY,
  },
  round3: {
    useAI: true,
    criteria: INVESTMENT_VALUE,
  }
};
```

**優點：**
- ✅ 實作簡單（不需全市場資料API）
- ✅ 成本可控（約 $0.4）
- ✅ 時間合理（30-40 分鐘）
- ✅ 結果品質高

**第二階段（進階）：**
- 整合證交所 API，真正從全市場開始
- 增加自定義篩選條件
- 加入歷史回測功能

---

## 💬 需要確認的事項

1. **起始池大小**：
   - [ ] 選項A：固定 500 檔精選池（推薦）
   - [ ] 選項B：真的從全市場 1700 檔開始

2. **篩選條件**：
   - 上述三關的條件是否合理？
   - 需要調整嗎？

3. **掃描時間**：
   - 可以接受 30-40 分鐘嗎？
   - 還是希望更快？

請告訴我您的想法，我可以立即開始實作！🚀
