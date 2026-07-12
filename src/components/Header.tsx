import React from 'react';
import { Sparkles, Download, Github, Share2, Palette } from 'lucide-react';

interface HeaderProps {
  onExport: () => void;
  appName?: string;
}

export default function Header({ onExport, appName = "کاور ساز هوشمند شهران" }: HeaderProps) {
  return (
    <header className="w-full bg-slate-900/90 backdrop-blur border-b border-slate-800 py-4 px-6 md:px-8 flex flex-col md:flex-row justify-between items-center gap-4 z-50 relative">
      
      {/* Decorative gradient glowing lights */}
      <div className="absolute top-0 left-1/3 w-64 h-2 bg-gradient-to-r from-indigo-600 to-indigo-400 blur-md opacity-30" />

      {/* Brand logo & Persian Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-indigo-600 shadow-lg shadow-indigo-600/20 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white animate-pulse" />
        </div>
        <div className="text-right">
          <h1 className="text-base md:text-lg font-bold text-white tracking-wide">
            {appName}
          </h1>
          <p className="text-[10px] text-slate-400 font-medium">Shahran Intelligent Cover Generator • نسخه هوش مصنوعی</p>
        </div>
      </div>

      {/* Main quick toolbar actions */}
      <div className="flex items-center gap-3 w-full md:w-auto justify-end">
        
        {/* Information badge */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-850 text-[11px] text-slate-400 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>GEMINI AI ACTIVE</span>
        </div>

        {/* Download action button */}
        <button
          onClick={onExport}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95"
        >
          <Download className="w-4 h-4" />
          <span>خروجی سئو و دانلود تصویر</span>
        </button>

      </div>

    </header>
  );
}
