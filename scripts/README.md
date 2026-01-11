# 台股資料匯入腳本使用說明

## 快速開始

### 1. 設定環境變數

確保 `.env` 檔案包含以下 API 金鑰：

```bash
FINMIND_TOKEN=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJkYXRlIjoiMjAyNi0wMS0xMCAyMjo0OToyOCIsInVzZXJfaWQiOiJhY3N4NzMzOSIsImVtYWlsIjoiYWNzeDczMzlAZ21haWwuY29tIiwiaXAiOiIzNi4yMjYuMTQ2LjEzOCJ9.eKNC5txrMcBYgSYZF20uQirAFIMPxg3yanXUBDrW9vE
FUGLE_API_KEY=OWE0YTNmZDItODJiMS00NDhkLTlmOTktYWJkODgyNDcxMTgyIGVlNWMyMzdjLWVhNzYtNDRiNC05YTRlLWIyZjg2OTMxOGQ1MQ==  # 可選，目前主要使用 FinMind
DATABASE_URL=postgresql://fachu@localhost:5432/taiwan_stock
```

### 2. 執行資料匯入

```bash
# 完整匯入 (首次執行，下載過去1年資料)
npm run import:data

# 僅匯入股票清單 (快速測試)
npm run import:stocks

# 僅更新最近30天資料
npm run import:recent
```

## 匯入內容

### 完整匯入 (`npm run import:data`)

- ✅ 台股上市/上櫃公司清單 (~1700檔)
- ✅ 過去1年歷史價格資料
- ✅ PBR (股價淨值比)  
- ✅ 60日、240日移動平均線
- ✅ 大盤指數 (加權指數、0050、0056)

### 預計執行時間

- 股票清單匯入：~30秒
- 完整資料匯入：~2-3小時 (1700檔股票)
- 近期資料更新：~30分鐘

## API 使用限制

### FinMind API
- **限制**：600 calls/hour
- **策略**：批次處理，每批50檔，間隔10秒
- **預估**：每小時處理約600檔股票

### 注意事項

⚠️ 首次完整匯入需要較長時間，建議：
1. 在網路穩定的環境執行
2. 確保電腦不會休眠
3. 可以先執行 `npm run import:stocks` 測試連線

## 進度監控

腳本會即時顯示進度：

```
📦 Processing batch 5/34
  ✓ 2330 (250/1700) - 365 days
  ✓ 2317 (251/1700) - 365 days
  ⚠️  No price data for 1234
  ❌ Failed to process 5678: API error
```

## 錯誤處理

### 常見錯誤

1. **Token is illegal** → 檢查 `.env` 中的 `FINMIND_TOKEN`
2. **API call limit exceeded** → 等待1小時後重新執行
3. **Database not available** → 確認 PostgreSQL 服務運行中

### 重新執行

腳本支持中斷後重新執行，會自動跳過已存在的資料 (使用 upsert)。

## 資料驗證

匯入完成後，可在資料庫中驗證：

```sql
-- 檢查股票總數
SELECT COUNT(*) FROM stocks;

-- 檢查資料日期範圍
SELECT 
  MIN(date) as earliest,
  MAX(date) as latest,
  COUNT(*) as total_records
FROM stock_daily_data;

-- 檢查各股票資料筆數
SELECT 
  s.symbol,
  s.name,
  COUNT(sdd.id) as days
FROM stocks s
LEFT JOIN stock_daily_data sdd ON s.id = sdd."stockId"
GROUP BY s.id, s.symbol, s.name
ORDER BY days DESC
LIMIT 10;
```

## 定期更新

建議設定 cron job 每日更新：

```bash
# 每個交易日收盤後更新 (18:00)
0 18 * * 1-5 cd /path/to/project && npm run import:recent
```
