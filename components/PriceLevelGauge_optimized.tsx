import React, { memo } from 'react';

interface PriceLevelGaugeProps {
    level: number;
}

const PriceLevelGauge: React.FC<PriceLevelGaugeProps> = ({ level }) => {
    const percentage = Math.min(Math.max(level, 0), 100);

    return (
        <div className="w-full mt-2">
            <div className="flex justify-between text-[9px] font-bold text-slate-400 mb-1">
                <span>崩盤 (0%)</span>
                <span className="text-blue-500 font-black">季線支撐區 (50-70%)</span>
                <span>過熱 (100%)</span>
            </div>
            <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex relative border border-slate-200">
                <div className="h-full bg-emerald-500/30" style={{ width: '25%' }}></div>
                <div className="h-full bg-slate-200" style={{ width: '25%' }}></div>
                <div className="h-full bg-blue-500/40 border-x border-white/40" style={{ width: '20%' }}></div>
                <div className="h-full bg-slate-200" style={{ width: '5%' }}></div>
                <div className="h-full bg-rose-400/40" style={{ width: '25%' }}></div>

                <div
                    className="absolute top-0 bottom-0 w-2.5 bg-slate-900 border-x-2 border-white shadow-xl transition-all duration-1000 z-10"
                    style={{ left: `${percentage}%`, transform: 'translateX(-50%)' }}
                ></div>
            </div>
        </div>
    );
};

// 使用 React.memo 優化，因為 level 變化頻率低
export default memo(PriceLevelGauge);
