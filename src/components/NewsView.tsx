import React from 'react';
import { NewsItem, MarketPulse } from '../types';

interface NewsViewProps {
    news: NewsItem[] | null;
    pulse: MarketPulse | null;
}

const NewsView: React.FC<NewsViewProps> = ({ news, pulse }) => {
    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Strategy Header Block */}
            <div className="bg-gradient-to-br from-fuchsia-700 via-purple-700 to-purple-900 text-white p-12 rounded-[40px] shadow-2xl relative overflow-hidden border border-fuchsia-400/30">
                <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12">
                    <i className="fas fa-bolt text-[260px]"></i>
                </div>
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                        <span className="bg-white/20 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-[0.2em] border border-white/30">
                            MARKET INSIGHTS
                        </span>
                        <span className="bg-fuchsia-400 text-fuchsia-950 px-3 py-1.5 rounded-full text-[10px] font-black uppercase">
                            熱門題材
                        </span>
                    </div>
                    <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tight">市場熱度 & 題材炒作</h2>

                    <div className="mt-8 max-w-3xl">
                        <div className="space-y-6">
                            <p className="text-fuchsia-50 text-lg leading-relaxed font-medium">
                                「風口來了，豬都會飛。」系統自動蒐集市場中討論度最高、資金流入最明顯的題材與八卦，捕捉短線爆發力強的炒作標的。
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <span className="px-3 py-1.5 rounded-lg bg-fuchsia-900/50 border border-fuchsia-400/30 text-fuchsia-200 text-sm font-bold flex items-center">
                                    <i className="fas fa-users mr-2 text-fuchsia-400"></i> 社群討論熱度
                                </span>
                                <span className="px-3 py-1.5 rounded-lg bg-fuchsia-900/50 border border-fuchsia-400/30 text-fuchsia-200 text-sm font-bold flex items-center">
                                    <i className="fas fa-coins mr-2 text-fuchsia-400"></i> 法人/主力籌碼
                                </span>
                                <span className="px-3 py-1.5 rounded-lg bg-fuchsia-900/50 border border-fuchsia-400/30 text-fuchsia-200 text-sm font-bold flex items-center">
                                    <i className="fas fa-bullhorn mr-2 text-fuchsia-400"></i> 題材爆發力
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Market Radar Block */}
            {pulse && (
                <div className="bg-white rounded-[40px] p-8 md:p-12 shadow-xl border border-slate-100 flex flex-col md:flex-row gap-12 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-fuchsia-100 rounded-full blur-[100px] opacity-50 -z-10"></div>

                    <div className="md:w-1/3">
                        <h3 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2">
                            <i className="fas fa-radar text-fuchsia-600 animate-pulse"></i> 產業熱度雷達
                        </h3>
                        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 h-full">
                            <p className="text-sm text-slate-600 leading-relaxed font-bold italic">
                                "{pulse.trendSummary}"
                            </p>
                            <div className="mt-6 flex items-center gap-2 text-xs font-bold text-slate-400">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                                AI 即時分析生成
                            </div>
                        </div>
                    </div>

                    <div className="md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {pulse.hotSectors.map((sector, idx) => (
                            <div key={idx} className="bg-white border border-slate-200 p-5 rounded-3xl flex items-center gap-4 hover:shadow-md transition-shadow">
                                <div className="w-12 h-12 rounded-2xl bg-fuchsia-50 flex items-center justify-center text-fuchsia-600 font-bold text-xl">
                                    {idx + 1}
                                </div>
                                <div>
                                    <h4 className="font-black text-slate-800 text-lg">{sector.name}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className="h-1.5 w-20 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-fuchsia-500" style={{ width: `${sector.intensity}%` }}></div>
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-400">{sector.intensity}% 熱度</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* News Feed */}
            <h3 className="text-2xl font-black text-slate-800 mt-12 mb-6 px-4 border-l-8 border-fuchsia-500">
                即時題材快訊
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {news && news.map((item, idx) => (
                    <div key={idx} className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-200 hover:shadow-xl hover:border-fuchsia-200 transition-all group">
                        <div className="flex justify-between items-start mb-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${item.category === 'Hype' ? 'bg-rose-100 text-rose-600' :
                                item.category === 'Chips' ? 'bg-amber-100 text-amber-600' :
                                    item.category === 'Policy' ? 'bg-blue-100 text-blue-600' :
                                        'bg-slate-100 text-slate-600'
                                }`}>
                                {item.category}
                            </span>
                            <span className={`text-[10px] font-bold ${item.sentiment === 'positive' ? 'text-emerald-500' : item.sentiment === 'negative' ? 'text-rose-500' : 'text-slate-400'}`}>
                                <i className={`fas ${item.sentiment === 'positive' ? 'fa-arrow-trend-up' : item.sentiment === 'negative' ? 'fa-arrow-trend-down' : 'fa-minus'}`}></i> {item.sentiment.toUpperCase()}
                            </span>
                        </div>
                        <h4 className="text-xl font-black text-slate-800 mb-3 group-hover:text-fuchsia-700 transition-colors">
                            {item.title}
                        </h4>
                        <p className="text-sm text-slate-500 leading-relaxed font-medium mb-6">
                            {item.summary}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-auto">
                            {item.relatedTickers.map(t => (
                                <span key={t} className="bg-slate-50 text-slate-600 border border-slate-200 px-2 py-1 rounded-lg text-[10px] font-bold font-mono">
                                    {t}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NewsView;
