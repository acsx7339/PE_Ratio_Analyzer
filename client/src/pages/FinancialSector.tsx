import { useState, useMemo } from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function FinancialSector() {
  const { data: financialData, isLoading } = trpc.stocks.scanFinancialSector.useQuery();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('priority');

  const filteredData = useMemo(() => {
    if (!financialData) return [];
    let filtered = financialData.filter(stock =>
      stock.symbol.includes(searchTerm) || stock.name.includes(searchTerm)
    );
    if (sortBy === 'roe') {
      return filtered.sort((a, b) => b.roe - a.roe);
    } else if (sortBy === 'yield') {
      return filtered.sort((a, b) => b.dividendYield - a.dividendYield);
    }
    return filtered.sort((a, b) => b.priority - a.priority);
  }, [financialData, searchTerm, sortBy]);

  const stats = useMemo(() => {
    if (!filteredData || filteredData.length === 0) return null;
    return {
      roeGood: filteredData.filter(s => s.isROEGood).length,
      dividendStable: filteredData.filter(s => s.isDividendStable).length,
      both: filteredData.filter(s => s.isROEGood && s.isDividendStable).length,
      avgROE: (filteredData.reduce((sum, s) => sum + s.roe, 0) / filteredData.length).toFixed(2),
      avgYield: (filteredData.reduce((sum, s) => sum + s.dividendYield, 0) / filteredData.length).toFixed(2),
    };
  }, [filteredData]);

  const pbrChartData = useMemo(() => {
    if (!filteredData) return [];
    return filteredData.map(stock => ({
      symbol: stock.symbol,
      current: stock.currentPBR,
      p25: stock.pbr25,
      p50: stock.pbr50,
      p75: stock.pbr75,
    }));
  }, [filteredData]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">金融板塊掃描</h1>
          <p className="text-slate-600">篩選 PBR 便宜區間的金融股，並按 ROE 與配息穩定性排序</p>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex gap-4 flex-wrap">
              <div className="flex-1 min-w-64">
                <Input
                  placeholder="搜尋股票代碼或名稱..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={sortBy === 'priority' ? 'default' : 'outline'}
                  onClick={() => setSortBy('priority')}
                >
                  按優先級
                </Button>
                <Button
                  variant={sortBy === 'roe' ? 'default' : 'outline'}
                  onClick={() => setSortBy('roe')}
                >
                  按 ROE
                </Button>
                <Button
                  variant={sortBy === 'yield' ? 'default' : 'outline'}
                  onClick={() => setSortBy('yield')}
                >
                  按殖利率
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-slate-600 mb-2">PBR 便宜</p>
                  <p className="text-2xl font-bold text-green-600">{filteredData.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-slate-600 mb-2">ROE {'>'} 8%</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.roeGood}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-slate-600 mb-2">配息 10 年+</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.dividendStable}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-slate-600 mb-2">平均 ROE</p>
                  <p className="text-2xl font-bold text-slate-900">{stats.avgROE}%</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-slate-600 mb-2">平均殖利率</p>
                  <p className="text-2xl font-bold text-slate-900">{stats.avgYield}%</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>PBR 河流圖</CardTitle>
            <CardDescription>當前 PBR 與歷史百分位數對比（僅顯示 PBR 便宜區間的股票）</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-96" />
            ) : pbrChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={pbrChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="symbol" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="p25" fill="#10b981" name="25 百分位" />
                  <Bar dataKey="p50" fill="#3b82f6" name="50 百分位" />
                  <Bar dataKey="p75" fill="#ef4444" name="75 百分位" />
                  <Bar dataKey="current" fill="#8b5cf6" name="當前 PBR" />
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>金融股詳情</CardTitle>
            <CardDescription>PBR 便宜區間的股票清單（按優先級排序）</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : filteredData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold">代碼</th>
                      <th className="text-left py-3 px-4 font-semibold">股價</th>
                      <th className="text-left py-3 px-4 font-semibold">PBR</th>
                      <th className="text-left py-3 px-4 font-semibold">ROE</th>
                      <th className="text-left py-3 px-4 font-semibold">殖利率</th>
                      <th className="text-left py-3 px-4 font-semibold">連續配息</th>
                      <th className="text-left py-3 px-4 font-semibold">評估</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map(stock => (
                      <tr key={stock.symbol} className="border-b hover:bg-slate-50">
                        <td className="py-3 px-4 font-semibold">{stock.symbol}</td>
                        <td className="py-3 px-4">${stock.currentPrice.toFixed(2)}</td>
                        <td className="py-3 px-4">{stock.currentPBR.toFixed(2)}</td>
                        <td className="py-3 px-4">{stock.roe.toFixed(2)}%</td>
                        <td className="py-3 px-4">{stock.dividendYield.toFixed(2)}%</td>
                        <td className="py-3 px-4">{stock.consecutiveDividendYears} 年</td>
                        <td className="py-3 px-4">
                          <div className="flex gap-1 flex-wrap">
                            {stock.isROEGood && <Badge className="bg-blue-100 text-blue-800">ROE 優</Badge>}
                            {stock.isDividendStable && <Badge className="bg-purple-100 text-purple-800">配息穩</Badge>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-slate-600 text-center py-8">目前沒有符合 PBR 便宜區間的股票</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
