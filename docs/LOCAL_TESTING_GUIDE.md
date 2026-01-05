# 本地運行和測試指南

## 🚀 快速開始

### 前置檢查

確認您的環境已準備好：

```powershell
# 檢查 Node.js 版本（需要 >= 18）
node --version

# 檢查 npm 版本（需要 >= 9）
npm --version
```

如果版本不符，請先更新 Node.js。

---

## 📦 步驟一：應用重構後的代碼

### 選項 A：完全替換（推薦）⭐

這是最簡單的方式，直接使用重構後的代碼：

```powershell
# 1. 進入專案目錄
cd "c:\Users\user\Desktop\個人專案\PE_Ratio_Analyzer"

# 2. 備份原始 App.tsx
if (Test-Path "App.tsx") {
    Copy-Item "App.tsx" "App_backup_original.tsx"
    Write-Host "✅ 已備份原始 App.tsx" -ForegroundColor Green
}

# 3. 使用重構版本
Copy-Item "App_refactored.tsx" "App.tsx" -Force
Write-Host "✅ 已應用重構版 App.tsx" -ForegroundColor Green

# 4. 應用優化版組件（可選）
Copy-Item "components\Dashboard\DashboardCard_optimized.tsx" "components\Dashboard\DashboardCard.tsx" -Force
Copy-Item "components\PriceLevelGauge_optimized.tsx" "components\PriceLevelGauge.tsx" -Force
Write-Host "✅ 已應用優化版組件" -ForegroundColor Green

Write-Host "`n🎉 重構代碼應用完成！" -ForegroundColor Cyan
```

### 選項 B：手動測試（保守）

如果您想先測試，不替換原文件：

```powershell
# 暫時重命名原文件
Rename-Item "App.tsx" "App_original.tsx"
Copy-Item "App_refactored.tsx" "App.tsx"

# 測試完成後，如需恢復原文件：
# Remove-Item "App.tsx"
# Rename-Item "App_original.tsx" "App.tsx"
```

---

## 🔧 步驟二：配置環境

### 1. 檢查環境變數

創建或編輯 `.env` 文件（如果使用 Gemini API）：

```env
VITE_API_KEY=your_gemini_api_key_here
```

> **注意**：如果沒有 API Key，部分功能（掃描）將無法使用，但界面仍可正常顯示。

### 2. 確認依賴已安裝

```powershell
# 檢查 node_modules 是否存在
if (Test-Path "node_modules") {
    Write-Host "✅ 依賴已安裝" -ForegroundColor Green
} else {
    Write-Host "⚠️ 需要安裝依賴" -ForegroundColor Yellow
    npm install
}
```

---

## 🏃 步驟三：運行開發服務器

### 啟動應用

```powershell
# 啟動開發服務器
npm run dev
```

**預期輸出：**
```
  VITE v6.2.0  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

### 訪問應用

在瀏覽器中打開：**http://localhost:5173/**

---

## ✅ 步驟四：功能測試清單

### 1. 基礎界面測試

#### ✓ 頁面加載
- [ ] 頁面成功加載，無白屏
- [ ] Header 正確顯示「台股金融河流選股器」
- [ ] 導航按鈕顯示：全域戰情室、金融掃描、大盤指南、長予投資、市場消息

#### ✓ Dashboard 視圖
- [ ] 顯示「全域投資戰情室」標題
- [ ] 顯示「啟動全域掃描」按鈕
- [ ] 顯示 4 個儀表板卡片：
  - 金融板塊掃描（綠色）
  - 大盤位階指南（藍色）
  - 長予投資策略（琥珀色）
  - 市場題材風口（紫紅色）
- [ ] 每個卡片都有「更新數據」按鈕

### 2. 導航測試

#### ✓ 視圖切換
```
測試步驟：
1. 點擊「金融掃描」→ 應該顯示金融板塊掃描頁面
2. 點擊「大盤指南」→ 應該顯示大盤指南頁面（簡化版）
3. 點擊「長予投資」→ 應該顯示長予投資頁面（簡化版）
4. 點擊「市場消息」→ 應該顯示市場消息頁面（簡化版）
5. 點擊「全域戰情室」→ 返回 Dashboard
```

