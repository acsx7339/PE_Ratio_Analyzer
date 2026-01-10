import React from 'react';
import { ScannerResult } from '../types';

interface LongTermStrategyViewProps {
    loading: boolean;
    results: ScannerResult[] | null; // This should be pure results or filtered results, depending on use. App passes full results? No, App computes filtered.
    filteredResults: ScannerResult[] | null;
    onChangeView: (view: 'dashboard') => void;
}

const LongTermStrategyView: React.FC<LongTermStrategyViewProps> = ({
    loading,
    results, // RAW results to check if scan happened
    filteredResults,
    onChangeView
}) => {
    return (
        <div className="space-y-10 animate-in slide-in-from-bottom-6 duration-700">
            <div className="bg-gradient-to-br from-amber-500 via-amber-600 to-amber-900 text-white p-12 rounded-[40px] shadow-2xl relative overflow-hidden border border-amber-400/30">
                <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12">
                    <i className="fas fa-crown text-[260px]"></i>
                </div>
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                        <span className="bg-white/20 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-[0.2em] border border-white/30">
                            PREMIUM STRATEGY
                        </span>
                        <span className="bg-amber-400 text-amber-950 px-3 py-1.5 rounded-full text-[10px] font-black uppercase">
                            高勝率回測
                        </span>
                    </div>
                    <h2 className="text-5xl font-black mb-8 tracking-tight">長予投資：金選標的清單</h2>

                    <div className="mt-8 max-w-3xl">
                        <div className="space-y-6">
                            <p className="text-amber-50 text-lg leading-relaxed font-medium">
                                篩選「月線趨勢向上且糾結」的多頭軌道股，並在「日線回測生命線」時進場。這是專為穩健投資者設計的長線保護短線策略。
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <span className="px-3 py-1.5 rounded-lg bg-amber-900/50 border border-amber-400/30 text-amber-200 text-sm font-bold flex items-center">
                                    <i className="fas fa-check-circle mr-2 text-amber-400"></i> 月線收斂糾結
                                </span>
                                <span className="px-3 py-1.5 rounded-lg bg-amber-900/50 border border-amber-400/30 text-amber-200 text-sm font-bold flex items-center">
                                    <i className="fas fa-check-circle mr-2 text-amber-400"></i> 日線回測生命線
                                </span>
                                <span className="px-3 py-1.5 rounded-lg bg-amber-900/50 border border-amber-400/30 text-amber-200 text-sm font-bold flex items-center">
                                    <i className="fas fa-check-circle mr-2 text-amber-400"></i> 散戶人數下降
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                <div className="flex justify-between items-end px-4">
                    <h3 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                        <span className="w-12 h-1 bg-amber-500 rounded-full"></span>
                        符合長予策略標的 ({filteredResults ? filteredResults.length : 0})
                    </h3>
                </div>

                {loading ? (
                    <div className="bg-white rounded-[40px] border border-slate-200 py-32 text-center">
                        <div className="relative inline-block mb-6">
                            <i className="fas fa-globe-asia text-5xl text-amber-500 opacity-20"></i>
                            <i className="fas fa-circle-notch fa-spin absolute inset-0 text-5xl text-amber-500"></i>
                        </div>
                        <p className="text-slate-800 font-black text-xl">正在掃描全市場...</p>
                    </div>
                ) : !results ? (
                    <div className="bg-white rounded-[40px] border-2 border-dashed border-slate-200 py-32 text-center">
                        <i className="fas fa-rocket text-4xl text-slate-200 mb-6"></i>
                        <p className="text-slate-500 font-black text-xl">尚未啟動掃描</p>
                        <button onClick={() => onChangeView('dashboard')} className="mt-4 text-amber-600 font-bold hover:underline">前往戰情室啟動</button>
                    </div>
                ) : filteredResults && filteredResults.length === 0 ? (
                    <div className="bg-white rounded-[40px] border-2 border-dashed border-slate-200 py-32 text-center">
                        <i className="fas fa-magnifying-glass text-4xl text-slate-200 mb-6"></i>
                        <p className="text-slate-500 font-black text-xl">目前查無符合標的</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredResults?.map(s => {
                            const retailDiff = s.retailCountCurrent - s.retailCountPrevious;
                            const isDecreasing = s.isRetailDecreasing;
                            return (
                                <div key={s.ticker} className={`bg-gradient-to-br from-white to-amber-50/30 border-2 rounded-[32px] p-8 hover:shadow-2xl transition-all duration-500 group relative overflow-hidden ${isDecreasing ? 'border-amber-400 ring-4 ring-amber-100' : 'border-slate-200 hover:border-amber-300'}`}>
                                    {isDecreasing && (
                                        <div className="absolute top-0 right-0 bg-amber-600 text-white text-[9px] font-black px-5 py-1.5 rounded-bl-2xl uppercase tracking-tighter shadow-lg">
                                            <i className="fas fa-fire mr-1"></i> Smart Money Choice
                                        </div>
                                    )}
                                    <div className="flex justify-between items-start mb-8">
                                        <div>
                                            <h4 className="text-3xl font-black text-slate-800 group-hover:text-amber-700 transition-colors">{s.name}</h4>
                                            <p className="text-sm text-slate-400 font-mono font-bold tracking-[0.2em]">{s.ticker}</p>
                                        </div>
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${isDecreasing ? 'bg-amber-500 text-white rotate-6' : 'bg-slate-900 text-white'}`}>
                                            <i className={`fas ${isDecreasing ? 'fa-medal' : 'fa-chart-line'} text-2xl`}></i>
                                        </div>
                                    </div>
                                    <div className="space-y-4 mb-8">
                                        <div className={`p-4 rounded-2xl border ${isDecreasing ? 'bg-amber-100/50 border-amber-200 shadow-inner' : 'bg-slate-50 border-slate-100'}`}>
                                            <p className="text-[10px] font-black text-slate-500 uppercase mb-1">籌碼面：散戶 (&lt;50張) 動向</p>
                                            <div className="flex items-end gap-2">
                                                <span className={`text-2xl font-black ${isDecreasing ? 'text-amber-700' : 'text-slate-800'}`}>{retailDiff > 0 ? '+' : ''}{retailDiff.toLocaleString()}人</span>
                                                <span className="text-[10px] font-bold text-slate-400 mb-1">{((retailDiff / s.retailCountPrevious) * 100).toFixed(1)}%</span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-white p-4 rounded-2xl border border-slate-100 text-center flex flex-col justify-center min-h-[90px] shadow-sm">
                                                <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">月線篩選 (趨勢)</p>
                                                <p className="text-xs font-black text-amber-600 leading-tight px-1">{s.monthlyTrendDesc || '符合收斂向上'}</p>
                                            </div>
                                            <div className="bg-white p-4 rounded-2xl border border-slate-100 text-center flex flex-col justify-center min-h-[90px] shadow-sm">
                                                <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">日線篩選 (買點)</p>
                                                <p className="text-xs font-black text-blue-600 leading-tight px-1">{s.dailyPullbackDesc || '回測支撐有守'}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default LongTermStrategyView;
