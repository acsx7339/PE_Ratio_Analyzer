# PE Ratio Analyzer - 開發者使用指南

## 📖 專案概述

PE Ratio Analyzer 是一個台股金融選股分析工具，使用 AI 驅動的量化策略，幫助投資者識別優質投資標的。

### 核心功能
- 🔍 **金融板塊掃描** - 基於本淨比河流圖的估值分析
- 📊 **大盤位階指南** - 判斷市場整體位置
- 👑 **長予投資策略** - 中長期穩健投資標的篩選
- ⚡ **市場熱點追蹤** - 題材炒作和籌碼動向分析

## 🚀 快速開始

### 前置需求
- Node.js ≥ 18
- npm ≥ 9

### 安裝
```bash
# 克隆專案
git clone <repository-url>
cd PE_Ratio_Analyzer

# 安裝依賴
npm install

# 啟動開發服務器
npm run dev
```

### 環境配置
創建 `.env` 文件：
```env
VITE_API_KEY=your_gemini_api_key
```

## 📁 專案結構

```
PE_Ratio_Analyzer/
├── components/          # React 組件
│   ├── Dashboard/      # 儀表板組件
│   ├── Layout/         # 佈局組件
│   ├── ErrorBoundary.tsx
│   ├── PriceLevelGauge.tsx
│   └── RiverChart.tsx
├── hooks/              # 自定義 Hooks
│   ├── useFinancialScanner.ts
│   ├── useMarketStatus.ts
│   ├── useMarketNews.ts
│   └── useGlobalScan.ts
├── services/           # API 服務層
│   └── geminiService.ts
├── utils/              # 工具函數
│   ├── marketUtils.ts
│   └── errorHandler.ts
├── constants/          # 常量配置
│   ├── uiConstants.ts
│   └── businessConstants.ts
├── types/              # TypeScript 類型
│   ├── types.ts
│   └── componentTypes.ts
├── docs/               # 文檔
└── App.tsx            # 主應用組件
```

## 🧩 核心概念

### 1. 自定義 Hooks

#### useFinancialScanner
用於金融股票掃描的 Hook。

```typescript
import { useFinancialScanner } from './hooks/useFinancialScanner';

function MyComponent() {
  const { loading, results, error, scan } = useFinancialScanner();

  const handleScan = () => {
    scan(false); // false = 金融掃描, true = 長期掃描
  };

  return (
    <div>
      <button onClick={handleScan} disabled={loading}>
        掃描
      </button>
      {loading && <Spinner />}
      {error && <ErrorMessage message={error} />}
      {results && <ResultsTable data={results} />}
    </div>
  );
}
```

**API:**
- `loading: boolean` - 載入狀態
- `results: ScannerResult[] | null` - 掃描結果
- `error: string | null` - 錯誤訊息
- `scan: (isBroadMarket: boolean) => Promise<void>` - 執行掃描

#### useGlobalScan
協調多個掃描操作。

```typescript
const globalScan = useGlobalScan(
  financialScan,  // 金融掃描函數
  marketScan,     // 市場掃描函數
  longTermScan,   // 長期掃描函數
  newsScan        // 新聞掃描函數
);

// 使用
<button onClick={globalScan.scan}>
  全域掃描
</button>
```

### 2. 錯誤處理

#### 使用錯誤邊界
```typescript
import ErrorBoundary from './components/ErrorBoundary';

<ErrorBoundary>
  <App />
</ErrorBoundary>
```

#### 自定義錯誤類型
```typescript
import { ApiError, NetworkError } from './utils/errorHandler';

try {
  await fetchData();
} catch (error) {
  if (error instanceof NetworkError) {
    // 處理網路錯誤
  } else if (error instanceof ApiError) {
    // 處理 API 錯誤
  }
}
```

### 3. 常量管理

#### 使用 UI 常量
```typescript
import { LOADING_MESSAGES, ERROR_MESSAGES } from './constants/uiConstants';

// 使用載入訊息
<span>{LOADING_MESSAGES.analyzing}</span>

// 使用錯誤訊息
setError(ERROR_MESSAGES.scanFailed);
```

#### 使用業務常量
```typescript
import { THRESHOLDS } from './constants/businessConstants';

// 使用閾值
if (dividendYears >= THRESHOLDS.greenZone.dividendYears) {
  // 符合條件
}
```

## 🎨 樣式指南

### 使用標準顏色
```typescript
import { COLOR_CLASSES } from './constants/uiConstants';

<div className={COLOR_CLASSES.emerald}>
  綠色標誌
</div>
```

