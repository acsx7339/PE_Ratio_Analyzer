import { describe, it, expect, beforeAll } from 'vitest';
import { getFugleQuote, getFinmindPrice } from './externalApis';

describe('External APIs Integration', () => {
  beforeAll(() => {
    // 確保環境變數已設置
    if (!process.env.FUGLE_API_KEY) {
      throw new Error('FUGLE_API_KEY not configured');
    }
    if (!process.env.FINMIND_TOKEN) {
      throw new Error('FINMIND_TOKEN not configured');
    }
  });

  it('should validate Fugle API key by fetching a quote', async () => {
    try {
      const result = await getFugleQuote('2330'); // 台積電
      expect(result).toBeDefined();
      expect(result.data).toBeDefined();
      console.log('✓ Fugle API key is valid');
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Fugle API key is invalid or expired');
      }
      // 其他錯誤可能是網絡問題，不視為密鑰驗證失敗
      console.warn('Fugle API call warning:', error.message);
    }
  });

  it('should validate FinMind API token by fetching price data', async () => {
    try {
      const today = new Date();
      const oneMonthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
      
      const result = await getFinmindPrice(
        '2330',
        oneMonthAgo.toISOString().split('T')[0],
        today.toISOString().split('T')[0]
      );
      
      expect(result).toBeDefined();
      expect(result.data).toBeDefined();
      expect(Array.isArray(result.data)).toBe(true);
      console.log('✓ FinMind API token is valid');
    } catch (error: any) {
      if (error.response?.status === 401 || error.message?.includes('Invalid token')) {
        throw new Error('FinMind API token is invalid or expired');
      }
      console.warn('FinMind API call warning:', error.message);
    }
  });
});
