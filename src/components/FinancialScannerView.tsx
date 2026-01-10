import React from 'react';
import { ScannerResult } from '../types';

interface FinancialScannerViewProps {
    loading: boolean;
    results: ScannerResult[] | null;
    onChangeView: (view: 'dashboard') => void;
}

const FinancialScannerView: React.FC<FinancialScannerViewProps> = ({
    loading,
    results,
    onChangeView
}) => {
    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-6 duration-700">
            {/* Strategy Header Block */}
            <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 text-white p-12 rounded-[40px] shadow-2xl relative overflow-hidden border border-emerald-400/30">
                <div className="absolute top-0 right-0 p-12 opacity-10 -rotate-12">
                    <i className="fas fa-sack-dollar text-[260px]"></i>
                </div>
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                        <span className="bg-white/20 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-[0.2em] border border-white/30">
                            VALUE INVESTING
                        </span>
                        <span className="bg-emerald-400 text-emerald-950 px-3 py-1.5 rounded-full text-[10px] font-black uppercase">
                            穩定配息
                        </span>
                    </div>
                    <h2 className="text-5xl font-black mb-8 tracking-tight">金融板塊：估值河流圖掃描</h2>

                    <div className="mt-8 max-w-3xl">
                        <div className="space-y-6">
                            <p className="text-emerald-50 text-lg leading-relaxed font-medium">
                                運用「本淨比 (PB Ratio) 河流圖」技術，自動過濾出目前股價處於歷史低檔區間，且具備長期穩定獲利與配息能力的優質金融股。
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <span className="px-3 py-1.5 rounded-lg bg-emerald-900/50 border border-emerald-400/30 text-emerald-200 text-sm font-bold flex items-center">
                                    <i className="fas fa-arrow-down mr-2 text-emerald-400"></i> 股價 &lt; PB 25分位 (便宜)
                                </span>
                                <span className="px-3 py-1.5 rounded-lg bg-emerald-900/50 border border-emerald-400/30 text-emerald-200 text-sm font-bold flex items-center">
                                    <i className="fas fa-history mr-2 text-emerald-400"></i> 連續配息 &gt; 5年
                                </span>
                                <span className="px-3 py-1.5 rounded-lg bg-emerald-900/50 border border-emerald-400/30 text-emerald-200 text-sm font-bold flex items-center">
                                    <i className="fas fa-chart-line mr-2 text-emerald-400"></i> ROE 穩定成長
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="bg-slate-900 px-6 py-5 border-b border-slate-800 flex justify-between items-center">
                    <h3 className="text-white font-black text-lg">金融板塊估值清單</h3>
                    {results && (
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-3 py-1.5 rounded-full border border-emerald-400/20 uppercase">
                            綠區標的：{results.filter(s => s.isGreenZone).length} 檔
                        </span>
                    )}
                </div>
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="text-center py-20">
                            <i className="fas fa-circle-notch fa-spin text-3xl text-emerald-600 mb-4"></i>
                            <p className="font-bold text-slate-500">掃描金融股中...</p>
                        </div>
                    ) : !results ? (
                        <div className="text-center py-20">
                            <button onClick={() => onChangeView('dashboard')} className="font-bold text-blue-600 hover:underline">請至戰情室啟動掃描</button>
                        </div>
                    ) : (
                        <table className="w-full text-left">
                            <thead className="bg-slate-50">
                                <tr className="border-b border-slate-100">
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">標的</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">現價</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">PB</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">連續配息</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">ROE (3年均)</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-right">估值位階</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {results.map(s => (
                                    <tr key={s.ticker} className={`border-b border-slate-50 hover:bg-slate-50 transition-colors ${s.isGreenZone ? 'bg-emerald-50 border-l-4 border-l-emerald-500' : ''}`}>
                                        <td className="px-6 py-4 font-bold">
                                            <div className="flex items-center gap-2">
                                                {s.isGreenZone && <i className="fas fa-check-circle text-emerald-500 text-lg"></i>}
                                                <div>
                                                    {s.name} <span className="text-xs text-slate-400 font-mono ml-1">{s.ticker}</span>
                                                    {s.isGreenZone && <span className="block text-[9px] text-emerald-600 font-black uppercase tracking-wider">便宜區間</span>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-mono font-bold text-slate-600">${s.currentPrice}</td>
                                        <td className="px-6 py-4 font-mono font-bold text-slate-600">{s.currentPB.toFixed(2)}x</td>
                                        <td className="px-6 py-4 font-mono font-bold text-slate-600">{s.consecutiveYears}年</td>
                                        <td className="px-6 py-4 font-mono font-bold text-emerald-600">
                                            {s.roe}% <span className="text-[10px] text-slate-400 ml-1">({s.avgRoe3Y}%)</span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {s.isGreenZone ? (
                                                <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full text-[10px] font-black tracking-wide">
                                                    <i className="fas fa-arrow-down"></i> 低檔便宜
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full text-[10px] font-black tracking-wide">
                                                    <i className="fas fa-minus"></i> 合理/偏高
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FinancialScannerView;
