# PE Ratio Analyzer - 跨平台安裝指南

## 系統需求

- **Node.js**: 18或更高版本
- **npm**: 9或更高版本
- **操作系統**: Windows 10/11, macOS 10.15+, Ubuntu 20.04+

---

## 📦 安裝步驟

### Windows

#### 方法一：使用 Node.js 腳本（推薦）
```powershell
cd path\to\PE_Ratio_Analyzer
npm install
npm run start
```

#### 方法二：使用 PowerShell 腳本
```powershell
npm install
.\start-dev.ps1
```

#### 方法三：手動啟動
```powershell
npm install
npm run dev
```

---

### macOS

#### 方法一：使用 Bash 腳本（推薦）
```bash
cd path/to/PE_Ratio_Analyzer
npm install
chmod +x start.sh
./start.sh
```

#### 方法二：使用 npm 腳本
```bash
npm install
npm run start:unix
```

#### 方法三：手動啟動
```bash
npm install
npm run dev
```

---

### Linux (Ubuntu/Debian)

#### 方法一：使用 Bash 腳本（推薦）
```bash
cd path/to/PE_Ratio_Analyzer
npm install
chmod +x start.sh
./start.sh
```

#### 方法二：使用 npm 腳本
```bash
npm install
npm run start:unix
```

#### 方法三：手動啟動
```bash
npm install
npm run dev
```

---

## 🚀 快速啟動命令

### 所有平台通用

```bash
# 安裝依賴
npm install

# 啟動開發服務器
npm run dev

# 或使用跨平台啟動器
npm start
```

---

## 📋 可用的 npm 腳本

| 命令 | 說明 | 平台 |
|------|------|------|
| `npm run dev` | 啟動開發服務器 | 全平台 ✅ |
| `npm run build` | 構建生產版本 | 全平台 ✅ |
| `npm run preview` | 預覽構建結果 | 全平台 ✅ |
| `npm start` | 跨平台啟動器（Node.js） | 全平台 ✅ |
| `npm run start:unix` | Bash 啟動腳本 | macOS/Linux |
| `npm run apply-refactor` | 應用重構代碼 | 全平台 ✅ |
| `npm run test-api` | 測試台股 API | 全平台 ✅ |

---

## 🛠️ 不同平台的特殊設置

### Windows

**環境變數設置：**
```powershell
# PowerShell
$env:VITE_API_KEY="your_api_key_here"

# 或創建 .env 文件
echo VITE_API_KEY=your_api_key_here > .env
```

**路徑問題：**
- Windows 使用反斜線 `\`，但 Node.js 會自動處理
- 建議使用正斜線 `/` 或 `path.join()`

---

### macOS

**環境變數設置：**
```bash
# Bash/Zsh
export VITE_API_KEY="your_api_key_here"

# 或創建 .env 文件
echo "VITE_API_KEY=your_api_key_here" > .env
```

**權限設置：**
```bash
# 給腳本執行權限
chmod +x start.sh
```

---

### Linux (Ubuntu)

**環境變數設置：**
```bash
# Bash
export VITE_API_KEY="your_api_key_here"

# 或創建 .env 文件
echo "VITE_API_KEY=your_api_key_here" > .env
```

**可能需要的額外套件：**
```bash
# 如果遇到 build-essential 相關錯誤
sudo apt-get update
sudo apt-get install build-essential

# 如果遇到 node-gyp 錯誤
sudo apt-get install python3
```

---

## 🔍 故障排除

### Windows

**問題 1: 無法執行 ps1 腳本**
```powershell
# 解決方法：允許腳本執行
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

**問題 2: 找不到 npm**
- 確認 Node.js 已正確安裝
- 檢查環境變數 PATH 是否包含 Node.js 路徑

---

### macOS

**問題 1: 權限被拒絕**
```bash
# 解決方法：給予執行權限
chmod +x start.sh
```

**問題 2: command not found**
```bash
# 確認 Node.js 安裝
which node
which npm

# 如未安裝，使用 Homebrew 安裝
brew install node
```

---

### Linux

**問題 1: EACCES 權限錯誤**
```bash
# 不要使用 sudo npm
# 改為配置 npm 全局目錄
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
source ~/.bashrc
```

**問題 2: node-gyp 編譯錯誤**
```bash
# 安裝編譯工具
sudo apt-get install build-essential
```

---

## 📁 項目結構（跨平台）

```
PE_Ratio_Analyzer/
├── start.js          # Node.js 啟動器（全平台）
├── start.sh          # Bash 啟動器（macOS/Linux）
├── start-dev.ps1     # PowerShell 啟動器（Windows）
├── package.json      # 跨平台 npm 配置
├── vite.config.ts    # Vite 配置
├── tsconfig.json     # TypeScript 配置
├── .env              # 環境變數（需自行創建）
├── src/
│   ├── App.tsx
│   ├── components/
│   ├── services/
│   └── ...
└── ...
```

---

## 🌍 訪問應用

所有平台啟動後，在瀏覽器訪問：

```
http://localhost:3000/
```

---

## 💡 開發建議

### 使用 VS Code（推薦）

**安裝擴展：**
- ESLint
- Prettier
- Vite
- TypeScript and JavaScript Language Features

**跨平台設置：**
```json
// .vscode/settings.json
{
  "files.eol": "\n",  // 統一使用 LF
  "editor.formatOnSave": true
}
```

### Git 設置

```bash
# 統一換行符（重要！）
git config --global core.autocrlf input  # macOS/Linux
git config --global core.autocrlf true   # Windows
```

---

## ✅ 驗證安裝

### 檢查清單

在所有平台上，執行以下命令驗證：

```bash
# 1. 檢查 Node.js
node --version  # 應該 >= 18

# 2. 檢查 npm
npm --version   # 應該 >= 9

# 3. 安裝依賴
npm install     # 應該無錯誤

# 4. 啟動開發服務器
npm run dev     # 應該成功啟動

# 5. 測試台股 API
npm run test-api  # 應該返回股票數據
```

**預期結果：**
- ✅ 所有命令執行無錯誤
- ✅ 瀏覽器能訪問 http://localhost:3000/
- ✅ 頁面正常顯示
- ✅ 無控制台錯誤

---

## 📚 相關文檔

- [開發者指南](./DEVELOPER_GUIDE.md)
- [測試指南](./TESTING_GUIDE.md)
- [本地測試指南](./LOCAL_TESTING_GUIDE.md)

---

## 🆘 需要幫助？

如果遇到問題：

1. 查看相關文檔
2. 檢查 GitHub Issues
3. 確認 Node.js 版本是否符合要求
4. 刪除 `node_modules` 和 `package-lock.json` 重新安裝

---

**祝您使用愉快！** 🎉