### 卡片樣式
```jsx
<div className="rounded-[32px] bg-white border-2 border-slate-100 p-6 shadow-sm">
  卡片內容
</div>
```

### 按鈕樣式
```jsx
<button className="px-6 py-3 bg-blue-600 text-white font-bold rounded-full hover:bg-blue-700 transition-colors">
  主要按鈕
</button>
```

詳見 [樣式系統文檔](file:///c:/Users/user/Desktop/個人專案/PE_Ratio_Analyzer/docs/style-system.md)

## ⚡ 性能優化

### 使用 React.memo
```typescript
import { memo } from 'react';

const MyComponent = memo(({ prop1, prop2 }) => {
  // 組件內容
});
```

### 使用 useMemo
```typescript
const sortedData = useMemo(() => {
  return data.sort((a, b) => b.value - a.value);
}, [data]);
```

### 使用 useCallback
```typescript
const handleClick = useCallback(() => {
  doSomething();
}, [dependency]);
```

詳見 [性能優化指南](file:///c:/Users/user/Desktop/個人專案/PE_Ratio_Analyzer/docs/performance-optimization.md)

## 🧪 測試

### 運行測試
```bash
npm test                    # 運行所有測試
npm test -- --coverage      # 生成覆蓋率報告
npm test -- --watch         # 監聽模式
```

### 編寫測試
```typescript
import { renderHook } from '@testing-library/react';
import { useFinancialScanner } from '../useFinancialScanner';

it('應該正確初始化', () => {
  const { result } = renderHook(() => useFinancialScanner());
  expect(result.current.loading).toBe(false);
});
```

詳見 [測試指南](file:///c:/Users/user/Desktop/個人專案/PE_Ratio_Analyzer/docs/testing-guide.md)

## 🔧 常見問題

### Q: 如何添加新的掃描策略？
1. 在 `services/geminiService.ts` 添加 API 函數
2. 創建對應的自定義 Hook
3. 在 Dashboard 中添加新卡片
4. 更新類型定義

### Q: 如何修改常量？
直接編輯 `constants/` 目錄下的文件，所有引用會自動更新。

### Q: 如何調整樣式？
優先使用 Tailwind 類別，查閱 [樣式系統文檔](file:///c:/Users/user/Desktop/個人專案/PE_Ratio_Analyzer/docs/style-system.md)。

### Q: 性能慢怎麼辦？
1. 使用 React DevTools Profiler 分析
2. 檢查是否過度渲染
3. 應用 React.memo、useMemo、useCallback
4. 參考 [性能優化指南](file:///c:/Users/user/Desktop/個人專案/PE_Ratio_Analyzer/docs/performance-optimization.md)

## 📚 參考文檔

- [狀態管理評估](file:///c:/Users/user/Desktop/個人專案/PE_Ratio_Analyzer/docs/state-management-assessment.md)
- [性能優化指南](file:///c:/Users/user/Desktop/個人專案/PE_Ratio_Analyzer/docs/performance-optimization.md)
- [樣式系統文檔](file:///c:/Users/user/Desktop/個人專案/PE_Ratio_Analyzer/docs/style-system.md)
- [測試指南](file:///c:/Users/user/Desktop/個人專案/PE_Ratio_Analyzer/docs/testing-guide.md)

## 🤝 貢獻指南

### 代碼風格
- 使用 TypeScript 嚴格模式
- 遵循 ESLint 規則
- 組件使用函數式組件 + Hooks
- 文件命名使用 PascalCase（組件）或 camelCase（工具）

### 提交規範
```
feat: 添加新功能
fix: 修復 bug
docs: 更新文檔
style: 代碼格式調整
refactor: 重構代碼
test: 添加測試
chore: 構建工具或輔助工具變動
```

### Pull Request 流程
1. Fork 專案
2. 創建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交變更 (`git commit -m 'feat: Add AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 開啟 Pull Request

## 📝 更新日誌

### v2.0.0 (重構版)
- ✅ 組件模塊化（從 889 行拆分到 20+ 文件）
- ✅ 自定義 Hooks 封裝
- ✅ 完善錯誤處理
- ✅ 常量集中管理
- ✅ 性能優化（React.memo 等）
- ✅ 完整文檔體系

### v1.0.0 (原始版)
- 基礎功能實現

## 📞 支持

如有問題，請：
1. 查閱相關文檔
2. 搜索已有 Issues
3. 創建新 Issue

---

**祝編碼愉快！** 🎉