- [ ] 所有視圖切換流暢
- [ ] 切換時沒有錯誤
- [ ] 導航高亮顯示當前視圖

### 3. 交互測試

#### ✓ 卡片點擊
```
測試步驟：
1. 在 Dashboard 點擊「金融板塊掃描」卡片
   → 應該跳轉到金融掃描頁面
2. 返回 Dashboard，點擊其他卡片
   → 應該跳轉到對應頁面
```

- [ ] 卡片點擊響應
- [ ] 正確跳轉到對應視圖

#### ✓ 按鈕懸停效果
```
測試步驟：
1. 鼠標懸停在卡片上 → 應該有上升陰影效果
2. 鼠標懸停在「更新數據」按鈕上 → 應該變藍色並放大
3. 鼠標懸停在「啟動全域掃描」按鈕上 → 應該有漸變效果
```

- [ ] 懸停效果正常
- [ ] 過渡動畫流暢

### 4. 錯誤處理測試（可選）

如果有 API Key，可以測試掃描功能：

#### ✓ 掃描功能
```
測試步驟：
1. 點擊「金融板塊掃描」卡片的「更新數據」按鈕
   → 應該顯示「分析中」loading 狀態
   → 按鈕應該被禁用
   → 等待數據返回後顯示結果
```

- [ ] Loading 狀態正確顯示
- [ ] 按鈕在 loading 時禁用
- [ ] 數據返回後正確渲染

#### ✓ 錯誤處理
```
測試步驟：
1. 如果沒有 API Key 或網路錯誤
   → 應該顯示友好的錯誤訊息
   → 不應該崩潰
```

- [ ] 錯誤訊息友好
- [ ] 應用不崩潰

---

## 🐛 常見問題排查

### 問題 1：頁面白屏

**可能原因：**
- React 組件錯誤
- 缺少依賴

**解決方法：**
```powershell
# 1. 打開瀏覽器開發者工具（F12）查看錯誤
# 2. 檢查控制台（Console）是否有錯誤訊息
# 3. 重新安裝依賴
npm install

# 4. 清除緩存並重啟
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
npm install
npm run dev
```

### 問題 2：找不到模組錯誤

**錯誤示例：**
```
Cannot find module './components/Dashboard/Dashboard'
```

**解決方法：**
```powershell
# 檢查文件是否存在
Test-Path "components\Dashboard\Dashboard.tsx"

# 如果不存在，確認您已應用重構後的代碼
# 查看 components 目錄結構
Get-ChildItem -Recurse components
```

### 問題 3：TypeScript 類型錯誤

**錯誤示例：**
```
找不到模組 'react' 或其對應的型別宣告
```

**解決方法：**
```powershell
# 這是正常的，因為是編譯時檢查
# 只要應用能正常運行就沒問題
# 如需解決，重新安裝 @types 包：
npm install --save-dev @types/react @types/react-dom
```

### 問題 4：樣式不正常

**可能原因：**
- Tailwind CSS 未正確配置
- index.css 缺失

**解決方法：**
```powershell
# 檢查 index.css 是否存在並被引入
Get-Content "index.tsx" | Select-String "index.css"

# 確認 Tailwind 指令
Get-Content "index.css" | Select-String "@tailwind"
```

### 問題 5：熱重載不工作

**解決方法：**
```powershell
# 停止開發服務器（Ctrl+C）
# 重新啟動
npm run dev
```

---

## 📊 性能檢查

### 使用 React DevTools

1. 安裝 [React Developer Tools](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi) 瀏覽器擴展

2. 打開開發者工具，切換到 **Profiler** 標籤

3. 點擊錄製按鈕，執行操作（如切換視圖），然後停止

4. 查看性能分析

**檢查項目：**
- [ ] 組件渲染時間 < 16ms
- [ ] 沒有不必要的重渲染
- [ ] Memo 優化生效

### 檢查網路請求

打開開發者工具 **Network** 標籤：

