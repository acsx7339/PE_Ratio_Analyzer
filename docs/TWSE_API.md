# 台灣證券交易所 (TWSE) OpenAPI 資訊

## 官方 API

### API 基本資訊
- **Base URL**: `https://openapi.twse.com.tw/v1`
- **Swagger 文件**: https://openapi.twse.com.tw/v1/swagger.json
- **好處**: 無需 Token，無 API 呼叫限制

## 主要 API 端點

### 1. 個股每日成交資訊
- **端點**: `/exchangeReport/STOCK_DAY_ALL`
- **說明**: 上市個股日成交資訊
- **回傳欄位**:
  - Date: 日期
  - Code: 證券代號
  - Name: 證券名稱
  - TradeVolume: 成交股數
  - TradeValue: 成交金額
  - OpeningPrice: 開盤價
  - HighestPrice: 最高價
  - LowestPrice: 最低價
  - ClosingPrice: 收盤價
  - Change: 漲跌價差
  - Transaction: 成交筆數

### 2. 個股本益比、殖利率及股價淨值比
- **端點**: `/exchangeReport/BWIBBU_ALL`
- **說明**: 依代碼查詢
- **回傳欄位**:
  - Date: 日期
  - Code: 股票代號
  - Name: 股票名稱
  - PEratio: 本益比
  - DividendYield: 殖利率(%)
  - PBratio: 股價淨值比

### 3. 個股月成交資訊
- **端點**: `/exchangeReport/FMSRFK_ALL`
- **回傳欄位**:
  - Month: 月份
  - Code: 股票代號
  - Name: 股票名稱
  - HighestPrice: 最高價
  - LowestPrice: 最低價
  - WeightedAvgPriceAB: 加權平均價
  - Transaction: 成交筆數
  - TradeValueA: 成交金額
  - TradeVolumeB: 成交股數
  - TurnoverRatio: 週轉率(%)

### 4. 發行量加權股價指數歷史資料
- **端點**: `/indicesReport/MI_5MINS_HIST`
- **回傳欄位**:
  - Date: 日期
  - OpeningIndex: 開盤指數
  - HighestIndex: 最高指數
  - LowestIndex: 最低指數
  - ClosingIndex: 收盤指數

### 5. 集中市場融資融券餘額
- **端點**: `/exchangeReport/MI_MARGN`

### 6. 上市公司基本資料
- **端點**: `/opendata/t187ap03_L`

### 7. 上市公司每月營業收入
- **端點**: `/opendata/t187ap05_L`

## 優勢比較

| 特點 | TWSE OpenAPI | FinMind API |
|------|--------------|-------------|
| API 限制 | **無限制** | 600 calls/hour |
| Token | **不需要** | 需要註冊取得 |
| 資料來源 | 官方 | 第三方整理 |
| 資料新鮮度 | **官方即時** | 次日更新 |
| 個股日線 | ✅ | ✅ |
| PBR/PER | ✅ | ✅ |
| 殖利率 | ✅ | ✅ |
| 財報資料 | ✅ (需另外處理) | ✅ (已整理) |

## 建議使用策略

### 方案 A：純 TWSE API (推薦)
優點：
- ✅ 無 API 限制，可快速下載
- ✅ 官方資料，最可靠
- ✅ 不需要 Token 管理

缺點：
- ⚠️ API 結構較複雜
- ⚠️ 需要自行整合多個端點

### 方案 B：TWSE + FinMind 混合
- **歷史價格**：使用 TWSE (避免 rate limit)
- **財務指標**：使用 FinMind (資料已整理)

## 範例：TWSE API 使用

```typescript
// 下載個股日成交資訊
async function downloadStockDayFromTWSE(date: string) {
  const response = await axios.get(
    'https://openapi.twse.com.tw/v1/exchangeReport/STOCK_DAY_ALL'
  );
  return response.data;
}

// 下載 PBR/PER/殖利率
async function downloadPBRFromTWSE() {
  const response = await axios.get(
    'https://openapi.twse.com.tw/v1/exchangeReport/BWIBBU_ALL'
  );
  return response.data;
}
```

## 實作注意事項

1. **日期格式**: TWSE 使用民國年，可能需要轉換
2. **資料頻率**: 每日資料通常在當日 17:00 後更新
3. **假日**: 交易日才有資料，需檢查空值
4. **資料欄位**: 某些欄位可能為 "-" 或空字串，需要錯誤處理

## 參考資源

- [TWSE OpenAPI 平台](https://openapi.twse.com.tw)
- [TWSE 使用條款](https://www.twse.com.tw/zh/page/terms/use.html)
