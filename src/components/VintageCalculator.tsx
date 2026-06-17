import React, { useState } from 'react';
import { playTypewriterClick, playHeavyButtonThud } from '../utils/audio';

interface VintageCalculatorProps {
  onTransferAmount: (amount: number) => void;
}

export default function VintageCalculator({ onTransferAmount }: VintageCalculatorProps) {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState<string>('');
  const [isCalculated, setIsCalculated] = useState(false);

  // Quick sound handler
  const handleKeyClick = (key: string, isOp = false) => {
    if (isOp || key === '=' || key === 'C') {
      playHeavyButtonThud();
    } else {
      playTypewriterClick(0.9 + Math.random() * 0.3); // Pitch variations for mechanical keyboard feel
    }
  };

  const pressNumber = (num: string) => {
    handleKeyClick(num);
    if (display === '0' || isCalculated) {
      setDisplay(num);
      setIsCalculated(false);
    } else {
      if (display.length < 12) { // VFD 12-digit limit
        setDisplay(display + num);
      }
    }
  };

  const pressDecimal = () => {
    handleKeyClick('.');
    if (isCalculated) {
      setDisplay('0.');
      setIsCalculated(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const pressOp = (op: string) => {
    handleKeyClick(op, true);
    setEquation(display + ' ' + op + ' ');
    setIsCalculated(true);
  };

  const clear = () => {
    handleKeyClick('C', true);
    setDisplay('0');
    setEquation('');
    setIsCalculated(false);
  };

  const calculate = () => {
    handleKeyClick('=', true);
    if (!equation) return;
    
    try {
      const parts = equation.split(' ');
      const val1 = parseFloat(parts[0]);
      const op = parts[1];
      const val2 = parseFloat(display);
      let result = 0;

      if (op === '+') result = val1 + val2;
      else if (op === '-') result = val1 - val2;
      else if (op === '×' || op === '*') result = val1 * val2;
      else if (op === '÷' || op === '/') {
        if (val2 === 0) {
          setDisplay('ERROR');
          setEquation('');
          setIsCalculated(true);
          return;
        }
        result = val1 / val2;
      }

      // Format result to fit display (max 12 chars, rounded nicely)
      let finalStr = parseFloat(result.toFixed(4)).toString();
      if (finalStr.length > 12) {
        finalStr = result.toExponential(5);
      }

      setDisplay(finalStr);
      setEquation('');
      setIsCalculated(true);
    } catch (e) {
      setDisplay('ERROR');
      setEquation('');
      setIsCalculated(true);
    }
  };

  const handleTransfer = () => {
    playHeavyButtonThud();
    const parsed = parseFloat(display);
    if (!isNaN(parsed) && parsed > 0) {
      onTransferAmount(parsed);
    }
  };

  const buttons = [
    { label: 'C', onClick: clear, className: 'bg-red-900 border-red-950 text-red-100 hover:bg-red-850 active:bg-red-950' },
    { label: '÷', onClick: () => pressOp('÷'), className: 'bg-amber-850 border-amber-950 text-amber-100 hover:bg-amber-850 active:bg-amber-950 font-bold' },
    { label: '×', onClick: () => pressOp('×'), className: 'bg-amber-850 border-amber-950 text-amber-100 hover:bg-amber-850 active:bg-amber-950 font-bold' },
    { label: '-', onClick: () => pressOp('-'), className: 'bg-amber-850 border-amber-950 text-amber-100 hover:bg-amber-850 active:bg-amber-950 font-bold' },
    
    { label: '7', onClick: () => pressNumber('7'), className: 'bg-stone-800 border-stone-900 text-stone-100 hover:bg-stone-750 active:bg-stone-900' },
    { label: '8', onClick: () => pressNumber('8'), className: 'bg-stone-800 border-stone-900 text-stone-100 hover:bg-stone-750 active:bg-stone-900' },
    { label: '9', onClick: () => pressNumber('9'), className: 'bg-stone-800 border-stone-900 text-stone-100 hover:bg-stone-750 active:bg-stone-900' },
    { label: '+', onClick: () => pressOp('+'), className: 'bg-amber-850 border-amber-950 text-amber-100 hover:bg-amber-850 active:bg-amber-950 font-bold row-span-2 h-full' },
    
    { label: '4', onClick: () => pressNumber('4'), className: 'bg-stone-800 border-stone-900 text-stone-100 hover:bg-stone-750 active:bg-stone-900' },
    { label: '5', onClick: () => pressNumber('5'), className: 'bg-stone-800 border-stone-900 text-stone-100 hover:bg-stone-750 active:bg-stone-900' },
    { label: '6', onClick: () => pressNumber('6'), className: 'bg-stone-800 border-stone-900 text-stone-100 hover:bg-stone-750 active:bg-stone-900' },
    
    { label: '1', onClick: () => pressNumber('1'), className: 'bg-stone-800 border-stone-900 text-stone-100 hover:bg-stone-750 active:bg-stone-900' },
    { label: '2', onClick: () => pressNumber('2'), className: 'bg-stone-800 border-stone-900 text-stone-100 hover:bg-stone-750 active:bg-stone-900' },
    { label: '3', onClick: () => pressNumber('3'), className: 'bg-stone-800 border-stone-900 text-stone-100 hover:bg-stone-750 active:bg-stone-900' },
    { label: '=', onClick: calculate, className: 'bg-emerald-900 border-emerald-950 text-emerald-100 hover:bg-emerald-850 active:bg-emerald-950 font-bold row-span-2 h-full' },
    
    { label: '0', onClick: () => pressNumber('0'), className: 'bg-stone-800 border-stone-900 text-stone-100 hover:bg-stone-750 active:bg-stone-900 col-span-2' },
    { label: '.', onClick: pressDecimal, className: 'bg-stone-800 border-stone-900 text-stone-100 hover:bg-stone-750 active:bg-stone-900' },
  ];

  return (
    <div className="relative bg-[#1c1c1f] p-4 rounded-3xl border-4 border-[#333336] shadow-[0_15px_35px_rgba(0,0,0,0.8),_inset_0_-8px_16px_rgba(0,0,0,0.6),_inset_0_4px_8px_rgba(255,255,255,0.15)] select-none">
      
      {/* Decorative Brand Logo & Type */}
      <div className="flex justify-between items-center mb-3 px-1 text-[10px] text-stone-500 font-mono tracking-wider font-bold">
        <span>SOCIETE DES NOMBRES</span>
        <span>MODEL-1980</span>
      </div>

      {/* Vacuum Fluorescent Display (VFD) */}
      <div className="relative mb-5 bg-[#081816] p-3 rounded-xl border-4 border-[#121214] shadow-[inset_0_2px_10px_rgba(0,0,0,0.9),_0_2px_3px_rgba(255,255,255,0.1)] overflow-hidden">
        {/* Subtle scanline overlay */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[repeating-linear-gradient(rgba(0,255,216,0.15)_0px,rgba(0,255,216,0.15)_1px,transparent_1px,transparent_3px)]"></div>
        {/* Shadowed backdrop representing inactive LED segments */}
        <div className="absolute top-2 right-4 text-[22px] font-mono text-[#00ffcc08] text-right font-semibold select-none leading-none tracking-widest uppercase">
          888888888888
        </div>
        
        {/* Equation preview */}
        <div className="text-[10px] font-mono text-[#00ffcc]/40 text-left h-3 truncate">
          {equation}
        </div>
        
        {/* Hot glowing display */}
        <div className="text-right text-2xl font-mono text-[#00ffeedc] drop-shadow-[0_0_6px_rgba(0,255,238,0.7)] tracking-wide pr-1 leading-none font-bold select-text">
          {display}
        </div>
      </div>

      {/* Button Grid Matrix */}
      <div className="grid grid-cols-4 gap-2.5">
        {/* Render buttons manually to handle custom grids properly */}
        {buttons.map((btn, index) => {
          const isPlus = btn.label === '+';
          const isEqual = btn.label === '=';
          const isZero = btn.label === '0';
          
          return (
            <button
              key={index}
              id={`retro-calc-btn-${btn.label}`}
              onClick={btn.onClick}
              className={`
                relative px-3 py-3 rounded-xl text-md font-mono transition-transform duration-75
                border-b-4 border-r-2 active:translate-y-[2px] active:border-b-2 active:border-r-1
                shadow-[0_4px_6px_rgba(0,0,0,0.5),_inset_0_1px_3px_rgba(255,255,255,0.2)]
                flex items-center justify-center cursor-pointer select-none
                ${btn.className}
                ${isPlus ? 'row-span-2 h-[106px] mt-0.5' : ''}
                ${isEqual ? 'row-span-2 h-[106px] mt-0.5' : ''}
                ${isZero ? 'col-span-2' : ''}
              `}
            >
              {/* Embossed text shadow layer */}
              <span className="drop-shadow-[0_-1px_1px_rgba(0,0,0,0.5)]">
                {btn.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Key-Value Transfer Lever Panel (Transfer result to application) */}
      <div className="mt-4 pt-3 border-t border-stone-800">
        <button
          onClick={handleTransfer}
          className="w-full relative bg-amber-600 border-b-4 border-amber-900 border-r-2 text-stone-900 hover:bg-amber-550 active:bg-amber-700 active:translate-y-[2px] active:border-b-2 font-mono font-bold py-2.5 rounded-xl text-center shadow-[0_5px_8px_rgba(0,0,0,0.4),_inset_0_1px_2px_rgba(255,255,255,0.3)] text-xs uppercase flex items-center justify-center gap-1 cursor-pointer"
        >
          <span>📥 Salin Jumlah Ke Formulir</span>
        </button>
        <p className="text-[9px] font-mono text-center text-stone-500 mt-2">
          Masukkan perhitungan, lalu salin otomatis ke bor pengeluaran.
        </p>
      </div>

    </div>
  );
}
