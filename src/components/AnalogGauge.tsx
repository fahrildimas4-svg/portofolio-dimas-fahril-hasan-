import React, { useMemo } from 'react';
import { motion } from 'motion/react';

interface AnalogGaugeProps {
  total: number;
  limit: number;
}

export default function AnalogGauge({ total, limit }: AnalogGaugeProps) {
  const percentage = limit > 0 ? (total / limit) * 100 : 0;
  
  // Calculate needle angle
  // Map 0% - 100% (or more) to -90deg to +90deg (180 degree swing)
  const needleAngle = useMemo(() => {
    const cappedPercent = Math.min(percentage, 130); // Cap needle motion at 130%
    return -90 + (cappedPercent / 100) * 180;
  }, [percentage]);

  const isNearingLimit = percentage >= 80 && percentage < 100;
  const isOverLimit = percentage >= 100;

  // Determine LED status light color
  const ledColorClass = useMemo(() => {
    if (isOverLimit) {
      return 'bg-red-500 shadow-[0_0_8px_#ef4444,_inset_0_2px_4px_rgba(0,0,0,0.4)] animate-pulse';
    }
    if (isNearingLimit) {
      return 'bg-amber-500 shadow-[0_0_8px_#f59e0b,_inset_0_2px_4px_rgba(0,0,0,0.4)] animate-pulse';
    }
    return 'bg-emerald-500 shadow-[0_0_8px_#10b981,_inset_0_2px_4px_rgba(0,0,0,0.4)]';
  }, [isNearingLimit, isOverLimit]);

  return (
    <div className="relative flex flex-col items-center bg-[#2d1e18] p-5 rounded-2xl border-4 border-[#120a06] shadow-[inset_0_4px_6px_rgba(0,0,0,0.8),_0_10px_20px_rgba(0,0,0,0.5)]">
      {/* Outer Golden Brass Bezel Ring */}
      <div className="relative w-52 h-52 rounded-full bg-[#1c110a] border-8 border-amber-800/80 shadow-[0_4px_10px_rgba(0,0,0,0.9),_inset_0_2px_6px_rgba(255,255,255,0.2)] flex items-center justify-center overflow-hidden">
        
        {/* Weathered Dial Face (Slightly aged cream/beige paper) */}
        <div className="absolute w-44 h-44 rounded-full bg-[#e8e0cc] border-[4px] border-[#2c1f17] shadow-inner flex flex-col items-center justify-center p-2 select-none">
          {/* Subtle paper grain texture overlay */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-900 via-transparent to-transparent pointer-events-none"></div>

          {/* Color Arc Zones (SVG) */}
          <svg className="absolute w-full h-full -rotate-180" viewBox="0 0 100 100">
            {/* Base Gauge Arc */}
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="4"
              strokeDasharray="119.38" // half circle
              strokeLinecap="round"
              className="opacity-20"
            />
            {/* Safe Green Zone (0% - 70%) */}
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#15803d"
              strokeWidth="4.5"
              strokeDasharray="83.56 119.38" // about 70% of 119.38 (half-circle circumference)
              strokeDashoffset="0"
            />
            {/* Danger Zone (70% - 130%) */}
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#b91c1c"
              strokeWidth="4.5"
              strokeDasharray="35.81 119.38"
              strokeDashoffset="-83.56"
            />
          </svg>

          {/* Scale Labels */}
          <div className="absolute inset-0 flex items-center justify-center text-[10px] font-mono text-[#4a3b32] font-semibold">
            {/* 0% label */}
            <span className="absolute bottom-[28px] left-[26px]">0%</span>
            {/* 50% label */}
            <span className="absolute top-[20px] left-[calc(50%-10px)] text-center w-5">50%</span>
            {/* 100% label */}
            <span className="absolute bottom-[28px] right-[24px]">100%</span>
          </div>

          {/* Needle pivot shadow and indicator labels */}
          <div className="absolute bottom-6 flex flex-col items-center">
            <span className="text-[12px] font-mono tracking-widest uppercase font-bold text-[#35251a]">
              INDeks KAS
            </span>
            <span className="text-[10px] font-mono text-stone-500 font-bold">
              {limit > 0 ? `${percentage.toFixed(0)}%` : '0%'}
            </span>
          </div>

          {/* Moving Needle */}
          <div 
            className={`absolute bottom-[44px] w-1.5 h-20 origin-bottom transition-transform duration-500 ease-out flex flex-col items-center ${isOverLimit ? 'animate-[bounce_0.2s_infinite_alternate]' : ''}`}
            style={{ 
              transform: `rotate(${needleAngle}deg)`,
              // Needle anchor is exactly at the rotation point
              transformOrigin: '50% 100%' 
            }}
          >
            {/* Needle shaft (Rust Red) */}
            <div className="w-1 h-14 bg-red-700 rounded-t-full shadow-[0_2px_4px_rgba(0,0,0,0.3)]"></div>
            {/* Tail counterweight */}
            <div className="w-1.5 h-6 bg-stone-800 rounded-b-full"></div>
          </div>

          {/* Solid Copper Cap (Pivoting point on top of needle) */}
          <div className="absolute bottom-[35px] w-6 h-6 rounded-full bg-amber-700 border-2 border-stone-800 flex items-center justify-center shadow-md">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500 border border-stone-800"></div>
          </div>

        </div>
      </div>

      {/* Retro Status Panel Below Dial */}
      <div className="mt-4 flex items-center gap-3 bg-[#1d120c] py-2 px-4 rounded-lg border border-amber-950 shadow-inner w-full">
        {/* Physical Status Indicator Lamp */}
        <div className="flex flex-col items-center">
          <div className={`w-4 h-4 rounded-full border border-stone-900 transition-all duration-300 ${ledColorClass}`}></div>
          <span className="text-[8px] font-mono text-stone-500 mt-1 uppercase font-semibold">ALARM</span>
        </div>

        {/* Dynamic Warning Message */}
        <div className="flex-1 min-w-0">
          <p className="text-[9px] font-mono text-amber-500/80 uppercase font-bold leading-none">STATUS ANGGARAN</p>
          <p className="text-[11px] font-mono text-amber-200 uppercase font-bold tracking-wide truncate mt-0.5">
            {isOverLimit 
              ? 'BAHAYA: OVER-BUDGET!' 
              : isNearingLimit 
                ? 'PERINGATAN: KAS MENIPIS!' 
                : 'AMAN: KAS DISIPLIN'}
          </p>
        </div>
      </div>
    </div>
  );
}
