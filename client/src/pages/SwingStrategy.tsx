
import { useState, useMemo } from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function SwingStrategy() {
    const { data: swingData, isLoading } = trpc.stocks.scanSwingStrategy.useQuery();
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('priority');

    const filteredData = useMemo(() => {
        if (!swingData) return [];
        let filtered = swingData.filter(stock =>
            stock.symbol.includes(searchTerm) || stock.name.includes(searchTerm)
        );
        // Sort logic simplified as we don't have ROE/Yield anymore
        return filtered.sort((a, b) => b.priority - a.priority);
    }, [swingData, searchTerm, sortBy]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">波段投資策略</h1>
                    <p className="text-slate-600">全台股掃描：支撐區 + 月線收斂向上 + 籌碼篩選</p>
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
                        </div>
                    </CardContent>
                </Card>

                {/* 統計摘要 */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <p className="text-sm text-slate-600 mb-2">符合技術面</p>
                                <p className="text-2xl font-bold text-green-600">{filteredData.length}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>波段標的清單</CardTitle>
                        <CardDescription>符合「支撐+收斂+趨勢」的潛力個股 (資料持續回補中...)</CardDescription>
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
                                            <th className="text-left py-3 px-4 font-semibold">名稱</th>
                                            <th className="text-left py-3 px-4 font-semibold">現價</th>
                                            <th className="text-left py-3 px-4 font-semibold">MA5</th>
                                            <th className="text-left py-3 px-4 font-semibold">MA10</th>
                                            <th className="text-left py-3 px-4 font-semibold">MA20 (月線)</th>
                                            <th className="text-left py-3 px-4 font-semibold">狀態</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredData.map((stock: any) => (
                                            <tr key={stock.symbol} className="border-b hover:bg-slate-50">
                                                <td className="py-3 px-4 font-semibold">{stock.symbol}</td>
                                                <td className="py-3 px-4">{stock.name}</td>
                                                <td className="py-3 px-4">${stock.currentPrice?.toFixed(2)}</td>
                                                <td className="py-3 px-4">{stock.ma5?.toFixed(2)}</td>
                                                <td className="py-3 px-4">{stock.ma10?.toFixed(2)}</td>
                                                <td className="py-3 px-4 text-blue-600 font-medium">{stock.ma20?.toFixed(2)}</td>
                                                <td className="py-3 px-4">
                                                    <Badge className="bg-green-100 text-green-800">趨勢向上</Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <p className="text-slate-600 mb-2">目前沒有符合策略的標的</p>
                                <p className="text-xs text-slate-400">系統正在背景回補 1700+ 檔股票歷史資料，請稍候再重新整理...</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
