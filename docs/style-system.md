# 樣式系統文檔

## Tailwind CSS 使用規範

### 專案配色方案

#### 主要顏色
```typescript
// 從 constants/uiConstants.ts
const COLOR_CLASSES = {
  emerald: 'bg-emerald-500',   // 綠色 - 金融/便宜/正面
  indigo: 'bg-indigo-500',     // 靛藍 - 市場/分析
  amber: 'bg-amber-500',       // 琥珀 - 長期/穩健
  fuchsia: 'bg-fuchsia-500',   // 紫紅 - 新聞/熱門
  blue: 'bg-blue-600',         // 藍色 - 主題色/行動
  slate: 'bg-slate-900',       // 灰色 - 背景/文字
};
```

#### 語意化顏色

| 用途 | 顏色 | Tailwind Class | 說明 |
|------|------|----------------|------|
| 成功/便宜 | 綠色 | `bg-emerald-*` | 綠區標的、正面信號 |
| 資訊/分析 | 靛藍 | `bg-indigo-*` | 市場分析、數據 |
| 警告/穩健 | 琥珀 | `bg-amber-*` | 長期投資、中性 |
| 危險/過熱 | 紅色 | `bg-rose-*` | 風險警示、過熱 |
| 熱門/話題 | 紫紅 | `bg-fuchsia-*` | 市場熱點、新聞 |

### 常用樣式類別

#### 卡片樣式
```css
/* 標準卡片 */
.card-standard
rounded-[32px] bg-white border-2 border-slate-100 p-6 shadow-sm

/* 帶漸變背景的英雄卡片 */
.card-hero
bg-gradient-to-br from-slate-900 to-slate-800 
rounded-[40px] p-12 shadow-2xl border border-slate-700

/* 互動卡片（可點擊） */
.card-interactive
cursor-pointer group hover:-translate-y-1 hover:shadow-xl 
transition-all duration-300
```

#### 按鈕樣式
```css
/* 主要按鈕 */
.btn-primary
px-6 py-3 bg-blue-600 text-white font-bold rounded-full 
hover:bg-blue-700 transition-colors

/* 次要按鈕*/
.btn-secondary
px-4 py-2 bg-slate-200 text-slate-700 font-bold rounded-full 
hover:bg-slate-300 transition-colors

/* 圖標按鈕 */
.btn-icon
w-12 h-12 rounded-2xl flex items-center justify-center 
shadow-md transition-transform hover:scale-110
```

#### 徽章/標籤
```css
/* 狀態徽章 */
.badge-status
px-3 py-1.5 rounded-full text-[10px] font-black uppercase

/* 策略標籤 */
.badge-strategy
px-4 py-1.5 rounded-full text-xs font-black uppercase 
tracking-[0.2em] bg-white/20 backdrop-blur-md
```

### 間距系統

#### 標準間距
- `gap-2` (0.5rem) - 小元素之間
- `gap-4` (1rem) - 一般間距
- `gap-6` (1.5rem) - 卡片之間
- `gap-8` (2rem) - 區塊之間

#### 內邊距
- `p-4` - 小組件
- `p-6` - 標準卡片
- `p-8` - 大卡片
- `p-12` - 英雄區塊

### 圓角規範

| 元素類型 | 圓角大小 | Class |
|----------|----------|-------|
| 小按鈕 | 完全圓角 | `rounded-full` |
| 徽章 | 完全圓角 | `rounded-full` |
| 一般卡片 | 大圓角 | `rounded-3xl` (24px) |
| 特殊卡片 | 超大圓角 | `rounded-[32px]` 或 `rounded-[40px]` |
| 圖標容器 | 中等圓角 | `rounded-2xl` (16px) |

### 陰影層級

| 層級 | 用途 | Class |
|------|------|-------|
| 1 | 微妙提升 | `shadow-sm` |
| 2 | 標準卡片 | `shadow-md` |
| 3 | 懸浮效果 | `shadow-xl` |
| 4 | 英雄區塊 | `shadow-2xl` |

### 文字樣式

#### 標題層級
```css
h1: text-4xl md:text-5xl font-black
h2: text-3xl font-black  
h3: text-2xl font-black
h4: text-xl font-black
```

#### 正文
```css
大段落: text-lg leading-relaxed
標準: text-sm
小字: text-xs
極小: text-[10px] 或 text-[9px]
```

#### 字重
- `font-bold` - 一般加粗
- `font-black` - 超粗體（標題、重點）
- `font-medium` - 中等（描述文字）

### 動畫與過渡

#### 標準過渡
```css
transition-all duration-300  /* 通用過渡 */
transition-colors            /* 僅顏色變化 */
transition-transform         /* 僅變換效果 */
```

#### 懸浮效果
```css
hover:-translate-y-1   /* 卡片上升 */
hover:scale-105        /* 按鈕放大 */
hover:shadow-xl        /* 陰影增強 */
```

#### 進場動畫
```css
animate-in fade-in zoom-in duration-500
animate-in slide-in-from-bottom-6 duration-700
animate-pulse  /* 載入狀態 */
```

### 響應式設計

#### 斷點
- `sm:` - ≥ 640px
- `md:` - ≥ 768px
- `lg:` - ≥ 1024px
- `xl:` - ≥ 1280px

#### 網格系統
```css
/* 儀表板卡片 */
grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6

/* 新聞卡片 */
grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6

/* 兩欄佈局 */
grid grid-cols-1 lg:grid-cols-2 gap-8
```

### 最佳實踐

#### ✅ 推薦做法
1. **使用常量** - 從 `uiConstants.ts` 引用顏色
2. **語意化** - 使用 `bg-emerald-*` 而非具體色值
3. **一致性** - 遵循既定的圓角、間距規範
4. **可維護** - 將重複樣式提取到 `COMMON_CLASSES`

#### ❌ 避免做法
1. 不要使用內聯樣式 `style={{}}`（除非必要，如動態計算）
2. 不要硬編碼顏色值
3. 不要混用不同的圓角大小
4. 不要過度使用動畫（影響性能）

### 特殊組件樣式

#### 河流圖儀表
```typescript
// PriceLevelGauge 特殊樣式
const gaugeColors = {
  cheap: 'bg-emerald-500/30',
  support: 'bg-blue-500/40',
  overheated: 'bg-rose-400/40',
  indicator: 'bg-slate-900 border-x-2 border-white'
};
```

#### 狀態標籤
```typescript
// 從 marketUtils.ts
const STATUS_STYLES = {
  crisis_buy: 'bg-emerald-600 text-white shadow-lg ring-2 ring-emerald-100',
  bull_pullback: 'bg-indigo-600 text-white shadow-lg ring-4 ring-indigo-100',
  overheated: 'bg-rose-600 text-white shadow-lg ring-2 ring-rose-100',
};
```

## Tailwind 配置

如需自定義主題，編輯 `tailwind.config.js`：

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        // 品牌色擴展
      },
      borderRadius: {
        // 自定義圓角
      },
    },
  },
}
```

## 總結

遵循本樣式系統可以確保：
- ✅ 視覺一致性
- ✅ 易於維護
- ✅ 快速開發
- ✅ 良好的用戶體驗
