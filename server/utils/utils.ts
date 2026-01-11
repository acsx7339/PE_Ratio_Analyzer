/**
 * 共用工具函數
 * 集中管理常用的計算邏輯，避免重複程式碼
 */

/**
 * 計算數值陣列的百分位數
 * @param values - 數值陣列
 * @returns 包含 p25, p50, p75 的物件
 */
export function calculatePercentiles(values: number[]): {
  p25: number;
  p50: number;
  p75: number;
} {
  if (values.length === 0) {
    return { p25: 0, p50: 0, p75: 0 };
  }

  const sorted = [...values].sort((a, b) => a - b);
  const len = sorted.length;

  const getPercentile = (p: number) => {
    const index = (p / 100) * (len - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index % 1;

    if (lower === upper) return sorted[lower];
    return sorted[lower] * (1 - weight) + sorted[upper] * weight;
  };

  return {
    p25: getPercentile(25),
    p50: getPercentile(50),
    p75: getPercentile(75),
  };
}

/**
 * 計算當前值相對於移動平均線的乖離率
 * @param current - 當前值
 * @param ma - 移動平均值
 * @returns 乖離率百分比
 */
export function calculateDeviation(current: number, ma: number): number {
  if (ma === 0) return 0;
  return ((current - ma) / ma) * 100;
}

/**
 * 計算移動平均線
 * @param prices - 價格陣列
 * @param period - 週期
 * @returns 移動平均值
 */
export function calculateMovingAverage(prices: number[], period: number): number {
  if (prices.length === 0) return 0;
  if (prices.length < period) {
    return prices.reduce((a, b) => a + b, 0) / prices.length;
  }
  return prices.slice(0, period).reduce((a, b) => a + b, 0) / period;
}
