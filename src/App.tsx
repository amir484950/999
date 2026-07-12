import React, { useState } from 'react';
import { DEFAULT_COVER_CONFIG } from './data';
import { CoverConfig } from './types';
import Header from './components/Header';
import LiveCanvas from './components/LiveCanvas';
import DesignEditor from './components/DesignEditor';
import { Sparkles, Image as ImageIcon, Sliders, Type, Layers, HelpCircle, ArrowRightLeft } from 'lucide-react';

export default function App() {
  const [config, setConfig] = useState<CoverConfig>(DEFAULT_COVER_CONFIG);
  
  // Ref or callback to trigger canvas export from header
  const [exportFn, setExportFn] = useState<() => void>(() => {});

  const handleConfigChange = (updates: Partial<CoverConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }));
  };

  const handleReset = () => {
    setConfig(DEFAULT_COVER_CONFIG);
  };

  const triggerExport = () => {
    if (exportFn) {
      exportFn();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans select-none overflow-x-hidden pb-12">
      
      {/* App Header */}
      <Header onExport={triggerExport} />

      {/* Main Responsive Grid Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-6 lg:py-10 flex flex-col lg:flex-row gap-8 items-start">
        
        {/* Left Column: Live Canvas and Quick Assistant Info */}
        <div className="w-full lg:w-3/5 flex flex-col gap-6 lg:sticky lg:top-6">
          
          {/* Cover Stage Canvas Preview */}
          <LiveCanvas 
            config={config} 
            onChange={handleConfigChange} 
            exportTrigger={(fn) => setExportFn(fn)}
          />

          {/* Quick Info & Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 flex-shrink-0">
                <ArrowRightLeft className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white mb-0.5">جابجایی تعاملی</h4>
                <p className="text-[10px] text-slate-400 leading-relaxed">عکس‌ها و لوگوی خود را مستقیماً روی بوم جابه جا کنید.</p>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/15 flex items-center justify-center text-indigo-400 flex-shrink-0">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white mb-0.5">هوش مصنوعی Gemini</h4>
                <p className="text-[10px] text-slate-400 leading-relaxed">بنویسید «دکمه رو قرمز کن» یا سفارش صنف بدهید تا طرح کامل ساخته شود.</p>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 flex-shrink-0">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white mb-0.5">خروجی باکیفیت</h4>
                <p className="text-[10px] text-slate-400 leading-relaxed">با ابعاد انتخابی شما در قالب فایل PNG باکیفیت ذخیره می‌شود.</p>
              </div>
            </div>

          </div>

          {/* Tips block */}
          <div className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-xl text-xs text-slate-400 flex gap-2">
            <HelpCircle className="w-4 h-4 text-slate-500 flex-shrink-0" />
            <p className="leading-relaxed">
              تمامی فونت‌ها و رنگ‌ها با استانداردهای طراحی ایرانی بهینه‌سازی شده‌اند. برای بارگذاری عکس دلخواه، کافی‌ست به بخش تصاویر رفته و عکس محصول و لوگوی شفاف خود را وارد کنید.
            </p>
          </div>

        </div>

        {/* Right Column: Control Sidebar Editor */}
        <div className="w-full lg:w-2/5">
          <DesignEditor 
            config={config} 
            onChange={handleConfigChange} 
            onReset={handleReset}
          />
        </div>

      </main>

    </div>
  );
}
