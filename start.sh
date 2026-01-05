#!/bin/bash

##############################################
# PE Ratio Analyzer - 啟動腳本 (macOS/Linux)
##############################################

echo ""
echo "🚀 PE Ratio Analyzer - 啟動器"
echo "================================"
echo ""

# 檢查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 錯誤：未安裝 Node.js"
    echo "請訪問 https://nodejs.org/ 下載安裝"
    exit 1
fi

echo "檢測到 Node.js 版本: $(node --version)"
echo "npm 版本: $(npm --version)"
echo ""

# 檢查依賴
if [ ! -d "node_modules" ]; then
    echo "📦 首次運行，安裝依賴..."
    npm install
    echo ""
fi

# 檢查重構代碼
if [ -f "App_refactored.tsx" ] && [ -f "App.tsx" ]; then
    echo "💡 檢測到重構版本的程式碼"
    echo ""
    read -p "是否使用重構後的代碼？[Y/n] " -n 1 -r
    echo ""
    
    if [[ $REPLY =~ ^[Yy]$ ]] || [[ -z $REPLY ]]; then
        echo "📦 應用重構代碼..."
        
        # 備份原文件
        if [ -f "App.tsx" ]; then
            TIMESTAMP=$(date +%Y%m%d_%H%M%S)
            cp App.tsx "App_backup_${TIMESTAMP}.tsx"
            echo "✓ 已備份: App_backup_${TIMESTAMP}.tsx"
        fi
        
        # 應用重構版本
        cp App_refactored.tsx App.tsx
        echo "✓ 已應用重構版 App.tsx"
        
        # 應用優化組件
        if [ -f "components/Dashboard/DashboardCard_optimized.tsx" ]; then
            cp components/Dashboard/DashboardCard_optimized.tsx components/Dashboard/DashboardCard.tsx
            echo "✓ 已應用優化版 DashboardCard"
        fi
        
        if [ -f "components/PriceLevelGauge_optimized.tsx" ]; then
            cp components/PriceLevelGauge_optimized.tsx components/PriceLevelGauge.tsx
            echo "✓ 已應用優化版 PriceLevelGauge"
        fi
        
        echo ""
    fi
fi

echo "================================"
echo "🌐 啟動開發服務器..."
echo "================================"
echo ""
echo "訪問地址：http://localhost:3000/"
echo "停止服務：Ctrl+C 或 Cmd+C"
echo ""

# 啟動開發服務器
npm run dev
