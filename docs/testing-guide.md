# Hook 測試示例

## 測試框架設置

本專案推薦使用 **Vitest + React Testing Library** 進行測試。

### 安裝依賴

```bash
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

### 配置 Vitest

`vite.config.ts`:
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
});
```

## useFinancialScanner 測試示例

`hooks/__tests__/useFinancialScanner.test.ts`:

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useFinancialScanner } from '../useFinancialScanner';
import * as geminiService from '../../services/geminiService';

// Mock the service
vi.mock('../../services/geminiService');

describe('useFinancialScanner', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('應該初始化為預設狀態', () => {
    const { result } = renderHook(() => useFinancialScanner());

    expect(result.current.loading).toBe(false);
    expect(result.current.results).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('應該成功獲取掃描結果', async () => {
    const mockData = [
      {
        ticker: '2881',
        name: '富邦金',
        currentPrice: 100,
        currentPB: 1.2,
        // ... other properties
      },
    ];

    vi.mocked(geminiService.scanFinancialStocks).mockResolvedValue(mockData);

    const { result } = renderHook(() => useFinancialScanner());

    // 開始掃描
    result.current.scan(false);

    // 檢查 loading 狀態
    expect(result.current.loading).toBe(true);

    // 等待結果
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.results).toEqual(mockData);
    expect(result.current.error).toBeNull();
  });

  it('應該正確處理錯誤', async () => {
    const mockError = new Error('Network error');
    vi.mocked(geminiService.scanFinancialStocks).mockRejectedValue(mockError);

    const { result } = renderHook(() => useFinancialScanner());

    result.current.scan(false);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.results).toBeNull();
    expect(result.current.error).toBeTruthy();
  });

  it('應該區分金融掃描和長期掃描', async () => {
    const mockData = [];
    vi.mocked(geminiService.scanFinancialStocks).mockResolvedValue(mockData);

    const { result } = renderHook(() => useFinancialScanner());

    // 測試金融掃描
    result.current.scan(false);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(geminiService.scanFinancialStocks).toHaveBeenCalledWith(false);

    // 測試長期掃描
    result.current.scan(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(geminiService.scanFinancialStocks).toHaveBeenCalledWith(true);
  });
});
```

## useMarketStatus 測試示例

`hooks/__tests__/useMarketStatus.test.ts`:

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { useMarketStatus } from '../useMarketStatus';
import * as geminiService from '../../services/geminiService';

vi.mock('../../services/geminiService');

describe('useMarketStatus', () => {
  it('應該成功獲取市場狀態', async () => {
    const mockMarketData = [
      {
        ticker: '^TWII',
        name: '加權指數',
        currentPrice: 18000,
        priceLevel: 65,
        status: 'bull_pullback',
        // ... other properties
      },
    ];

    vi.mocked(geminiService.scanMarketStatus).mockResolvedValue(mockMarketData);

    const { result } = renderHook(() => useMarketStatus());

    result.current.scan();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.results).toEqual(mockMarketData);
  });
});
```

## 組件測試示例

`components/__tests__/DashboardCard.test.tsx`:

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DashboardCard from '../Dashboard/DashboardCard';

