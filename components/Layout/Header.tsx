import React from 'react';

interface HeaderProps {
    currentView: 'dashboard' | 'scanner' | 'market' | 'longTerm' | 'news';
    onViewChange: (view: 'dashboard' | 'scanner' | 'market' | 'longTerm' | 'news') => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, onViewChange }) => {
    return (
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
                    <button
                        onClick={() => onViewChange('dashboard')}
                        className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${currentView === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        全域戰情室
                    </button>
                    <button
                        onClick={() => onViewChange('scanner')}
                        className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${currentView === 'scanner' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        金融掃描
                    </button>
                    <button
                        onClick={() => onViewChange('market')}
                        className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${currentView === 'market' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        大盤指南
                    </button>
                    <button
                        onClick={() => onViewChange('longTerm')}
                        className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${currentView === 'longTerm' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        長予投資
                    </button>
                    <button
                        onClick={() => onViewChange('news')}
                        className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${currentView === 'news' ? 'bg-fuchsia-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        市場消息
                    </button>
                </div>

                <div className="w-8"></div> {/* Spacer for alignment */}
            </div>
        </header>
    );
};

export default Header;
