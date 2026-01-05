# 台股 API 測試指南

## 🧪 如何測試台股 API

### 方法一：使用測試腳本（推薦）

#### Step 1: 打開新的 PowerShell 終端

```powershell
# 在專案目錄打開新的終端
cd "c:\Users\user\Desktop\個人專案\PE_Ratio_Analyzer"
```

#### Step 2: 安裝 tsx（如果還沒安裝）

```powershell
npm install -D tsx
```

#### Step 3: 執行測試腳本

```powershell
npx tsx test-taiwan-stock-api.ts
```

**預期輸出：**
```
=================================
台股 API 測試開始
=================================

【測試 1】獲取 2881 基本資訊...
✓ 成功！
  股票名稱: 富邦金控
  產業別: 金融保險業

【測試 2】獲取 2881 當前股價...
✓ 成功！
  當前股價: $75.5

【測試 3】綜合分析 2881...
這需要一些時間，請稍候...

✓ 成功！

===== 完整分析結果 =====
股票代號: 2881
股票名稱: 富邦金控
當前股價: $75.5
當前 PB: 1.23
PB 25分位: 1.10
PB 50分位: 1.35
PB 75分位: 1.60
ROE: 12.5%
連續配息: 10 年
平均成交量(20日): 15000 張
========================
```

---

### 方法二：在瀏覽器中測試

#### Step 1: 創建測試頁面

我已經為您創建了一個簡單的測試頁面組件。

#### Step 2: 在應用中添加測試路由

在瀏覽器訪問：http://localhost:3000/

然後在開發者工具的 Console 中執行：

```javascript
// 測試獲取股票資料
import('./services/taiwanStockAPI').then(api => {
  api.getCompleteStockData('2881').then(data => {
    console.log('測試結果:', data);
  });
});
```

---

### 方法三：手動 API 測試

#### 直接測試 FinMind API：

**在瀏覽器打開以下 URL：**

1. **測試股票資訊：**
```
https://api.finmindtrade.com/api/v4/data?dataset=TaiwanStockInfo&data_id=2881
```

2. **測試股價：**
```
https://api.finmindtrade.com/api/v4/data?dataset=TaiwanStockPrice&data_id=2881&start_date=2024-01-01
```

3. **測試財報：**
```
https://api.finmindtrade.com/api/v4/data?dataset=TaiwanStockFinancialStatements&data_id=2881
```

如果能看到 JSON 資料返回，表示 API 可以正常使用！

---

## 🔍 排查問題

### 問題 1: tsx 安裝卡住

**症狀：** 執行 `npx tsx` 時顯示 "Need to install... Ok to proceed? (y)"

**解決：**
```powershell
# 按 'y' 然後按 Enter
# 或者先手動安裝
npm install -D tsx
```

---

### 問題 2: CORS 錯誤

**症狀：** 瀏覽器 Console 顯示 CORS error

**解決：**
- FinMind API 支持跨域請求，不應該有 CORS 問題
- 如果有，可能是網路問題，請檢查網路連線

---

### 問題 3: API 無回應

**症狀：** 請求一直 loading，沒有返回

**解決：**
```powershell
# 1. 測試網路連線
Invoke-WebRequest -Uri "https://api.finmindtrade.com/api/v4/data?dataset=TaiwanStockInfo&data_id=2881"

# 2. 檢查是否有防火牆阻擋
```

---

### 問題 4: 資料格式錯誤

**症狀：** 返回的資料格式不對

**解決：**
- 檢查 API 是否更新了格式
- 查看 FinMind 官方文檔：https://finmindtrade.com/

---

## 📋 測試檢查清單

完成以下測試確認 API 正常：

- [ ] ✓ 能獲取股票基本資訊（名稱、產業）
- [ ] ✓ 能獲取股價歷史資料
- [ ] ✓ 能獲取財務報表
- [ ] ✓ 能獲取股利資料
- [ ] ✓ 能計算 ROE
- [ ] ✓ 能計算 PB Ratio
- [ ] ✓ 能計算連續配息年數
- [ ] ✓ 能獲取籌碼資料

如果以上都通過，表示台股 API 服務可以正常使用！

---

## 🚀 下一步

測試通過後，您可以：

1. **整合到現有 Hooks**
   - 更新 `useFinancialScanner` 使用新 API
   - 替換 Gemini AI 調用

2. **實作漏斗篩選**
   - 使用 `scannerServiceAPI.ts` 中的三關篩選

3. **添加更多股票**
   - 擴展到全市場或更多產業

---

## 💡 快速測試命令

**最簡單的測試方式：**

```powershell
# 一行命令完成安裝和測試
npm install -D tsx && npx tsx test-taiwan-stock-api.ts
```

這會自動安裝 tsx 並執行完整測試！
