import React, { useState } from 'react';
import { CoverConfig, PRESET_THEMES } from '../types';
import { CATEGORY_TEMPLATES } from '../data';
import { 
  Sparkles, Upload, Palette, Layers, Type, Settings, 
  Check, AlertCircle, AlignCenter, AlignLeft, AlignRight, 
  Grid, Image as ImageIcon, Phone, HelpCircle, Eye, EyeOff, Move,
  LayoutTemplate
} from 'lucide-react';

interface DesignEditorProps {
  config: CoverConfig;
  onChange: (updates: Partial<CoverConfig>) => void;
  onReset: () => void;
}

export default function DesignEditor({ config, onChange, onReset }: DesignEditorProps) {
  const [activeTab, setActiveTab] = useState<'layout' | 'templates' | 'images' | 'text' | 'ai' | 'position'>('layout');
  const [selectedElement, setSelectedElement] = useState<'mainTitle' | 'subtitle' | 'description' | 'button' | 'product' | 'brand'>('mainTitle');
  const [stepSize, setStepSize] = useState<number>(1);
  
  // Custom AI Edit input state
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // AI Suggestion state
  const [selectedNiche, setSelectedNiche] = useState<string | null>(null);
  const [suggestedDesigns, setSuggestedDesigns] = useState<any[]>([]);
  const [isSuggestLoading, setIsSuggestLoading] = useState(false);

  // File Upload Handlers (converts file to base64 inline)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'productImageUrl' | 'brandLogoUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onChange({ [field]: event.target.result as string });
      }
    };
    reader.readAsDataURL(file);
  };

  // Submit AI Custom Edit prompt
  const handleAiEditSubmit = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiLoading(true);
    setAiError(null);

    try {
      const response = await fetch('/api/ai-edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentConfig: config,
          prompt: aiPrompt
        })
      });

      const data = await response.json();
      if (data.success && data.config) {
        onChange(data.config);
        setAiPrompt(''); // clear prompt on success
      } else {
        setAiError(data.error || 'خطایی در اعمال تغییرات پیش آمد.');
      }
    } catch (err) {
      setAiError('عدم اتصال به سرور هوش مصنوعی.');
    } finally {
      setIsAiLoading(false);
    }
  };

  // Trigger business suggestion generator
  const handleNicheSuggestion = async (nichePrompt: string, nicheId: string) => {
    setSelectedNiche(nicheId);
    setIsSuggestLoading(true);
    setSuggestedDesigns([]);
    
    try {
      const response = await fetch('/api/ai-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: nichePrompt })
      });

      const data = await response.json();
      if (data.success && data.suggestions) {
        setSuggestedDesigns(data.suggestions);
      } else {
        setAiError('خطایی در دریافت پیشنهادات هوش مصنوعی پیش آمد.');
      }
    } catch (err) {
      setAiError('عدم اتصال به سرور هوش مصنوعی.');
    } finally {
      setIsSuggestLoading(false);
    }
  };

  // Position Fine-Tuning Helpers
  const elementMap = {
    mainTitle: { xKey: 'mainTitleX', yKey: 'mainTitleY' },
    subtitle: { xKey: 'subtitleX', yKey: 'subtitleY' },
    description: { xKey: 'descriptionX', yKey: 'descriptionY' },
    button: { xKey: 'buttonX', yKey: 'buttonY' },
    product: { xKey: 'productX', yKey: 'productY' },
    brand: { xKey: 'brandX', yKey: 'brandY' },
  } as const;

  const getCurrentX = () => {
    const key = elementMap[selectedElement].xKey;
    return Number(config[key]) || 0;
  };

  const getCurrentY = () => {
    const key = elementMap[selectedElement].yKey;
    return Number(config[key]) || 0;
  };

  const updateCurrentCoord = (axis: 'x' | 'y', val: number) => {
    const key = axis === 'x' ? elementMap[selectedElement].xKey : elementMap[selectedElement].yKey;
    onChange({ [key]: val });
  };

  const handleMove = (direction: 'up' | 'down' | 'left' | 'right') => {
    const xVal = getCurrentX();
    const yVal = getCurrentY();
    
    let newX = xVal;
    let newY = yVal;
    
    if (direction === 'up') newY = Math.max(0, yVal - stepSize);
    if (direction === 'down') newY = Math.min(100, yVal + stepSize);
    if (direction === 'left') newX = Math.max(0, xVal - stepSize);
    if (direction === 'right') newX = Math.min(100, xVal + stepSize);
    
    updateCurrentCoord('x', newX);
    updateCurrentCoord('y', newY);
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl flex flex-col gap-6 relative overflow-hidden">
      
      {/* Decorative gradient glowing bar */}
      <div className="absolute top-0 inset-x-0 h-[3px] bg-indigo-600" />

      {/* Title Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Palette className="w-5 h-5 text-indigo-400" />
            تنظیمات طراحی کاور
          </h2>
          <p className="text-xs text-slate-400 mt-1">طراحی کاور جذاب و حرفه‌ای با ابزارهای هوشمند</p>
        </div>
        <button 
          onClick={onReset}
          className="text-xs text-slate-500 hover:text-red-400 border border-slate-800 hover:border-red-950 px-2.5 py-1.5 rounded-lg transition-colors"
        >
          بازنشانی به اولیه
        </button>
      </div>

      {/* Custom Tabs */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-1 p-1 bg-slate-950/80 rounded-lg border border-slate-800/60 text-[10px] md:text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('layout')}
          className={`py-2 px-0.5 rounded-md font-medium text-center transition-all ${activeTab === 'layout' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
        >
          پوسته
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('templates')}
          className={`py-2 px-0.5 rounded-md font-medium text-center transition-all flex items-center justify-center gap-0.5 ${activeTab === 'templates' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
        >
          <LayoutTemplate className="w-3 h-3 text-indigo-400" />
          قالب‌ها
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('images')}
          className={`py-2 px-0.5 rounded-md font-medium text-center transition-all ${activeTab === 'images' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
        >
          تصاویر
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('text')}
          className={`py-2 px-0.5 rounded-md font-medium text-center transition-all ${activeTab === 'text' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
        >
          متن
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('position')}
          className={`py-2 px-0.5 rounded-md font-medium text-center transition-all flex items-center justify-center gap-0.5 ${activeTab === 'position' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
        >
          موقعیت
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('ai')}
          className={`py-2 px-0.5 rounded-md font-medium text-center transition-all flex items-center justify-center gap-0.5 ${activeTab === 'ai' ? 'bg-indigo-600 text-white shadow-sm' : 'text-indigo-400 hover:text-indigo-200'}`}
        >
          هوشمند
        </button>
      </div>

      {/* TAB CONTENT: LAYOUT, BACKDROP & PATTERNS */}
      {activeTab === 'templates' && (
        <div className="flex flex-col gap-4 text-sm animate-fade-in">
          <div>
            <h3 className="text-slate-200 font-bold text-sm mb-1">قالب‌های چیدمان آماده</h3>
            <p className="text-xs text-slate-400 font-medium">یک قالب از پیش تعریف شده انتخاب کنید تا چیدمان و سبک فوراً اعمال شود.</p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {[
              {
                id: 'product-showcase',
                title: 'نمایش محصول ویژه (Product Showcase)',
                desc: 'طراحی راست‌چین متمرکز بر معرفی یک محصول خاص به همراه دکمه فراخوان و پس‌زمینه زاگرس.',
                config: {
                  theme: 'tech',
                  bgType: 'preset',
                  bgPreset: 'zagros-special',
                  bgPattern: 'dots',
                  mainTitle: 'کفش رانینگ نایک Air Max',
                  subtitle: 'پیشرفته‌ترین کتانی دویدن زاگرس',
                  description: 'تکنولوژی لایه‌گذاری فوم واکنش‌گرا برای نهایت راحتی در پیاده‌روی طولانی',
                  buttonText: 'خرید با ۵۰٪ تخفیف',
                  buttonShow: true,
                  buttonBgColor: '#e11d48',
                  buttonTextColor: '#ffffff',
                  productScale: 1.1,
                  productX: 25,
                  productY: 52,
                  mainTitleX: 78,
                  mainTitleY: 30,
                  subtitleX: 78,
                  subtitleY: 18,
                  buttonX: 78,
                  buttonY: 65,
                  descriptionX: 50,
                  descriptionY: 92,
                  textAlign: 'right',
                  noiseOpacity: 15,
                  vignette: true,
                }
              },
              {
                id: 'flash-sale',
                title: 'جشنواره تخفیف فوق‌العاده (Flash Sale)',
                desc: 'رنگ‌آمیزی پرانرژی آفتابی و تراز وسط‌چین پویا جهت جلب توجه حداکثری مشتریان.',
                config: {
                  theme: 'radiant',
                  bgType: 'preset',
                  bgPreset: 'sunny-gold',
                  bgPattern: 'radial',
                  mainTitle: 'جشنواره تخفیف شگفت‌انگیز',
                  subtitle: 'فقط به مدت ۲۴ ساعت!',
                  description: 'تا ۷۰٪ تخفیف استثنایی روی تمام محصولات منتخب به همراه ارسال سراسری رایگان',
                  buttonText: 'مشاهده محصولات شگفت‌انگیز',
                  buttonShow: true,
                  buttonBgColor: '#0f172a',
                  buttonTextColor: '#ffffff',
                  productScale: 1.0,
                  productX: 50,
                  productY: 55,
                  mainTitleX: 50,
                  mainTitleY: 25,
                  subtitleX: 50,
                  subtitleY: 14,
                  buttonX: 50,
                  buttonY: 76,
                  descriptionX: 50,
                  descriptionY: 92,
                  textAlign: 'center',
                  noiseOpacity: 10,
                  vignette: true,
                }
              },
              {
                id: 'new-arrival',
                title: 'معرفی محصول جدید (New Arrival)',
                desc: 'چیدمان بسیار تمیز و مینیمال با پس‌زمینه روشن، مناسب برای رونمایی از کلکسیون‌های جدید لوکس.',
                config: {
                  theme: 'minimal',
                  bgType: 'preset',
                  bgPreset: 'minimal-light',
                  bgPattern: 'none',
                  mainTitle: 'رونمایی از کالکشن جدید سال',
                  subtitle: 'سادگی در اوج خلاقیت و هنر',
                  description: 'تلفیقی بی‌نظیر از بهترین منسوجات ارگانیک و دوخت مدرن، طراحی شده برای خوش‌پوشان',
                  buttonText: 'کشف کلکسیون جدید',
                  buttonShow: true,
                  buttonBgColor: '#18181b',
                  buttonTextColor: '#ffffff',
                  productScale: 1.15,
                  productX: 30,
                  productY: 54,
                  mainTitleX: 78,
                  mainTitleY: 32,
                  subtitleX: 78,
                  subtitleY: 20,
                  buttonX: 78,
                  buttonY: 62,
                  descriptionX: 50,
                  descriptionY: 92,
                  textAlign: 'right',
                  noiseOpacity: 0,
                  vignette: false,
                }
              },
              {
                id: 'tech-modern',
                title: 'تکنولوژی و سرویس مدرن (Tech & Gadgets)',
                desc: 'طرح تیره و آینده‌نگرانه نئون ماتریس به همراه شبکه‌بندی مدرن، متناسب با گجت‌های هوشمند.',
                config: {
                  theme: 'tech',
                  bgType: 'preset',
                  bgPreset: 'neon-matrix',
                  bgPattern: 'grid',
                  mainTitle: 'هندزفری بی‌سیم نویز کنسلینگ',
                  subtitle: 'غرق در عمق صدای شفاف و سه‌بعدی',
                  description: 'نسخه جدید مجهز به بلوتوث ۵.۳، قابلیت مکالمه HD و باتری قدرتمند با بازدهی بالا',
                  buttonText: 'خرید آنلاین با گارانتی معتبر',
                  buttonShow: true,
                  buttonBgColor: '#10b981',
                  buttonTextColor: '#ffffff',
                  productScale: 1.05,
                  productX: 25,
                  productY: 52,
                  mainTitleX: 78,
                  mainTitleY: 30,
                  subtitleX: 78,
                  subtitleY: 18,
                  buttonX: 78,
                  buttonY: 65,
                  descriptionX: 50,
                  descriptionY: 92,
                  textAlign: 'right',
                  noiseOpacity: 15,
                  vignette: true,
                }
              },
              {
                id: 'zagros-default',
                title: 'پوسته پیش‌فرض زاگرس (Zagros Default)',
                desc: 'چیدمان رسمی و اولیه فلزیاب زاگرس با فیلدها و اطلاعات تماس از پیش تنظیم شده.',
                config: {
                  theme: 'tech',
                  bgType: 'preset',
                  bgPreset: 'zagros-special',
                  bgPattern: 'none',
                  mainTitle: 'فلزیاب مانتیکور شرکت ماینلب',
                  subtitle: 'فلزیاب زاگرس',
                  description: 'فلزیاب زاگرس ، بزرگترین وارد کننده دستگاه‌های اورجینال در خاورمیانه',
                  buttonText: '۰۹۳۷۰۴۶۹۲۱۲',
                  buttonShow: true,
                  buttonBgColor: '#e11d48',
                  buttonTextColor: '#ffffff',
                  productScale: 1.0,
                  productX: 28,
                  productY: 55,
                  mainTitleX: 88,
                  mainTitleY: 30,
                  subtitleX: 88,
                  subtitleY: 16,
                  buttonX: 18,
                  buttonY: 72,
                  descriptionX: 50,
                  descriptionY: 93,
                  textAlign: 'right',
                  noiseOpacity: 15,
                  vignette: true,
                }
              }
            ].map((tmpl) => {
              const isActive = config.bgPreset === tmpl.config.bgPreset && config.textAlign === tmpl.config.textAlign && config.mainTitle === tmpl.config.mainTitle;
              return (
                <button
                  key={tmpl.id}
                  type="button"
                  onClick={() => onChange(tmpl.config as any)}
                  className={`p-4 rounded-xl border text-right transition-all flex flex-col gap-2 ${isActive ? 'bg-indigo-600/10 border-indigo-500 text-white' : 'bg-slate-950/70 border-slate-800/80 text-slate-400 hover:text-white hover:border-slate-700'}`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="font-bold text-xs text-indigo-300">{tmpl.title}</span>
                    {isActive && (
                      <span className="bg-indigo-600 text-white text-[9px] px-2 py-0.5 rounded-full font-medium">
                        فعال
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{tmpl.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'layout' && (
        <div className="flex flex-col gap-5 text-sm animate-fade-in">
          
          {/* Preset Layouts Selector */}
          <div>
            <label className="text-slate-300 font-medium block mb-2.5">انتخاب تم کلی (Theme)</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.keys(PRESET_THEMES).map((themeKey) => {
                const themeData = PRESET_THEMES[themeKey];
                const isActive = config.theme === themeKey;
                return (
                  <button
                    key={themeKey}
                    onClick={() => onChange({ ...themeData, theme: themeKey as any })}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${isActive ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'}`}
                  >
                    <span className="text-xs font-semibold capitalize">{themeKey}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Background Type Toggle */}
          <div>
            <label className="text-slate-300 font-medium block mb-2.5">نوع پس‌زمینه (Background)</label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => onChange({ bgType: 'preset' })}
                className={`py-1.5 px-2 rounded-md ${config.bgType === 'preset' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}
              >
                پوسته آماده
              </button>
              <button
                onClick={() => onChange({ bgType: 'solid' })}
                className={`py-1.5 px-2 rounded-md ${config.bgType === 'solid' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}
              >
                رنگ ساده
              </button>
              <button
                onClick={() => onChange({ bgType: 'gradient' })}
                className={`py-1.5 px-2 rounded-md ${config.bgType === 'gradient' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}
              >
                رنگ گرادینت
              </button>
            </div>
          </div>

          {/* Background Color Pickers depending on BG Type */}
          {config.bgType === 'solid' && (
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400 text-xs">انتخاب رنگ پس‌زمینه:</span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={config.bgColor}
                  onChange={(e) => onChange({ bgColor: e.target.value })}
                  className="bg-slate-900 border border-slate-700 text-white text-xs px-2 py-1 rounded w-20 text-center font-mono"
                />
                <input
                  type="color"
                  value={config.bgColor}
                  onChange={(e) => onChange({ bgColor: e.target.value })}
                  className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                />
              </div>
            </div>
          )}

          {config.bgType === 'gradient' && (
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs">شروع گرادینت:</span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={config.bgGradientStart}
                    onChange={(e) => onChange({ bgGradientStart: e.target.value })}
                    className="bg-slate-900 border border-slate-700 text-white text-xs px-2 py-1 rounded w-20 text-center font-mono"
                  />
                  <input
                    type="color"
                    value={config.bgGradientStart}
                    onChange={(e) => onChange({ bgGradientStart: e.target.value })}
                    className="w-7 h-7 rounded cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs">پایان گرادینت:</span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={config.bgGradientEnd}
                    onChange={(e) => onChange({ bgGradientEnd: e.target.value })}
                    className="bg-slate-900 border border-slate-700 text-white text-xs px-2 py-1 rounded w-20 text-center font-mono"
                  />
                  <input
                    type="color"
                    value={config.bgGradientEnd}
                    onChange={(e) => onChange({ bgGradientEnd: e.target.value })}
                    className="w-7 h-7 rounded cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>زاویه گرادینت:</span>
                  <span className="font-mono">{config.bgGradientAngle}°</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={config.bgGradientAngle}
                  onChange={(e) => onChange({ bgGradientAngle: Number(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
              </div>
            </div>
          )}

          {config.bgType === 'preset' && (
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'zagros-special', name: 'پوسته ویژه زاگرس (طلایی و آبی)', style: 'from-[#18153d] to-[#080718] border-indigo-950 text-indigo-200' },
                { id: 'tech-dark', name: 'تکنولوژی تاریک', style: 'from-slate-950 to-indigo-950 border-slate-800' },
                { id: 'sunny-gold', name: 'آفتابی طلایی', style: 'from-amber-400 to-amber-600 border-amber-600' },
                { id: 'minimal-light', name: 'سفید ساده', style: 'from-slate-50 to-slate-200 text-slate-900 border-slate-300' },
                { id: 'violet-dusk', name: 'غروب بنفش', style: 'from-purple-950 to-indigo-950 border-purple-950' },
                { id: 'neon-matrix', name: 'ماتریکس نئون', style: 'from-slate-950 to-emerald-950 border-emerald-900' },
                { id: 'rose-sweet', name: 'صورتی ملایم', style: 'from-pink-50 to-pink-100 text-pink-900 border-pink-200' },
              ].map((preset) => {
                const isActive = config.bgPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => onChange({ bgPreset: preset.id as any })}
                    className={`p-2.5 rounded-xl border text-right font-medium text-xs flex flex-col justify-between h-14 bg-gradient-to-br ${preset.style} transition-all ${isActive ? 'ring-2 ring-indigo-500 scale-[1.02]' : 'opacity-85 hover:opacity-100'}`}
                  >
                    <span>{preset.name}</span>
                    <span className="text-[9px] uppercase font-mono tracking-widest">{preset.id}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Background Patterns */}
          <div>
            <label className="text-slate-300 font-medium block mb-2.5">پترن پس‌زمینه (Background Pattern)</label>
            <div className="grid grid-cols-5 gap-1.5">
              {[
                { id: 'none', label: 'بدون طرح' },
                { id: 'noise', label: 'نویز' },
                { id: 'grid', label: 'شطرنجی' },
                { id: 'dots', label: 'نقطه‌ای' },
                { id: 'radial', label: 'هاله‌ای' },
              ].map((pattern) => {
                const isActive = config.bgPattern === pattern.id;
                return (
                  <button
                    key={pattern.id}
                    onClick={() => onChange({ bgPattern: pattern.id as any })}
                    className={`py-2 px-1 rounded-lg border text-center text-xs font-medium transition-all ${isActive ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'}`}
                  >
                    {pattern.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visual Effects and Vignette */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-4">
            <h3 className="text-slate-300 text-xs font-semibold flex items-center gap-1.5">
              <Grid className="w-4 h-4 text-purple-400" /> افکت‌های بصری (Visual Effects)
            </h3>

            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>شدت نویز پس‌زمینه:</span>
                <span className="font-mono">{config.noiseOpacity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="60"
                value={config.noiseOpacity}
                onChange={(e) => onChange({ noiseOpacity: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </div>

            <div className="flex items-center justify-between border-t border-slate-800/60 pt-3">
              <span className="text-slate-400 text-xs">تاریکی گوشه‌ها (Vignette):</span>
              <button
                onClick={() => onChange({ vignette: !config.vignette })}
                className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out flex ${config.vignette ? 'bg-indigo-600 justify-end' : 'bg-slate-800 justify-start'}`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
              </button>
            </div>
          </div>

          {/* Canvas Size inputs */}
          <div className="grid grid-cols-2 gap-3 border-t border-slate-800 pt-4">
            <div>
              <label className="text-slate-400 text-xs block mb-1">عرض تصویر (Width px)</label>
              <input
                type="number"
                value={config.width}
                onChange={(e) => onChange({ width: Math.max(300, Number(e.target.value)) })}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 w-full text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="text-slate-400 text-xs block mb-1">ارتفاع تصویر (Height px)</label>
              <input
                type="number"
                value={config.height}
                onChange={(e) => onChange({ height: Math.max(200, Number(e.target.value)) })}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 w-full text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>
          </div>

        </div>
      )}

      {/* TAB CONTENT: PRODUCT IMAGE & LOGO */}
      {activeTab === 'images' && (
        <div className="flex flex-col gap-5 text-sm animate-fade-in">
          
          {/* Product Image Upload Section */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
            <label className="text-slate-300 font-medium flex items-center gap-1.5 mb-3">
              <ImageIcon className="w-4 h-4 text-emerald-400" /> تصویر محصول اصلی (Product)
            </label>
            
            <div className="flex items-center gap-3">
              <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-500/5 rounded-xl py-4 cursor-pointer transition-all">
                <Upload className="w-5 h-5 text-slate-400 mb-1" />
                <span className="text-xs text-slate-300 font-medium">آپلود عکس محصول</span>
                <span className="text-[10px] text-slate-500 mt-0.5">PNG شفاف پیشنهاد می‌شود</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'productImageUrl')}
                  className="hidden"
                />
              </label>
            </div>

            {/* Product scale and shadow adjustments */}
            <div className="mt-4 pt-4 border-t border-slate-800/60 flex flex-col gap-4">
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>اندازه محصول:</span>
                  <span className="font-mono">{Math.round(config.productScale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.3"
                  max="2.5"
                  step="0.05"
                  value={config.productScale}
                  onChange={(e) => onChange({ productScale: Number(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>تیرگی سایه محصول:</span>
                  <span className="font-mono">{Math.round(config.productShadowOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={config.productShadowOpacity}
                  onChange={(e) => onChange({ productShadowOpacity: Number(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>محو شدگی سایه:</span>
                  <span className="font-mono">{config.productShadowBlur}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="80"
                  value={config.productShadowBlur}
                  onChange={(e) => onChange({ productShadowBlur: Number(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
              </div>
            </div>

            {/* Background Removal Tool */}
            <div className="mt-4 pt-4 border-t border-slate-800/60">
              <div className="flex items-center justify-between mb-3">
                <span className="text-slate-300 text-xs font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> حذف هوشمند پس‌زمینه عکس:
                </span>
                <button
                  onClick={() => onChange({ productRemoveBg: !config.productRemoveBg })}
                  className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out flex ${config.productRemoveBg ? 'bg-indigo-600 justify-end' : 'bg-slate-800 justify-start'}`}
                >
                  <span className="w-4 h-4 rounded-full bg-white shadow-sm pointer-events-none" />
                </button>
              </div>

              {config.productRemoveBg && (
                <div className="flex flex-col gap-3.5 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 mt-2 animate-fade-in">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">انتخاب رنگ پس‌زمینه برای حذف:</label>
                    <div className="grid grid-cols-4 gap-1">
                      {[
                        { color: '#ffffff', label: 'سفید' },
                        { color: '#000000', label: 'مشکی' },
                        { color: '#f3f4f6', label: 'خاکستری' },
                        { color: 'custom', label: 'سفارشی' }
                      ].map((preset) => {
                        const isSelected = preset.color === 'custom' 
                          ? !['#ffffff', '#000000', '#f3f4f6'].includes(config.productRemoveBgColor)
                          : config.productRemoveBgColor === preset.color;
                        return (
                          <button
                            key={preset.color}
                            onClick={() => {
                              if (preset.color !== 'custom') {
                                onChange({ productRemoveBgColor: preset.color });
                              } else {
                                onChange({ productRemoveBgColor: '#e0e0e0' }); // custom starter color
                              }
                            }}
                            className={`py-1 px-1.5 rounded text-[11px] text-center border transition-all ${isSelected ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'}`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                    
                    {/* Color Input for custom color */}
                    {!['#ffffff', '#000000', '#f3f4f6'].includes(config.productRemoveBgColor) && (
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="color"
                          value={config.productRemoveBgColor}
                          onChange={(e) => onChange({ productRemoveBgColor: e.target.value })}
                          className="w-7 h-7 rounded border border-slate-700 bg-transparent cursor-pointer"
                        />
                        <input
                          type="text"
                          value={config.productRemoveBgColor}
                          onChange={(e) => onChange({ productRemoveBgColor: e.target.value })}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-md px-2 py-0.5 text-xs text-white font-mono"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>میزان حساسیت حذف (Tolerance):</span>
                      <span className="font-mono">{config.productRemoveBgTolerance}</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="150"
                      value={config.productRemoveBgTolerance}
                      onChange={(e) => onChange({ productRemoveBgTolerance: Number(e.target.value) })}
                      className="w-full accent-indigo-500"
                    />
                    <span className="text-[10px] text-slate-500 block mt-0.5">عدد بزرگتر رنگ‌های بیشتری را حذف می‌کند.</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Brand Logo Upload Section */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
            <div className="flex justify-between items-center mb-3">
              <label className="text-slate-300 font-medium flex items-center gap-1.5">
                <Check className="w-4 h-4 text-blue-400" /> لوگوی برند (Brand Logo)
              </label>
              <button
                onClick={() => onChange({ brandShow: !config.brandShow })}
                className="text-xs flex items-center gap-1 text-slate-400 hover:text-white"
              >
                {config.brandShow ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {config.brandShow ? 'فعال' : 'غیرفعال'}
              </button>
            </div>

            {config.brandShow && (
              <div className="flex flex-col gap-4 animate-fade-in">
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-500/5 rounded-xl py-3 cursor-pointer transition-all">
                  <Upload className="w-4 h-4 text-slate-400 mb-1" />
                  <span className="text-xs text-slate-300">آپلود لوگوی کسب و کار</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'brandLogoUrl')}
                    className="hidden"
                  />
                </label>

                <div>
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>اندازه لوگو:</span>
                    <span className="font-mono">{Math.round(config.brandScale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="1.8"
                    step="0.05"
                    value={config.brandScale}
                    onChange={(e) => onChange({ brandScale: Number(e.target.value) })}
                    className="w-full accent-indigo-500"
                  />
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB CONTENT: METRIC TEXT & FONTS & BUTTONS */}
      {activeTab === 'text' && (
        <div className="flex flex-col gap-5 text-sm animate-fade-in">
          
          {/* Text Alignment */}
          <div>
            <label className="text-slate-300 font-medium block mb-2">چینش متون (Text Alignment)</label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => onChange({ textAlign: 'right' })}
                className={`py-2 rounded flex justify-center items-center gap-1 ${config.textAlign === 'right' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <AlignRight className="w-4 h-4" /> راست‌چین
              </button>
              <button
                onClick={() => onChange({ textAlign: 'center' })}
                className={`py-2 rounded flex justify-center items-center gap-1 ${config.textAlign === 'center' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <AlignCenter className="w-4 h-4" /> وسط‌چین
              </button>
              <button
                onClick={() => onChange({ textAlign: 'left' })}
                className={`py-2 rounded flex justify-center items-center gap-1 ${config.textAlign === 'left' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <AlignLeft className="w-4 h-4" /> چپ‌چین
              </button>
            </div>
          </div>

          {/* Main Title inputs */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex flex-col gap-3">
            <span className="text-slate-300 font-semibold text-xs">تیتر اصلی کاور (Main Title)</span>
            <input
              type="text"
              value={config.mainTitle}
              onChange={(e) => onChange({ mainTitle: e.target.value })}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 w-full text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="مثلا: کتانی اورجینال نایک"
            />
            
            <div className="grid grid-cols-2 gap-2 mt-1">
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>اندازه فونت:</span>
                  <span className="font-mono">{config.mainTitleSize}px</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={config.mainTitleSize}
                  onChange={(e) => onChange({ mainTitleSize: Number(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-400 mb-1.5">رنگ تیتر:</span>
                <input
                  type="color"
                  value={config.mainTitleColor}
                  onChange={(e) => onChange({ mainTitleColor: e.target.value })}
                  className="w-full h-8 rounded border-0 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-800 pt-2 mt-1">
              <span className="text-slate-400 text-xs">دور خط تیتر (Stroke/Outline):</span>
              <button
                onClick={() => onChange({ mainTitleStroke: !config.mainTitleStroke })}
                className={`w-10 h-5 rounded-full p-0.5 transition-colors duration-200 flex ${config.mainTitleStroke ? 'bg-indigo-600 justify-end' : 'bg-slate-800 justify-start'}`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
              </button>
            </div>
          </div>

          {/* Subtitle / Top text inputs */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex flex-col gap-3">
            <span className="text-slate-300 font-semibold text-xs">متن بالا / دسته‌بندی (Subtitle)</span>
            <input
              type="text"
              value={config.subtitle}
              onChange={(e) => onChange({ subtitle: e.target.value })}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 w-full text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="مثلا: مجموعه جدید بهاره"
            />
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>اندازه فونت:</span>
                  <span className="font-mono">{config.subtitleSize}px</span>
                </div>
                <input
                  type="range"
                  min="12"
                  max="40"
                  value={config.subtitleSize}
                  onChange={(e) => onChange({ subtitleSize: Number(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-400 mb-1.5">رنگ متن:</span>
                <input
                  type="color"
                  value={config.subtitleColor}
                  onChange={(e) => onChange({ subtitleColor: e.target.value })}
                  className="w-full h-8 rounded border-0 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Title Shadow Controls */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-3">
            <span className="text-slate-300 font-semibold text-xs">سایه تیتر (Title Drop Shadow)</span>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>وضوح سایه:</span>
                  <span className="font-mono">{Math.round(config.titleShadowOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={config.titleShadowOpacity}
                  onChange={(e) => onChange({ titleShadowOpacity: Number(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>محو شدگی:</span>
                  <span className="font-mono">{config.titleShadowBlur}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  value={config.titleShadowBlur}
                  onChange={(e) => onChange({ titleShadowBlur: Number(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Description inputs */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex flex-col gap-3">
            <span className="text-slate-300 font-semibold text-xs">توضیحات کوتاه / فوتر (Description)</span>
            <textarea
              value={config.description}
              onChange={(e) => onChange({ description: e.target.value })}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 w-full text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 h-16 resize-none"
              placeholder="مثلا: فروشگاه بزرگ کفش ورزشی به همراه گارانتی اصالت کالا و تعویض بی‌قید و شرط"
            />
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>اندازه فونت:</span>
                  <span className="font-mono">{config.descriptionSize}px</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="30"
                  value={config.descriptionSize}
                  onChange={(e) => onChange({ descriptionSize: Number(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-400 mb-1.5">رنگ متن:</span>
                <input
                  type="color"
                  value={config.descriptionColor}
                  onChange={(e) => onChange({ descriptionColor: e.target.value })}
                  className="w-full h-8 rounded border-0 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Button / Call To Action Inputs */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex flex-col gap-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-slate-300 font-semibold text-xs">دکمه تماس یا لینک (CTA Button)</span>
              <button
                onClick={() => onChange({ buttonShow: !config.buttonShow })}
                className="text-xs flex items-center gap-1 text-slate-400 hover:text-white"
              >
                {config.buttonShow ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {config.buttonShow ? 'نمایش' : 'مخفی'}
              </button>
            </div>

            {config.buttonShow && (
              <div className="flex flex-col gap-3 animate-fade-in">
                <input
                  type="text"
                  value={config.buttonText}
                  onChange={(e) => onChange({ buttonText: e.target.value })}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 w-full text-white text-sm focus:outline-none"
                  placeholder="مثلا: سفارش تلفنی: 0912..."
                />

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-1">
                    <span className="text-[11px] text-slate-400 block mb-1 text-center">اندازه فونت</span>
                    <input
                      type="number"
                      value={config.buttonSize}
                      onChange={(e) => onChange({ buttonSize: Math.max(8, Number(e.target.value)) })}
                      className="bg-slate-900 border border-slate-700 text-white text-xs px-2 py-1 rounded w-full text-center font-mono"
                    />
                  </div>
                  
                  <div className="col-span-1">
                    <span className="text-[11px] text-slate-400 block mb-1 text-center">رنگ دکمه</span>
                    <input
                      type="color"
                      value={config.buttonBgColor}
                      onChange={(e) => onChange({ buttonBgColor: e.target.value })}
                      className="w-full h-7 rounded cursor-pointer"
                    />
                  </div>

                  <div className="col-span-1">
                    <span className="text-[11px] text-slate-400 block mb-1 text-center">رنگ متن دکمه</span>
                    <input
                      type="color"
                      value={config.buttonTextColor}
                      onChange={(e) => onChange({ buttonTextColor: e.target.value })}
                      className="w-full h-7 rounded cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB CONTENT: ADVANCED AI ASSISTED EDITING */}
      {activeTab === 'ai' && (
        <div className="flex flex-col gap-6 text-sm animate-fade-in">
          
          {/* Section 1: Dynamic Niche-Based Suggestions */}
          <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-800">
            <h3 className="text-slate-300 font-semibold text-xs flex items-center gap-1.5 mb-3">
              <Sparkles className="w-4 h-4 text-purple-400" />
              پیشنهادات طلایی هوش مصنوعی بر اساس صنف شما
            </h3>
            <p className="text-[11px] text-slate-500 mb-4 leading-relaxed">
              کسب و کار خود را انتخاب کنید تا هوش مصنوعی ۳ ایده طرح کاور فوق‌العاده با رنگ، متن و قالب مرتبط پیشنهاد دهد.
            </p>

            <div className="flex flex-wrap gap-2 mb-4">
              {CATEGORY_TEMPLATES.map((niche) => {
                const isSelected = selectedNiche === niche.id;
                return (
                  <button
                    key={niche.id}
                    onClick={() => handleNicheSuggestion(niche.prompt, niche.id)}
                    disabled={isSuggestLoading}
                    className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${isSelected ? 'bg-purple-600 text-white shadow-md' : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'}`}
                  >
                    {niche.name}
                  </button>
                );
              })}
            </div>

            {/* Suggestions Render Loader */}
            {isSuggestLoading && (
              <div className="flex flex-col items-center justify-center py-6 gap-2 text-xs text-purple-400 bg-slate-950/80 rounded-xl border border-slate-800/80">
                <Sparkles className="w-5 h-5 animate-spin" />
                <span>هوش مصنوعی در حال خلق کردن طرح‌های شگفت‌انگیز...</span>
              </div>
            )}

            {/* Display suggestion cards */}
            {!isSuggestLoading && suggestedDesigns.length > 0 && (
              <div className="flex flex-col gap-3 mt-4 animate-fade-in">
                {suggestedDesigns.map((suggestion, idx) => (
                  <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-col gap-2.5 hover:border-purple-500/40 transition-colors">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-white flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-purple-400" />
                        {suggestion.title}
                      </h4>
                      <button
                        onClick={() => {
                          // Keep existing images but load generated layout, colors and text
                          onChange({
                            ...suggestion.config,
                            productImageUrl: config.productImageUrl,
                            brandLogoUrl: config.brandLogoUrl,
                          });
                        }}
                        className="text-[10px] bg-purple-600 hover:bg-purple-700 text-white px-2.5 py-1 rounded font-bold transition-all"
                      >
                        اعمال این طرح
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{suggestion.explanation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 2: Conversational Natural Language UI Editor */}
          <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 flex flex-col gap-3">
            <h3 className="text-slate-300 font-semibold text-xs flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-indigo-400" />
              ویرایش با گفتار صوتی یا متنی
            </h3>
            <p className="text-[11px] text-slate-500 leading-relaxed mb-1">
              هر چه می‌خواهید بگویید تا هوش مصنوعی کل کاور را برایتان تغییر دهد.
            </p>

            <textarea
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              disabled={isAiLoading}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 w-full text-white text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 h-24 resize-none leading-relaxed"
              placeholder='مثلا: "تیتر اصلی رو قرمز تیره کن، تم رو بزار رو طلایی، سایز دکمه رو بزرگتر کن و متنش رو بزار: ثبت نام مستقیم"'
            />

            {aiError && (
              <div className="flex items-center gap-1.5 text-xs text-red-400 bg-red-950/20 border border-red-900/40 px-3 py-2 rounded-xl">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{aiError}</span>
              </div>
            )}

            <button
              onClick={handleAiEditSubmit}
              disabled={isAiLoading || !aiPrompt.trim()}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              {isAiLoading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>در حال بازآفرینی با هوش مصنوعی...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>اعمال ویرایش هوشمند</span>
                </>
              )}
            </button>
          </div>

        </div>
      )}

      {/* TAB CONTENT: PRECISION POSITIONING */}
      {activeTab === 'position' && (
        <div className="flex flex-col gap-5 text-sm animate-fade-in">
          
          <div>
            <label className="text-slate-300 font-medium block mb-2">انتخاب عنصر برای جابجایی:</label>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800">
              {[
                { id: 'mainTitle', name: 'عنوان اصلی' },
                { id: 'subtitle', name: 'زیرعنوان' },
                { id: 'description', name: 'توضیحات (پایین)' },
                { id: 'button', name: 'دکمه تماس' },
                { id: 'product', name: 'تصویر محصول' },
                { id: 'brand', name: 'لوگوی برند' }
              ].map((item) => {
                const isSelected = selectedElement === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedElement(item.id as any)}
                    className={`py-2 px-1.5 rounded-lg text-xs font-semibold text-center transition-all ${isSelected ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* D-Pad controls block */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex flex-col items-center gap-4">
            <span className="text-slate-300 font-semibold text-xs self-start">دکمه‌های جابجایی جهت‌دار (بالا، پایین، چپ، راست):</span>
            
            {/* D-Pad layout */}
            <div className="grid grid-cols-3 gap-2 w-36 h-36">
              {/* Row 1 */}
              <div />
              <button
                onClick={() => handleMove('up')}
                className="bg-slate-800 hover:bg-indigo-600 text-white font-bold rounded-xl flex items-center justify-center border border-slate-700 hover:border-indigo-500 active:scale-95 transition-all shadow-md text-lg"
                title="حرکت به بالا"
              >
                ▲
              </button>
              <div />

              {/* Row 2 */}
              <button
                onClick={() => handleMove('left')}
                className="bg-slate-800 hover:bg-indigo-600 text-white font-bold rounded-xl flex items-center justify-center border border-slate-700 hover:border-indigo-500 active:scale-95 transition-all shadow-md text-lg"
                title="حرکت به چپ"
              >
                ◀
              </button>
              <div className="bg-slate-900 rounded-xl flex flex-col items-center justify-center border border-slate-800 font-mono text-[11px] text-slate-400 select-none">
                <span>{stepSize}%</span>
                <span className="text-[9px] text-slate-600">گام</span>
              </div>
              <button
                onClick={() => handleMove('right')}
                className="bg-slate-800 hover:bg-indigo-600 text-white font-bold rounded-xl flex items-center justify-center border border-slate-700 hover:border-indigo-500 active:scale-95 transition-all shadow-md text-lg"
                title="حرکت به راست"
              >
                ▶
              </button>

              {/* Row 3 */}
              <div />
              <button
                onClick={() => handleMove('down')}
                className="bg-slate-800 hover:bg-indigo-600 text-white font-bold rounded-xl flex items-center justify-center border border-slate-700 hover:border-indigo-500 active:scale-95 transition-all shadow-md text-lg"
                title="حرکت به پایین"
              >
                ▼
              </button>
              <div />
            </div>

            {/* Step Size selection */}
            <div className="w-full">
              <label className="text-[11px] text-slate-400 block mb-1.5">میزان جابجایی با هر کلیک (گام حرکت):</label>
              <div className="grid grid-cols-3 gap-1 p-0.5 bg-slate-900 rounded-lg border border-slate-800 text-xs text-center">
                {[1, 5, 10].map((step) => {
                  const isCurrent = stepSize === step;
                  return (
                    <button
                      key={step}
                      onClick={() => setStepSize(step)}
                      className={`py-1 rounded-md font-mono ${isCurrent ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      {step}%
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Coordinate Sliders */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex flex-col gap-4">
            <span className="text-slate-300 font-semibold text-xs">تنظیم دستی مختصات دقیق (درصد):</span>
            
            {/* Coordinate X Slider */}
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>موقعیت افقی (X):</span>
                <span className="font-mono text-indigo-400 font-semibold">{getCurrentX()}%</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={getCurrentX()}
                  onChange={(e) => updateCurrentCoord('x', Number(e.target.value))}
                  className="flex-1 accent-indigo-500"
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={getCurrentX()}
                  onChange={(e) => updateCurrentCoord('x', Math.min(100, Math.max(0, Number(e.target.value))))}
                  className="w-12 bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 text-center text-xs font-mono text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Coordinate Y Slider */}
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>موقعیت عمودی (Y):</span>
                <span className="font-mono text-indigo-400 font-semibold">{getCurrentY()}%</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={getCurrentY()}
                  onChange={(e) => updateCurrentCoord('y', Number(e.target.value))}
                  className="flex-1 accent-indigo-500"
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={getCurrentY()}
                  onChange={(e) => updateCurrentCoord('y', Math.min(100, Math.max(0, Number(e.target.value))))}
                  className="w-12 bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 text-center text-xs font-mono text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Quick Align Presets */}
            <div className="border-t border-slate-800/60 pt-3">
              <span className="text-[11px] text-slate-400 block mb-2">ترازهای سریع موقعیت:</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* Horizontal Quick Align */}
                <div className="flex flex-col gap-1 bg-slate-900/40 p-2 rounded-lg border border-slate-800/40">
                  <span className="text-[10px] text-slate-500 block">تراز افقی:</span>
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      onClick={() => updateCurrentCoord('x', 15)}
                      className="py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-[10px] text-center"
                    >
                      راست‌چین
                    </button>
                    <button
                      onClick={() => updateCurrentCoord('x', 50)}
                      className="py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-[10px] text-center"
                    >
                      وسط
                    </button>
                    <button
                      onClick={() => updateCurrentCoord('x', 85)}
                      className="py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-[10px] text-center"
                    >
                      چپ‌چین
                    </button>
                  </div>
                </div>

                {/* Vertical Quick Align */}
                <div className="flex flex-col gap-1 bg-slate-900/40 p-2 rounded-lg border border-slate-800/40">
                  <span className="text-[10px] text-slate-500 block">تراز عمودی:</span>
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      onClick={() => updateCurrentCoord('y', 15)}
                      className="py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-[10px] text-center"
                    >
                      بالا
                    </button>
                    <button
                      onClick={() => updateCurrentCoord('y', 50)}
                      className="py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-[10px] text-center"
                    >
                      وسط
                    </button>
                    <button
                      onClick={() => updateCurrentCoord('y', 85)}
                      className="py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-[10px] text-center"
                    >
                      پایین
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Help block inside editor */}
      <div className="bg-slate-950/30 border border-slate-800/50 rounded-2xl p-4 text-[11px] text-slate-500 leading-relaxed flex gap-2">
        <HelpCircle className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
        <div className="flex flex-col gap-0.5">
          <span className="font-semibold text-slate-400">راهنمای ویرایشگر هوشمند:</span>
          <span>شما می‌توانید به صورت دستی تمام رنگ‌ها، اندازه‌ها، فیلدها و افکت‌ها را تنظیم کنید، و یا در بخش «ویرایش هوشمند» مستقیماً دستور متنی بنویسید تا هوش مصنوعی آن را تفسیر کند.</span>
        </div>
      </div>

    </div>
  );
}
