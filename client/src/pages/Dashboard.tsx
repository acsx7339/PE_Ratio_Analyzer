import { useState, useCallback } from 'react';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, TrendingUp, BarChart3, Target, Newspaper, RefreshCw, Eye } from 'lucide-react';

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [isScanning, setIsScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'completed'>('idle');

  // 查詢所有數據
  const { data: financialData, isLoading: financialLoading, refetch: refetchFinancial } = trpc.stocks.scanFinancialSector.useQuery();
  const { data: marketData, isLoading: marketLoading, refetch: refetchMarket } = trpc.stocks.getMarketGuidance.useQuery();
  const { data: newsData, isLoading: newsLoading, refetch: refetchNews } = trpc.stocks.getMarketThemes.useQuery();

  // 一鍵掃描所有數據
  const handleScanAll = useCallback(async () => {
    setIsScanning(true);
    setScanStatus('scanning');
    try {
      await Promise.all([
        refetchFinancial(),
        refetchMarket(),
        refetchNews(),
      ]);
      setScanStatus('completed');
      setTimeout(() => setScanStatus('idle'), 3000);
    } catch (error) {
      console.error('Scan error:', error);
      setScanStatus('idle');
    } finally {
      setIsScanning(false);
    }
  }, [refetchFinancial, refetchMarket, refetchNews]);

  // 功能卡片配置
  const features = [
    {
      id: 'financial',
      name: '金融板塊掃描',
      icon: TrendingUp,
      color: 'from-green-500 to-green-600',
      description: '篩選 PBR 便宜區間的金融股',
      count: financialData?.length || 0,
      onView: () => setLocation('/financial-sector'),
      onRefresh: refetchFinancial,
      isLoading: financialLoading,
    },
    {
      id: 'market',
      name: '大盤位階指南',
      icon: BarChart3,
      color: 'from-blue-500 to-blue-600',
      description: '分析市場過熱程度',
      count: marketData?.length || 0,
      onView: () => setLocation('/market-guide'),
      onRefresh: refetchMarket,
      isLoading: marketLoading,
    },
    {
      id: 'strategy',
      name: '波段投資策略',
      icon: Target,
      color: 'from-purple-500 to-purple-600',
      description: '篩選波段操作標的',
      count: 0,
      onView: () => setLocation('/swing-strategy'),
      onRefresh: () => { },
      isLoading: false,
    },
    {
      id: 'news',
      name: '市場題材風口',
      icon: Newspaper,
      color: 'from-orange-500 to-orange-600',
      description: '追蹤市場熱門題材',
      count: newsData?.length || 0,
      onView: () => setLocation('/market-themes'),
      onRefresh: refetchNews,
      isLoading: newsLoading,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      {/* 頂部導航欄 */}
      <nav className="bg-slate-950 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">🏛️</span>
            </div>
            <div>
              <h1 className="text-white font-bold text-lg">台股金融河流選股器</h1>
              <p className="text-slate-400 text-xs">量化選股 × 策略優化版</p>
            </div>
          </div>
          <div className="flex gap-2">
            {['主戰情室', '金融掃描', '大盤指南', '波段投資', '市場消息'].map((item) => (
              <Button
                key={item}
                variant={item === '主戰情室' ? 'default' : 'ghost'}
                size="sm"
                className={item === '主戰情室' ? 'bg-blue-600 hover:bg-blue-700' : 'text-slate-300 hover:text-white'}
              >
                {item}
              </Button>
            ))}
          </div>
        </div>
      </nav>

      {/* Hero 區域 */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl border border-slate-700 p-16 text-center">
          <h2 className="text-5xl font-bold text-white mb-4">全域投資戰情室</h2>
          <p className="text-xl text-slate-300 mb-8">
            一鍵啟動 AI 核心，同時執行「金融板塊估值」、「大盤位階判讀」、「波段趨勢掃描」
            <br />
            與「市場題材蒐集」。
          </p>
          <Button
            size="lg"
            onClick={handleScanAll}
            disabled={isScanning}
            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border border-blue-400 rounded-full px-12 py-6 text-lg font-semibold"
          >
            {isScanning ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                掃描中...
              </>
            ) : scanStatus === 'completed' ? (
              <>✓ 掃描完成</>
            ) : (
              <>🚀 啟動全域掃描</>
            )}
          </Button>
        </div>
      </div>

      {/* 功能卡片 */}
      <div className="max-w-7xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.id} className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-all">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <Badge className="bg-slate-700 text-slate-200">{feature.count}</Badge>
                  </div>
                  <h3 className="text-white font-semibold text-lg mb-1">{feature.name}</h3>
                  <p className="text-slate-400 text-sm mb-4">{feature.description}</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => feature.onRefresh()}
                      disabled={feature.isLoading || isScanning}
                      className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                      {feature.isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4" />
                      )}
                      更新數據
                    </Button>
                    <Button
                      size="sm"
                      onClick={feature.onView}
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                    >
                      <Eye className="w-4 h-4" />
                      查看詳情
                    </Button>
                  </div>
                  <p className="text-slate-500 text-xs mt-3 text-center">
                    {feature.count > 0 ? `已掃描 ${feature.count} 筆` : '等待啟動'}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