describe('DashboardCard', () => {
  const defaultProps = {
    title: '測試卡片',
    icon: 'fa-test',
    colorClass: 'bg-blue-500',
    loading: false,
    data: { test: 'data' },
    onClick: vi.fn(),
    onScan: vi.fn(),
    summary: <div>測試摘要</div>,
  };

  it('應該正確渲染標題', () => {
    render(<DashboardCard {...defaultProps} />);
    expect(screen.getByText('測試卡片')).toBeInTheDocument();
  });

  it('應該在載入時顯示載入狀態', () => {
    render(<DashboardCard {...defaultProps} loading={true} />);
    expect(screen.getByText('正在分析數據...')).toBeInTheDocument();
  });

  it('應該在無數據時顯示等待狀態', () => {
    render(<DashboardCard {...defaultProps} data={null} />);
    expect(screen.getByText('等待啟動')).toBeInTheDocument();
  });

  it('應該正確處理點擊事件', () => {
    render(<DashboardCard {...defaultProps} />);
    const card = screen.getByText('測試卡片').closest('div');
    fireEvent.click(card!);
    expect(defaultProps.onClick).toHaveBeenCalled();
  });

  it('應該正確處理掃描按鈕點擊', () => {
    render(<DashboardCard {...defaultProps} />);
    const scanButton = screen.getByText('更新數據');
    fireEvent.click(scanButton);
    expect(defaultProps.onScan).toHaveBeenCalled();
    expect(defaultProps.onClick).not.toHaveBeenCalled(); // 驗證事件冒泡被阻止
  });

  it('應該在載入時禁用掃描按鈕', () => {
    render(<DashboardCard {...defaultProps} loading={true} />);
    const scanButton = screen.getByText('分析中');
    expect(scanButton).toBeDisabled();
  });
});
```

## 錯誤處理測試

`utils/__tests__/errorHandler.test.ts`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import {
  ApiError,
  NetworkError,
  ValidationError,
  getUserFriendlyMessage,
  retryAsync,
} from '../errorHandler';

describe('errorHandler', () => {
  describe('getUserFriendlyMessage', () => {
    it('應該為 NetworkError 返回友好訊息', () => {
      const error = new NetworkError();
      const message = getUserFriendlyMessage(error);
      expect(message).toContain('網路連線失敗');
    });

    it('應該為 ApiError 返回自定義訊息', () => {
      const error = new ApiError('API 失敗');
      const message = getUserFriendlyMessage(error);
      expect(message).toBe('API 失敗');
    });

    it('應該為一般錯誤返回通用訊息', () => {
      const error = new Error('未知錯誤');
      const message = getUserFriendlyMessage(error);
      expect(message).toBe('發生未知錯誤，請稍後重試');
    });
  });

  describe('retryAsync', () => {
    it('應該在第一次成功時返回結果', async () => {
      const fn = vi.fn().mockResolvedValue('success');
      const result = await retryAsync(fn, 3, 100);
      
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('應該在失敗後重試', async () => {
      const fn = vi.fn()
        .mockRejectedValueOnce(new Error('fail 1'))
        .mockRejectedValueOnce(new Error('fail 2'))
        .mockResolvedValue('success');
      
      const result = await retryAsync(fn, 3, 10);
      
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('應該在所有重試失敗後拋出錯誤', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('always fail'));
      
      await expect(retryAsync(fn, 2, 10)).rejects.toThrow('always fail');
      expect(fn).toHaveBeenCalledTimes(2);
    });
  });
});
```

## 運行測試

### 執行所有測試
```bash
npm test
```

### 執行特定測試文件
```bash
npm test useFinancialScanner
```

### 生成覆蓋率報告
```bash
npm test -- --coverage
```

### 監聽模式
```bash
npm test -- --watch
```

## 測試覆蓋率目標

| 類型 | 目標覆蓋率 |
|------|-----------|
| Hooks | ≥ 80% |
| Utils | ≥ 90% |
| Components | ≥ 70% |
| 整體 | ≥ 75% |

## 最佳實踐

### ✅ 應該做的
1. **測試行為，不是實現** - 測試用戶看到什麼，而非內部實現
2. **使用有意義的測試描述** - `it('應該在載入時顯示載入狀態')`
3. **Mock 外部依賴** - API 調用、第三方庫等
4. **測試邊緣情況** - 空數據、錯誤狀態、極值
5. **保持測試簡單** - 一個測試只驗證一件事

### ❌ 不應該做的
1. 不要測試庫的實現（如 React 本身）
2. 不要過度 Mock（Mock 太多會失去測試價值）
3. 不要寫脆弱的測試（依賴於 DOM 結構細節）
4. 不要忽略異步測試（使用 `waitFor`）

## 總結

良好的測試可以：
- ✅ 提高代碼信心
- ✅ 作為文檔說明
- ✅ 便於重構
- ✅ 快速發現 bug

記住：**測試是投資，不是成本**。