- [ ] 靜態資源正常加載
- [ ] 沒有 404 錯誤
- [ ] API 請求（如有）正常

---

## 🧪 構建測試

### 構建生產版本

```powershell
# 構建
npm run build

# 預覽構建結果
npm run preview
```

**預期輸出：**
```
vite v6.2.0 building for production...
✓ 100 modules transformed.
dist/index.html                   1.05 kB │ gzip: 0.55 kB
dist/assets/index-xxxxx.css      50.23 kB │ gzip: 8.45 kB
dist/assets/index-xxxxx.js      180.12 kB │ gzip: 60.23 kB
✓ built in 3.45s
```

**檢查項目：**
- [ ] 構建成功，無錯誤
- [ ] dist 目錄生成
- [ ] 文件大小合理

---

## 📝 測試報告模板

完成測試後，您可以填寫此報告：

```markdown
## 測試報告

**測試日期：** 2026-01-05
**測試人員：** [您的名字]
**測試環境：** Windows 11 / Node.js 18.x

### ✅ 通過的測試
- [ ] 頁面加載正常
- [ ] Dashboard 顯示正確
- [ ] 導航切換流暢
- [ ] 卡片交互正常
- [ ] 樣式正確顯示
- [ ] 沒有控制台錯誤
- [ ] 構建成功

### ❌ 發現的問題
（如有問題，請列出）

### 💡 建議改進
（如有建議，請列出）

### 📸 截圖
（可選，添加關鍵頁面截圖）
```

---

## 🎯 完整測試腳本

您可以複製以下完整腳本一鍵運行測試：

```powershell
# ========================================
# PE Ratio Analyzer - 完整測試腳本
# ========================================

Write-Host "`n🚀 PE Ratio Analyzer 測試腳本" -ForegroundColor Cyan
Write-Host "================================`n" -ForegroundColor Cyan

# 1. 進入專案目錄
$ProjectPath = "c:\Users\user\Desktop\個人專案\PE_Ratio_Analyzer"
Set-Location $ProjectPath
Write-Host "📁 當前目錄：$ProjectPath`n" -ForegroundColor Yellow

# 2. 檢查環境
Write-Host "🔍 檢查環境..." -ForegroundColor Yellow
Write-Host "Node.js 版本：" -NoNewline
node --version
Write-Host "npm 版本：" -NoNewline
npm --version
Write-Host ""

# 3. 應用重構代碼（可選，取消註釋以啟用）
# Write-Host "📦 應用重構代碼..." -ForegroundColor Yellow
# Copy-Item "App_refactored.tsx" "App.tsx" -Force
# Write-Host "✅ 已應用 App_refactored.tsx`n" -ForegroundColor Green

# 4. 檢查依賴
if (Test-Path "node_modules") {
    Write-Host "✅ 依賴已安裝`n" -ForegroundColor Green
} else {
    Write-Host "⚠️ 安裝依賴中..." -ForegroundColor Yellow
    npm install
}

# 5. 啟動開發服務器
Write-Host "🏃 啟動開發服務器..." -ForegroundColor Yellow
Write-Host "訪問：http://localhost:5173/`n" -ForegroundColor Cyan
npm run dev
```

**使用方法：**
1. 將上述腳本保存為 `test-app.ps1`
2. 在專案目錄運行：`powershell -File test-app.ps1`

---

## 📞 需要幫助？

如果遇到問題：

1. **查看錯誤訊息** - 瀏覽器控制台（F12）
2. **檢查文件結構** - 確認所有文件都已創建
3. **查閱文檔** - docs/DEVELOPER_GUIDE.md
4. **重新安裝** - 清除 node_modules 重新安裝

---

## ✨ 測試成功標準

當您看到以下情況，表示測試成功：

✅ 開發服務器啟動，無錯誤  
✅ 瀏覽器訪問 http://localhost:5173/ 正常  
✅ Dashboard 正確顯示 4 個卡片  
✅ 視圖切換流暢  
✅ 瀏覽器控制台無錯誤  
✅ 構建成功（npm run build）

**恭喜！您的應用運行正常！** 🎉
