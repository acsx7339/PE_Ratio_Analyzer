import React, { useState, useCallback, useMemo } from 'react';
import { fetchMarketNews } from './services/geminiService';
import { scanFinancialStocks } from './services/stockService';
import { scanMarketStatus } from './services/finmindService';
import { ScannerResult, MarketResult, NewsItem, MarketPulse } from './types';
import DashboardCard from './components/DashboardCard';
import FinancialScannerView from './components/FinancialScannerView';
import MarketGuideView from './components/MarketGuideView';
import LongTermStrategyView from './components/LongTermStrategyView';
import NewsView from './components/NewsView';
import { getMarketStatusStyle } from './utils/marketUtils';

const App: React.FC = () => {
  // New view 'dashboard' is the default
  const [view, setView] = useState<'dashboard' | 'scanner' | 'market' | 'longTerm' | 'news'>('dashboard');

  // Loading states for each section
  const [financialLoading, setFinancialLoading] = useState(false);
  const [marketLoading, setMarketLoading] = useState(false);
  const [longTermLoading, setLongTermLoading] = useState(false);
  const [newsLoading, setNewsLoading] = useState(false);

  // New: Specifically track if the GLOBAL scan button was clicked
  const [globalLoading, setGlobalLoading] = useState(false);

  const [globalError, setGlobalError] = useState<string | null>(null);

  // Separate results for Financial Scan and Long Term (Broad Market) Scan
  const [financialResults, setFinancialResults] = useState<ScannerResult[] | null>(null);
  const [longTermResults, setLongTermResults] = useState<ScannerResult[] | null>(null);
  const [marketResults, setMarketResults] = useState<MarketResult[] | null>(null);
  const [newsResults, setNewsResults] = useState<NewsItem[] | null>(null);
  const [marketPulse, setMarketPulse] = useState<MarketPulse | null>(null);

  // Helper to check if any task is running (to disable buttons)
  const isAnyScanning = financialLoading || marketLoading || longTermLoading || newsLoading;

  // Sorted Financial Results
  const sortedFinancialResults = useMemo(() => {
    if (!financialResults) return null;
    return [...financialResults].sort((a, b) => {
      if (a.isGreenZone && !b.isGreenZone) return -1;
      if (!a.isGreenZone && b.isGreenZone) return 1;
      return (b.roe || 0) - (a.roe || 0);
    });
  }, [financialResults]);

  // Filtered Long Term Results (using the Broad Market results)
  const filteredLongTermTargets = useMemo(() => {
    // Strategy: Must be flagged as LongTermInvest AND Retail chips must be decreasing
    return longTermResults?.filter(s => s.isLongTermInvest && s.retailCountCurrent < s.retailCountPrevious) || [];
  }, [longTermResults]);

  // --- Individual Actions ---

  const handleFinancialScan = useCallback(async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setFinancialLoading(true);
    try {
      const data = await scanFinancialStocks(false);
      setFinancialResults(data);
    } catch (e) {
      console.error("Financial scan failed", e);
    } finally {
      setFinancialLoading(false);
    }
  }, []);

  const handleMarketScan = useCallback(async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setMarketLoading(true);
    try {
      const marketData = await scanMarketStatus();
      setMarketResults(marketData);
    } catch (e) {
      console.error("Market scan failed", e);
    } finally {
      setMarketLoading(false);
    }
  }, []);

  const handleLongTermScan = useCallback(async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setLongTermLoading(true);
    try {
      const longTermData = await scanFinancialStocks(true);
      setLongTermResults(longTermData);
    } catch (e) {
      console.error("Long term scan failed", e);
    } finally {
      setLongTermLoading(false);
    }
  }, []);

  const handleNewsScan = useCallback(async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setNewsLoading(true);
    try {
      const { news, pulse } = await fetchMarketNews();
      setNewsResults(news);
      setMarketPulse(pulse);
    } catch (e) {
      console.error("News fetch failed", e);
    } finally {
      setNewsLoading(false);
    }
  }, []);

  // --- Global Action ---

  const handleGlobalScan = useCallback(async () => {
    setGlobalError(null);
    setGlobalLoading(true); // Only set this true for the big button animation

    // Execute sequentially to avoid "Rpc failed due to xhr error"
    try {
      // 1. Market Status (Fastest)
      setMarketLoading(true);
      try {
        const marketData = await scanMarketStatus();
        setMarketResults(marketData);
      } catch (e) {
        console.error("Market scan failed", e);
      } finally {
        setMarketLoading(false);
      }

      // 2. Financial Scan
      setFinancialLoading(true);
      try {
        const financialData = await scanFinancialStocks(false);
        setFinancialResults(financialData);
      } catch (e) {
        console.error("Financial scan failed", e);
      } finally {
        setFinancialLoading(false);
      }

      // 3. Long Term Scan
      setLongTermLoading(true);
      try {
        const longTermData = await scanFinancialStocks(true);
        setLongTermResults(longTermData);
      } catch (e) {
        console.error("Long term scan failed", e);
      } finally {
        setLongTermLoading(false);
      }

      // 4. News (Slowest, do last)
      setNewsLoading(true);
      try {
        const { news, pulse } = await fetchMarketNews();
        setNewsResults(news);
        setMarketPulse(pulse);
      } catch (e) {
        console.error("News fetch failed", e);
      } finally {
        setNewsLoading(false);
      }

    } catch (err) {
      console.error("Global scan encountered a critical error", err);
      setGlobalError("部分掃描發生錯誤，請檢查網路連線後重試。");
    } finally {
      setGlobalLoading(false); // Stop the big button animation
    }
  }, []);

  const changeView = (newView: 'dashboard' | 'scanner' | 'market' | 'longTerm' | 'news') => {
    setView(newView);
    setGlobalError(null);
  };

  return (
    <div className="min-h-screen pb-20 bg-slate-50 font-sans text-slate-900">
      <header className="bg-slate-900 text-white shadow-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <i className="fas fa-landmark text-2xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">台股金融河流選股器</h1>
              <p className="text-xs text-slate-400 font-medium">量化選股 × 策略儀表板</p>
            </div>
          </div>

          <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700 overflow-x-auto max-w-full">
            <button onClick={() => changeView('dashboard')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${view === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>全域戰情室</button>
            <button onClick={() => changeView('scanner')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${view === 'scanner' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}>金融掃描</button>
            <button onClick={() => changeView('market')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${view === 'market' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}>大盤指南</button>
            <button onClick={() => changeView('longTerm')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${view === 'longTerm' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'}`}>長予投資</button>
            <button onClick={() => changeView('news')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${view === 'news' ? 'bg-fuchsia-600 text-white' : 'text-slate-400 hover:text-white'}`}>市場消息</button>
          </div>

          <div className="w-8"></div> {/* Spacer for alignment */}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-8">
        {globalError && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 text-sm border border-red-100 font-bold flex items-center gap-2">
            <i className="fas fa-exclamation-circle"></i> {globalError}
          </div>
        )}

        {/* --- GLOBAL DASHBOARD VIEW --- */}
        {view === 'dashboard' && (
          <div className="animate-in fade-in zoom-in duration-500 space-y-8">
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-12 rounded-[40px] shadow-2xl relative overflow-hidden border border-slate-700 text-center">
              <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
              <div className="relative z-10 max-w-2xl mx-auto">
                <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tight">全域投資戰情室</h2>
                <p className="text-lg text-slate-300 mb-8 font-medium">
                  一鍵啟動 AI 核心，同時執行「金融板塊估值」、「大盤位階判讀」、「長線趨勢掃描」與「市場題材蒐集」。
                </p>

                <button
                  onClick={handleGlobalScan}
                  disabled={isAnyScanning}
                  className={`group relative inline-flex items-center justify-center overflow-hidden rounded-full p-0.5 mb-2 font-black transition-all duration-300 focus:outline-none ${isAnyScanning ? 'opacity-70 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}`}
                >
                  <span className="w-full h-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 group-hover:from-blue-600 group-hover:via-purple-600 group-hover:to-pink-600 absolute"></span>
                  <span className="relative px-12 py-4 transition-all ease-in duration-75 bg-slate-900 rounded-full group-hover:bg-opacity-0 text-xl flex items-center gap-3">
                    {/* Only show spinner if GLOBAL loading is active */}
                    {globalLoading ? (
                      <><i className="fas fa-circle-notch fa-spin"></i> 正在掃描全市場...</>
                    ) : (
                      <><i className="fas fa-rocket"></i> {isAnyScanning ? '系統忙碌中...' : '啟動全域掃描'}</>
                    )}
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* 1. Financial Scanner Card */}
              <DashboardCard
                title="金融板塊掃描"
                icon="microscope"
                colorClass="bg-emerald-500"
                loading={financialLoading}
                data={financialResults}
                onClick={() => changeView('scanner')}
                onScan={handleFinancialScan}
                summary={
                  sortedFinancialResults && (
                    <div>
                      <div className="text-3xl font-black text-emerald-600">
                        {sortedFinancialResults.filter(s => s.isGreenZone).length} <span className="text-sm text-slate-400 font-bold">檔</span>
                      </div>
                      <p className="text-xs font-bold text-slate-400">落入便宜區間 (Green Zone)</p>
                    </div>
                  )
                }
              />

              {/* 2. Market Status Card */}
              <DashboardCard
                title="大盤位階指南"
                icon="chart-area"
                colorClass="bg-indigo-500"
                loading={marketLoading}
                data={marketResults}
                onClick={() => changeView('market')}
                onScan={handleMarketScan}
                summary={
                  marketResults && (
                    <div>
                      <div className="flex gap-2 mb-1">
                        {marketResults.slice(0, 2).map(m => (
                          <span key={m.ticker} className={`text-[10px] px-2 py-1 rounded font-black text-white ${getMarketStatusStyle(m.status)}`}>
                            {m.name}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs font-bold text-slate-400 mt-2">{marketResults[0]?.signal || '數據分析完成'}</p>
                    </div>
                  )
                }
              />

              {/* 3. Long Term Strategy Card */}
              <DashboardCard
                title="長予投資策略"
                icon="crown"
                colorClass="bg-amber-500"
                loading={longTermLoading}
                data={longTermResults}
                onClick={() => changeView('longTerm')}
                onScan={handleLongTermScan}
                summary={
                  filteredLongTermTargets && (
                    <div>
                      <div className="text-3xl font-black text-amber-600">
                        {filteredLongTermTargets.length} <span className="text-sm text-slate-400 font-bold">檔</span>
                      </div>
                      <p className="text-xs font-bold text-slate-400">符合月線收斂 + 散戶減碼</p>
                    </div>
                  )
                }
              />

              {/* 4. Market News Card */}
              <DashboardCard
                title="市場題材風口"
                icon="bolt"
                colorClass="bg-fuchsia-500"
                loading={newsLoading}
                data={newsResults}
                onClick={() => changeView('news')}
                onScan={handleNewsScan}
                summary={
                  newsResults && (
                    <div>
                      <div className="text-3xl font-black text-fuchsia-600">
                        {newsResults.length} <span className="text-sm text-slate-400 font-bold">則</span>
                      </div>
                      <p className="text-xs font-bold text-slate-400">熱門題材與籌碼動向</p>
                    </div>
                  )
                }
              />
            </div>
          </div>
        )}

        {/* --- LONG TERM VIEW --- */}
        {view === 'longTerm' && (
          <LongTermStrategyView
            loading={longTermLoading}
            results={longTermResults}
            filteredResults={filteredLongTermTargets}
            onChangeView={changeView}
          />
        )}

        {/* --- FINANCIAL SCANNER VIEW --- */}
        {view === 'scanner' && (
          <FinancialScannerView
            loading={financialLoading}
            results={sortedFinancialResults}
            onChangeView={changeView}
          />
        )}

        {/* --- MARKET GUIDE VIEW --- */}
        {view === 'market' && (
          <MarketGuideView
            loading={marketLoading}
            results={marketResults}
            onChangeView={changeView}
          />
        )}

        {/* --- NEWS VIEW --- */}
        {view === 'news' && (
          <NewsView
            news={newsResults}
            pulse={marketPulse}
          />
        )}
      </main>
    </div>
  );
};

export default App;
