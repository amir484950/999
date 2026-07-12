import { CoverConfig } from './types';

// Let's create beautiful default asset placeholders
// High-quality transparent PNG style SVG/base64 inline elements for a shoe and a logo so they look stunning on first load.
export const DEFAULT_PRODUCT_SHOE = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 300" width="100%"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23ff5e62"/><stop offset="100%" stop-color="%23ff9966"/></linearGradient></defs><path d="M 50,180 Q 150,80 250,150 T 450,120 Q 420,240 280,240 T 50,180" fill="url(%23g)" stroke="%23fff" stroke-width="4"/><path d="M 280,110 Q 330,80 380,100" fill="none" stroke="%23fff" stroke-dasharray="5,5" stroke-width="3"/><circle cx="120" cy="160" r="15" fill="%23fff" opacity="0.8"/><circle cx="380" cy="130" r="10" fill="%23fff" opacity="0.6"/><path d="M 180,175 Q 240,140 320,185" fill="none" stroke="%23fff" stroke-width="4"/></svg>';

export const DEFAULT_LOGO = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%"><circle cx="50" cy="50" r="40" fill="none" stroke="%23ffffff" stroke-width="6"/><polygon points="40,35 70,50 40,65" fill="%23ffffff"/></svg>';

export const DEFAULT_COVER_CONFIG: CoverConfig = {
  theme: 'tech',
  width: 450,
  height: 350,
  
  // Texts
  mainTitle: 'فلزیاب مانتیکور شرکت ماینلب',
  mainTitleSize: 22,
  mainTitleColor: '#ffffff',
  mainTitleStroke: false,
  
  subtitle: 'فلزیاب زاگرس',
  subtitleSize: 14,
  subtitleColor: '#e2e8f0',
  
  description: 'فلزیاب زاگرس ، بزرگترین وارد کننده دستگاه‌های اورجینال در خاورمیانه',
  descriptionSize: 10,
  descriptionColor: '#1e293b',
  
  buttonText: '۰۹۳۷۰۴۶۹۲۱۲',
  buttonSize: 12,
  buttonBgColor: '#e11d48',
  buttonTextColor: '#ffffff',
  buttonShow: true,

  // Layout & Alignment
  textAlign: 'right',
  
  // Background
  bgType: 'preset',
  bgColor: '#0a0a16',
  bgGradientStart: '#1e3a8a',
  bgGradientEnd: '#0f172a',
  bgGradientAngle: 135,
  bgPreset: 'zagros-special',
  bgPattern: 'none',
  
  // Product Image & Scale
  productImageUrl: DEFAULT_PRODUCT_SHOE,
  productScale: 1.0,
  productX: 28, // Percent from left
  productY: 55, // Percent from top
  productShadowBlur: 25,
  productShadowOpacity: 0.6,
  
  // Brand Logo
  brandLogoUrl: DEFAULT_LOGO,
  brandScale: 0.6,
  brandX: 12, // Percent from left
  brandY: 15, // Percent from top
  brandShow: true,
  
  // General Effects
  noiseOpacity: 15,
  vignette: true,

  // Title Shadow
  titleShadowColor: '#000000',
  titleShadowOpacity: 0.5,
  titleShadowBlur: 10,
  titleShadowX: 2,
  titleShadowY: 2,

  // Draggable Text Coordinates (Percentages 0-100)
  mainTitleX: 88,
  mainTitleY: 30,
  subtitleX: 88,
  subtitleY: 16,
  descriptionX: 50,
  descriptionY: 93,
  buttonX: 18,
  buttonY: 72,

  // Product Background Removal
  productRemoveBg: false,
  productRemoveBgColor: '#ffffff',
  productRemoveBgTolerance: 40,
};

export const CATEGORY_TEMPLATES = [
  {
    id: 'shoes',
    name: 'کفش و پوشاک ورزشی',
    icon: 'Shirt',
    prompt: 'سایت فروش کفش و کتانی ورزشی اورجینال، رنگ‌های پرانرژی قرمز و مشکی، متن مناسب تبلیغاتی',
  },
  {
    id: 'mobile',
    name: 'موبایل و گجت',
    icon: 'Smartphone',
    prompt: 'فروشگاه لوازم دیجیتال و موبایل، تم تکنولوژی مدرن و آینده‌نگرانه با رنگ‌های سرمه‌ای و آبی نئون',
  },
  {
    id: 'food',
    name: 'رستوران و فست فود',
    icon: 'Utensils',
    prompt: 'فست‌فود و پیتزا، رنگ‌های اشتها‌آور زرد و نارنجی، تیتر جذاب برای تخفیف ویژه آخر هفته',
  },
  {
    id: 'education',
    name: 'آموزشی و کنکور',
    icon: 'GraduationCap',
    prompt: 'برگزاری دوره‌های آموزشی و کنکور، تم رسمی و باوقار، رنگ‌های سرمه‌ای، سفید و طلایی، دکمه ثبت نام',
  },
  {
    id: 'realestate',
    name: 'املاک و مسکن',
    icon: 'Home',
    prompt: 'مشاور املاک لوکس، تم شیک طلایی و مشکی مینیمال، فونت‌های عریض و با ابهت',
  },
];
