import React from 'react';
import DashboardCard from './DashboardCard';
import { ScannerResult, MarketResult, NewsItem } from '../../types';

interface DashboardProps {
    financialLoading: boolean;
    financialResults: ScannerResult[] | null;
    handleFinancialScan: (e?: React.MouseEvent) => void;

    marketLoading: boolean;
    marketResults: MarketResult[] | null;
    handleMarketScan: (e?: React.MouseEvent) => void;

    longTermLoading: boolean;
    longTermResults: ScannerResult[] | null;
    handleLongTermScan: (e?: React.MouseEvent) => void;

    newsLoading: boolean;
    newsResults: NewsItem[] | null;
    handleNewsScan: (e?: React.MouseEvent) => void;

    globalLoading: boolean;
    isAnyScanning: boolean;
    handleGlobalScan: () => void;
    globalError: string | null;

    changeView: (view: 'dashboard' | 'scanner' | 'market' | 'longTerm' | 'news') => void;
    getMarketStatusStyle: (status: string) => string;
}

const Dashboard: React.FC<DashboardProps> = ({
    financialLoading,
    financialResults,
    handleFinancialScan,
    marketLoading,
    marketResults,
    handleMarketScan,
    longTermLoading,
    longTermResults,
    handleLongTermScan,
    newsLoading,
    newsResults,
    handleNewsScan,
    globalLoading,
    isAnyScanning,
    handleGlobalScan,
    globalError,
    changeView,
    getMarketStatusStyle,
}) => {
    // Sorted Financial Results
    const sortedFinancialResults = financialResults
        ? [...financialResults].sort((a, b) => {
            if (a.isGreenZone && !b.isGreenZone) return -1;
            if (!a.isGreenZone && b.isGreenZone) return 1;
            return (b.roe || 0) - (a.roe || 0);
        })
        : null;

    // Filtered Long Term Results
    const filteredLongTermTargets =
        longTermResults?.filter(
            (s) => s.isLongTermInvest && s.retailCountCurrent < s.retailCountPrevious
        ) || [];

    return (
        <div className="animate-in fade-in zoom-in duration-500 space-y-8">
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-12 rounded-[40px] shadow-2xl relative overflow-hidden border border-slate-700 text-center">
                <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                <div className="relative z-10 max-w-2xl mx-auto">
                    <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tight">
                        全域投資戰情室
                    </h2>
                    <p className="text-lg text-slate-300 mb-8 font-medium">
                        一鍵啟動 AI 核心，同時執行「金融板塊估值」、「大盤位階判讀」、「長線趨勢掃描」與「市場題材蒐集」。
                    </p>

                    <button
                        onClick={handleGlobalScan}
                        disabled={isAnyScanning}
                        className={`group relative inline-flex items-center justify-center overflow-hidden rounded-full p-0.5 mb-2 font-black transition-all duration-300 focus:outline-none ${isAnyScanning
                                ? 'opacity-70 cursor-not-allowed'
                                : 'hover:scale-105 active:scale-95'
                            }`}
                    >
                        <span className="w-full h-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 group-hover:from-blue-600 group-hover:via-purple-600 group-hover:to-pink-600 absolute"></span>
                        <span className="relative px-12 py-4 transition-all ease-in duration-75 bg-slate-900 rounded-full group-hover:bg-opacity-0 text-xl flex items-center gap-3">
                            {globalLoading ? (
                                <>
                                    <i className="fas fa-circle-notch fa-spin"></i> 正在掃描全市場...
                                </>
                            ) : (
                                <>
                                    <i className="fas fa-rocket"></i>{' '}
                                    {isAnyScanning ? '系統忙碌中...' : '啟動全域掃描'}
                                </>
                            )}
                        </span>
                    </button>
                </div>
            </div>

            {globalError && (
                <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 text-sm border border-red-100 font-bold flex items-center gap-2">
                    <i className="fas fa-exclamation-circle"></i> {globalError}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* 1. Financial Scanner Card */}
                <DashboardCard
                    title="金融板塊掃描"
                    icon="fa-microscope"
                    colorClass="bg-emerald-500"
                    loading={financialLoading}
                    data={financialResults}
                    onClick={() => changeView('scanner')}
                    onScan={handleFinancialScan}
                    summary={
                        sortedFinancialResults && (
                            <div>
                                <div className="text-3xl font-black text-emerald-600">
                                    {sortedFinancialResults.filter((s) => s.isGreenZone).length}{' '}
                                    <span className="text-sm text-slate-400 font-bold">檔</span>
                                </div>
                                <p className="text-xs font-bold text-slate-400">
                                    落入便宜區間 (Green Zone)
                                </p>
                            </div>
                        )
                    }
                />

                {/* 2. Market Status Card */}
                <DashboardCard
                    title="大盤位階指南"
                    icon="fa-chart-area"
                    colorClass="bg-indigo-500"
                    loading={marketLoading}
                    data={marketResults}
                    onClick={() => changeView('market')}
                    onScan={handleMarketScan}
                    summary={
                        marketResults && (
                            <div>
                                <div className="flex gap-2 mb-1">
                                    {marketResults.slice(0, 2).map((m) => (
                                        <span
                                            key={m.ticker}
                                            className={`text-[10px] px-2 py-1 rounded font-black text-white ${getMarketStatusStyle(
                                                m.status
                                            )}`}
                                        >
                                            {m.name}
                                        </span>
                                    ))}
                                </div>
                                <p className="text-xs font-bold text-slate-400 mt-2">
                                    {marketResults[0]?.signal || '數據分析完成'}
                                </p>
                            </div>
                        )
                    }
                />

                {/* 3. Long Term Strategy Card */}
                <DashboardCard
                    title="長予投資策略"
                    icon="fa-crown"
                    colorClass="bg-amber-500"
                    loading={longTermLoading}
                    data={longTermResults}
                    onClick={() => changeView('longTerm')}
                    onScan={handleLongTermScan}
                    summary={
                        filteredLongTermTargets && (
                            <div>
                                <div className="text-3xl font-black text-amber-600">
                                    {filteredLongTermTargets.length}{' '}
                                    <span className="text-sm text-slate-400 font-bold">檔</span>
                                </div>
                                <p className="text-xs font-bold text-slate-400">
                                    符合月線收斂 + 散戶減碼
                                </p>
                            </div>
                        )
                    }
                />

                {/* 4. Market News Card */}
                <DashboardCard
                    title="市場題材風口"
                    icon="fa-bolt"
                    colorClass="bg-fuchsia-500"
                    loading={newsLoading}
                    data={newsResults}
                    onClick={() => changeView('news')}
                    onScan={handleNewsScan}
                    summary={
                        newsResults && (
                            <div>
                                <div className="text-3xl font-black text-fuchsia-600">
                                    {newsResults.length}{' '}
                                    <span className="text-sm text-slate-400 font-bold">則</span>
                                </div>
                                <p className="text-xs font-bold text-slate-400">
                                    熱門題材與籌碼動向
                                </p>
                            </div>
                        )
                    }
                />
            </div>
        </div>
    );
};

export default Dashboard;
