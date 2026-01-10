import React from 'react';
import { MarketResult } from '../types';
import PriceLevelGauge from './PriceLevelGauge';
import { getMarketStatusStyle, getMarketStatusLabel } from '../utils/marketUtils';

interface MarketGuideViewProps {
    loading: boolean;
    results: MarketResult[] | null;
    onChangeView: (view: 'dashboard') => void;
}

const MarketGuideView: React.FC<MarketGuideViewProps> = ({
    loading,
    results,
    onChangeView
}) => {
    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-6 duration-700">
            {/* Strategy Header Block */}
            <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-900 text-white p-12 rounded-[40px] shadow-2xl relative overflow-hidden border border-indigo-400/30">
                <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12">
                    <i className="fas fa-chart-area text-[260px]"></i>
                </div>
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                        <span className="bg-white/20 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-[0.2em] border border-white/30">
                            MACRO ANALYSIS
                        </span>
                        <span className="bg-indigo-400 text-indigo-950 px-3 py-1.5 rounded-full text-[10px] font-black uppercase">
                            位階判斷
                        </span>
                    </div>
                    <h2 className="text-5xl font-black mb-8 tracking-tight">大盤指南：趨勢與乖離分析</h2>

                    <div className="mt-8 max-w-3xl">
                        <div className="space-y-6">
                            <p className="text-indigo-50 text-lg leading-relaxed font-medium">
                                監控大盤與核心 ETF 的均線乖離率 (Bias)，判斷市場目前是處於「過熱風險區」、「合理支撐區」還是「恐慌超跌區」。
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <span className="px-3 py-1.5 rounded-lg bg-indigo-900/50 border border-indigo-400/30 text-indigo-200 text-sm font-bold flex items-center">
                                    <i className="fas fa-ruler-vertical mr-2 text-indigo-400"></i> 季線乖離 (60MA Bias)
                                </span>
                                <span className="px-3 py-1.5 rounded-lg bg-indigo-900/50 border border-indigo-400/30 text-indigo-200 text-sm font-bold flex items-center">
                                    <i className="fas fa-shield-halved mr-2 text-indigo-400"></i> 季線/年線支撐
                                </span>
                                <span className="px-3 py-1.5 rounded-lg bg-indigo-900/50 border border-indigo-400/30 text-indigo-200 text-sm font-bold flex items-center">
                                    <i className="fas fa-gauge-high mr-2 text-indigo-400"></i> 過熱/崩盤指標
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-500">
                {loading ? (
                    <div className="col-span-full text-center py-20">
                        <i className="fas fa-circle-notch fa-spin text-3xl text-indigo-600 mb-4"></i>
                        <p className="font-bold text-slate-500">分析大盤數據中...</p>
                    </div>
                ) : !results ? (
                    <div className="col-span-full text-center py-20">
                        <button onClick={() => onChangeView('dashboard')} className="font-bold text-blue-600 hover:underline">請至戰情室啟動分析</button>
                    </div>
                ) : (
                    results.map(m => (
                        <div key={m.ticker} className="bg-white p-8 rounded-3xl shadow-md border border-slate-200 flex flex-col group">
                            <div className="flex justify-between items-start mb-8">
                                <div className="flex items-center gap-5">
                                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white ${getMarketStatusStyle(m.status)}`}>
                                        <i className={`fas ${m.status === 'crisis_buy' ? 'fa-gem' : m.status === 'bull_pullback' ? 'fa-anchor' : 'fa-binoculars'} text-3xl`}></i>
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-800">{m.name}</h3>
                                        <p className="text-sm text-slate-400 font-mono uppercase">{m.ticker}</p>
                                    </div>
                                </div>
                                <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase ${getMarketStatusStyle(m.status)}`}>
                                    {getMarketStatusLabel(m.status, m.deviationFromQuarterly)}
                                </div>
                            </div>
                            <PriceLevelGauge level={m.priceLevel} />
                            <div className="mt-8 bg-slate-900 text-white p-6 rounded-2xl flex-grow shadow-inner">
                                <p className="font-bold text-lg mb-4 text-indigo-50">{m.signal}</p>
                                <p className="text-xs text-slate-400 leading-relaxed italic opacity-80 border-t border-slate-800 pt-4">
                                    {m.description}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default MarketGuideView;
