#!/usr/bin/env node

/**
 * 跨平台啟動腳本 (JavaScript)
 * 支援 Windows、macOS、Ubuntu
 */

const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');

console.log('\n🚀 PE Ratio Analyzer - 跨平台啟動器\n');
console.log('================================\n');

// 檢測操作系統
const platform = process.platform;
const isWindows = platform === 'win32';
const isMac = platform === 'darwin';
const isLinux = platform === 'linux';

console.log(`檢測到系統: ${isWindows ? 'Windows' :
        isMac ? 'macOS' :
            isLinux ? 'Linux/Ubuntu' : platform
    }\n`);

// 檢查 Node.js 版本
const nodeVersion = process.version;
console.log(`Node.js 版本: ${nodeVersion}`);

const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
if (majorVersion < 18) {
    console.error('❌ 錯誤：需要 Node.js 18 或更高版本');
    console.error(`   當前版本：${nodeVersion}`);
    console.error('   請訪問 https://nodejs.org/ 下載最新版本\n');
    process.exit(1);
}

console.log('✓ Node.js 版本符合要求\n');

// 檢查 node_modules
if (!fs.existsSync('node_modules')) {
    console.log('📦 首次運行，安裝依賴...\n');
    try {
        execSync('npm install', { stdio: 'inherit' });
        console.log('\n✓ 依賴安裝完成\n');
    } catch (error) {
        console.error('❌ 依賴安裝失敗');
        process.exit(1);
    }
}

// 檢查是否有重構代碼
const hasRefactoredApp = fs.existsSync('App_refactored.tsx');
const hasOriginalApp = fs.existsSync('App.tsx');

if (hasRefactoredApp && hasOriginalApp) {
    console.log('💡 檢測到重構版本的程式碼\n');
    console.log('是否使用重構後的代碼？');
    console.log('  [Y] 是（推薦）');
    console.log('  [N] 否（使用原始代碼）\n');

    // 在 Node.js 環境中，先跳過互動選擇，直接啟動
    console.log('提示：如需使用重構版，請手動執行：');
    console.log('  npm run apply-refactor\n');
}

// 啟動開發服務器
console.log('================================');
console.log('🌐 啟動開發服務器...');
console.log('================================\n');
console.log('訪問地址：http://localhost:3000/');
console.log(`停止服務：${isWindows ? 'Ctrl+C' : 'Ctrl+C 或 Cmd+C'}\n`);

// 跨平台啟動 npm dev
const npmCommand = isWindows ? 'npm.cmd' : 'npm';
const devProcess = spawn(npmCommand, ['run', 'dev'], {
    stdio: 'inherit',
    shell: true
});

devProcess.on('error', (error) => {
    console.error('❌ 啟動失敗:', error.message);
    process.exit(1);
});

devProcess.on('exit', (code) => {
    if (code !== 0) {
        console.log(`\n進程退出，代碼：${code}`);
    }
    process.exit(code);
});
