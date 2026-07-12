export interface CoverConfig {
  theme: 'tech' | 'radiant' | 'minimal' | 'custom';
  width: number;
  height: number;
  
  // Texts
  mainTitle: string;
  mainTitleSize: number;
  mainTitleColor: string;
  mainTitleStroke: boolean;
  
  subtitle: string;
  subtitleSize: number;
  subtitleColor: string;
  
  description: string;
  descriptionSize: number;
  descriptionColor: string;
  
  buttonText: string;
  buttonSize: number;
  buttonBgColor: string;
  buttonTextColor: string;
  buttonShow: boolean;

  // Layout & Alignment
  textAlign: 'left' | 'center' | 'right';
  
  // Background
  bgType: 'solid' | 'gradient' | 'preset';
  bgColor: string; // Used for solid background
  bgGradientStart: string; // Used for gradient
  bgGradientEnd: string;   // Used for gradient
  bgGradientAngle: number; // Used for gradient direction
  bgPreset: 'tech-dark' | 'sunny-gold' | 'minimal-light' | 'violet-dusk' | 'neon-matrix' | 'rose-sweet' | 'zagros-special';
  bgPattern: 'none' | 'noise' | 'grid' | 'dots' | 'radial';
  
  // Product Image & Scale
  productImageUrl: string; // base64 or placeholder URL
  productScale: number;
  productX: number; // percentage or offset
  productY: number; // percentage or offset
  productShadowBlur: number;
  productShadowOpacity: number;
  
  // Brand Logo
  brandLogoUrl: string; // base64 or placeholder URL
  brandScale: number;
  brandX: number;
  brandY: number;
  brandShow: boolean;
  
  // General Effects
  noiseOpacity: number; // background noise
  vignette: boolean;

  // Title Shadow
  titleShadowColor: string;
  titleShadowOpacity: number;
  titleShadowBlur: number;
  titleShadowX: number;
  titleShadowY: number;

  // Draggable Text Coordinates (Percentages 0-100)
  mainTitleX: number;
  mainTitleY: number;
  subtitleX: number;
  subtitleY: number;
  descriptionX: number;
  descriptionY: number;
  buttonX: number;
  buttonY: number;

  // Product Background Removal
  productRemoveBg: boolean;
  productRemoveBgColor: string;
  productRemoveBgTolerance: number;
}

export const PRESET_THEMES: Record<string, Partial<CoverConfig>> = {
  tech: {
    theme: 'tech',
    bgType: 'preset',
    bgPreset: 'tech-dark',
    bgPattern: 'grid',
    bgColor: '#0a0a16',
    mainTitleColor: '#ffffff',
    subtitleColor: '#60a5fa',
    descriptionColor: '#94a3b8',
    buttonBgColor: '#2563eb',
    buttonTextColor: '#ffffff',
    noiseOpacity: 15,
    vignette: true,
  },
  radiant: {
    theme: 'radiant',
    bgType: 'preset',
    bgPreset: 'sunny-gold',
    bgPattern: 'dots',
    bgColor: '#f59e0b',
    mainTitleColor: '#1e293b',
    subtitleColor: '#b45309',
    descriptionColor: '#475569',
    buttonBgColor: '#0f172a',
    buttonTextColor: '#ffffff',
    noiseOpacity: 10,
    vignette: false,
  },
  minimal: {
    theme: 'minimal',
    bgType: 'preset',
    bgPreset: 'minimal-light',
    bgPattern: 'none',
    bgColor: '#fafafa',
    mainTitleColor: '#18181b',
    subtitleColor: '#71717a',
    descriptionColor: '#52525b',
    buttonBgColor: '#18181b',
    buttonTextColor: '#ffffff',
    noiseOpacity: 0,
    vignette: false,
  },
};
