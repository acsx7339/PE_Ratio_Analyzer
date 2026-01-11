# TwStock PBR Analyzer (台灣股市本益比分析儀)

這是一個用於分析台灣股市本益比 (P/E Ratio) 與股價淨值比 (PBR) 的工具。

## 功能特色

- **雙 API 整合**：整合 Fugle (富果) 與 FinMind API，提供即時股價與豐富的歷史財務數據。
- **技術指標分析**：支援移動平均線 (MA) 等技術指標計算與圖表呈現。
- **AI 輔助分析**：整合 Google Gemini AI，提供市場新聞解讀與情緒分析（需自行申請 API Key）。
- **互動式圖表**：使用 Recharts 繪製清晰的股價走勢與財務指標圖表。

## 安裝說明

請先確認您的環境已安裝 Node.js (建議 v18 以上) 與 pnpm。

```bash
# 安裝相依套件
pnpm install
```

## 環境設定

請在專案根目錄建立 `.env.local` 檔案，填入以下變數：

```env
# Google Gemini API Key (用於 AI 分析)
GEMINI_API_KEY=您的_GEMINI_API_KEY

# Fugle API Key (用於即時股價)
FUGLE_API_KEY=您的_FUGLE_API_KEY

# Database Configuration (若有使用本地資料庫)
DATABASE_URL=postgres://user:password@localhost:5432/db_name
```

## 執行與建置

### 開發模式

啟動本地開發伺服器：

```bash
pnpm run dev
```

### 建置專案

編譯前端與後端程式碼：

```bash
pnpm run build
```

### 啟動 Production 伺服器

```bash
pnpm start
```
