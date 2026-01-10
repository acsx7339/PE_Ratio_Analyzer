import React from 'react';

interface DashboardCardProps {
    title: string;
    icon: string;
    colorClass: string;
    loading: boolean;
    data: any;
    onClick: () => void;
    onScan: (e: React.MouseEvent) => void;
    summary: React.ReactNode;
}

const DashboardCard: React.FC<DashboardCardProps> = ({
    title,
    icon,
    colorClass,
    loading,
    data,
    onClick,
    onScan,
    summary
}) => (
    <div onClick={onClick} className={`relative overflow-hidden rounded-[32px] p-6 border-2 transition-all duration-300 cursor-pointer group hover:-translate-y-1 hover:shadow-xl ${loading ? 'border-slate-200 bg-slate-50' : 'bg-white border-slate-100 hover:border-slate-300'}`}>
        <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10 ${colorClass}`}></div>
        <div className="flex justify-between items-start mb-4 relative z-10">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl shadow-md ${colorClass}`}>
                {loading ? <i className="fas fa-circle-notch fa-spin"></i> : <i className={`fas ${icon}`}></i>}
            </div>

            {/* Prominent Action Buttons Container */}
            <div className="flex items-center gap-2">
                {/* New Prominent Scan Button */}
                <button
                    onClick={onScan}
                    disabled={loading}
                    className={`
                  flex items-center gap-1.5 px-3 py-1.5 rounded-full 
                  bg-white border-2 border-slate-200 shadow-sm
                  text-xs font-bold text-slate-500
                  transition-all duration-200
                  z-20
                  ${loading
                            ? 'opacity-70 cursor-not-allowed bg-slate-50'
                            : 'hover:border-blue-500 hover:text-blue-600 hover:shadow-md hover:scale-105 active:scale-95'
                        }
              `}
                    title="單獨更新此區塊數據"
                >
                    <i className={`fas fa-sync-alt ${loading ? 'fa-spin text-blue-500' : ''}`}></i>
                    <span>{loading ? '分析中' : '更新數據'}</span>
                </button>

                <div className="bg-slate-100 px-3 py-1.5 rounded-full text-[10px] font-bold text-slate-400 group-hover:bg-slate-200 transition-colors">
                    查看詳情
                </div>
            </div>
        </div>
        <h3 className="text-xl font-black text-slate-800 mb-2">{title}</h3>
        <div className="min-h-[3rem]">
            {loading ? (
                <span className="text-sm font-bold text-slate-400 animate-pulse">正在分析數據...</span>
            ) : !data ? (
                <span className="text-sm font-bold text-slate-300">等待啟動</span>
            ) : (
                summary
            )}
        </div>
    </div>
);

export default DashboardCard;
