import React, { useRef, useState, useEffect } from 'react';
import { CoverConfig } from '../types';
import { Sparkles, Move, ZoomIn, Check, AlertCircle, X, Gauge, FileImage } from 'lucide-react';

function removeImageBackground(img: HTMLImageElement, removeBg: boolean, colorHex: string, tolerance: number): HTMLCanvasElement | HTMLImageElement {
  if (!removeBg) return img;
  
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return img;
  
  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  
  // Parse target color
  const hex = colorHex.replace('#', '');
  const rTarget = parseInt(hex.substring(0, 2), 16) || 255;
  const gTarget = parseInt(hex.substring(2, 4), 16) || 255;
  const bTarget = parseInt(hex.substring(4, 6), 16) || 255;
  
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i+1];
    const b = data[i+2];
    
    // Euclidean distance in RGB color space
    const diff = Math.sqrt(
      Math.pow(r - rTarget, 2) +
      Math.pow(g - gTarget, 2) +
      Math.pow(b - bTarget, 2)
    );
    
    if (diff < tolerance) {
      if (diff > tolerance * 0.75) {
        const factor = (diff - tolerance * 0.75) / (tolerance * 0.25);
        data[i+3] = Math.round(data[i+3] * factor);
      } else {
        data[i+3] = 0;
      }
    }
  }
  
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

interface LiveCanvasProps {
  config: CoverConfig;
  onChange: (updates: Partial<CoverConfig>) => void;
  exportTrigger: (exportFn: () => void) => void;
}

export default function LiveCanvas({ config, onChange, exportTrigger }: LiveCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeDrag, setActiveDrag] = useState<'product' | 'brand' | 'mainTitle' | 'subtitle' | 'description' | 'button' | null>(null);
  const [dragStart, setDragStart] = useState({ mouseX: 0, mouseY: 0, elemX: 0, elemY: 0 });
  const [isExporting, setIsExporting] = useState(false);
  const [processedProductUrl, setProcessedProductUrl] = useState<string>('');

  // Google SEO Export States
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'webp' | 'jpeg' | 'png'>('png');
  const [exportPreset, setExportPreset] = useState<'current' | 'google-blog' | 'google-shopping' | 'web-hero' | 'social-16-9'>('current');
  const [exportQualityPreset, setExportQualityPreset] = useState<'ultra' | 'balanced' | 'max'>('max');
  const [exportScale, setExportScale] = useState<number>(3);

  useEffect(() => {
    if (!config.productImageUrl) {
      setProcessedProductUrl('');
      return;
    }
    if (!config.productRemoveBg) {
      setProcessedProductUrl(config.productImageUrl);
      return;
    }
    
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = removeImageBackground(img, true, config.productRemoveBgColor || '#ffffff', config.productRemoveBgTolerance || 40);
      try {
        setProcessedProductUrl((canvas as HTMLCanvasElement).toDataURL('image/png'));
      } catch (err) {
        console.warn('CORS restriction on toDataURL, using original image', err);
        setProcessedProductUrl(config.productImageUrl);
      }
    };
    img.onerror = () => {
      setProcessedProductUrl(config.productImageUrl);
    };
    img.src = config.productImageUrl;
  }, [config.productImageUrl, config.productRemoveBg, config.productRemoveBgColor, config.productRemoveBgTolerance]);

  // Background pattern CSS generator
  const getPatternStyle = () => {
    switch (config.bgPattern) {
      case 'grid':
        return {
          backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.07) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        };
      case 'dots':
        return {
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.15) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        };
      case 'radial':
        return {
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.1) 10%, transparent 80%)',
          backgroundSize: '100% 100%',
        };
      default:
        return {};
    }
  };

  // Preset gradients and colors
  const getBackgroundStyle = () => {
    if (config.bgType === 'solid') {
      return { backgroundColor: config.bgColor };
    }
    if (config.bgType === 'gradient') {
      return {
        background: `linear-gradient(${config.bgGradientAngle}deg, ${config.bgGradientStart}, ${config.bgGradientEnd})`,
      };
    }
    // Presets
    switch (config.bgPreset) {
      case 'tech-dark':
        return { background: 'linear-gradient(135deg, #090916 0%, #11112b 100%)' };
      case 'sunny-gold':
        return { background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' };
      case 'minimal-light':
        return { background: 'linear-gradient(135deg, #fafafa 0%, #f4f4f5 100%)' };
      case 'violet-dusk':
        return { background: 'linear-gradient(135deg, #3b0764 0%, #1e1b4b 100%)' };
      case 'neon-matrix':
        return { background: 'linear-gradient(180deg, #020617 0%, #064e3b 100%)' };
      case 'rose-sweet':
        return { background: 'linear-gradient(135deg, #fdf2f8 0%, #fbcfe8 100%)' };
      case 'zagros-special':
        return { background: 'radial-gradient(circle at 50% 45%, #18153d 0%, #080718 100%)' };
      default:
        return { backgroundColor: '#18181b' };
    }
  };

  // Text alignment utility mapping
  const getAlignClass = () => {
    switch (config.textAlign) {
      case 'left': return 'text-left items-start';
      case 'center': return 'text-center items-center';
      case 'right': default: return 'text-right items-end';
    }
  };

  // Setup dragging
  const handleMouseDown = (e: React.MouseEvent, type: 'product' | 'brand' | 'mainTitle' | 'subtitle' | 'description' | 'button') => {
    e.preventDefault();
    e.stopPropagation();
    
    let elemX = 50;
    let elemY = 50;
    if (type === 'product') {
      elemX = config.productX;
      elemY = config.productY;
    } else if (type === 'brand') {
      elemX = config.brandX;
      elemY = config.brandY;
    } else if (type === 'mainTitle') {
      elemX = config.mainTitleX;
      elemY = config.mainTitleY;
    } else if (type === 'subtitle') {
      elemX = config.subtitleX;
      elemY = config.subtitleY;
    } else if (type === 'description') {
      elemX = config.descriptionX;
      elemY = config.descriptionY;
    } else if (type === 'button') {
      elemX = config.buttonX;
      elemY = config.buttonY;
    }
    
    setActiveDrag(type);
    setDragStart({
      mouseX: e.clientX,
      mouseY: e.clientY,
      elemX,
      elemY,
    });
  };

  useEffect(() => {
    if (!activeDrag) return;

    const handleWindowMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      
      const deltaX = e.clientX - dragStart.mouseX;
      const deltaY = e.clientY - dragStart.mouseY;
      
      const deltaPercentX = (deltaX / containerRect.width) * 100;
      const deltaPercentY = (deltaY / containerRect.height) * 100;
      
      let xPercent = Math.max(0, Math.min(100, dragStart.elemX + deltaPercentX));
      let yPercent = Math.max(0, Math.min(100, dragStart.elemY + deltaPercentY));

      xPercent = Math.round(xPercent);
      yPercent = Math.round(yPercent);

      const updates: Partial<CoverConfig> = {};
      if (activeDrag === 'product') {
        updates.productX = xPercent;
        updates.productY = yPercent;
      } else if (activeDrag === 'brand') {
        updates.brandX = xPercent;
        updates.brandY = yPercent;
      } else if (activeDrag === 'mainTitle') {
        updates.mainTitleX = xPercent;
        updates.mainTitleY = yPercent;
      } else if (activeDrag === 'subtitle') {
        updates.subtitleX = xPercent;
        updates.subtitleY = yPercent;
      } else if (activeDrag === 'description') {
        updates.descriptionX = xPercent;
        updates.descriptionY = yPercent;
      } else if (activeDrag === 'button') {
        updates.buttonX = xPercent;
        updates.buttonY = yPercent;
      }
      onChange(updates);
    };

    const handleWindowMouseUp = () => {
      setActiveDrag(null);
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, [activeDrag, dragStart, onChange]);

  // Export high-resolution Canvas logic with SEO controls
  const exportCanvas = (options?: { format: 'webp' | 'jpeg' | 'png', width: number, height: number, quality: number }) => {
    if (!options) {
      setIsExportModalOpen(true);
      return;
    }

    setIsExporting(true);
    const canvas = document.createElement('canvas');
    canvas.width = options.width;
    canvas.height = options.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Enable maximum rendering quality
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Helper to draw text with Persian support and RTL
    const drawBackground = () => {
      const scaleX = canvas.width / (config.width || 450);
      const scaleY = canvas.height / (config.height || 350);
      const dotScale = Math.min(scaleX, scaleY);

      // Background gradient or solid
      if (config.bgType === 'solid') {
        ctx.fillStyle = config.bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else if (config.bgType === 'gradient') {
        const angleRad = (config.bgGradientAngle * Math.PI) / 180;
        // Simple bounding box gradient points
        const x1 = Math.cos(angleRad) * canvas.width * 0.5 + canvas.width * 0.5;
        const y1 = Math.sin(angleRad) * canvas.height * 0.5 + canvas.height * 0.5;
        const x2 = -Math.cos(angleRad) * canvas.width * 0.5 + canvas.width * 0.5;
        const y2 = -Math.sin(angleRad) * canvas.height * 0.5 + canvas.height * 0.5;
        
        const grad = ctx.createLinearGradient(x2, y2, x1, y1);
        grad.addColorStop(0, config.bgGradientStart);
        grad.addColorStop(1, config.bgGradientEnd);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        // Preset background drawing
        let grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        switch (config.bgPreset) {
          case 'tech-dark':
            grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            grad.addColorStop(0, '#090916');
            grad.addColorStop(1, '#11112b');
            break;
          case 'sunny-gold':
            grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            grad.addColorStop(0, '#f59e0b');
            grad.addColorStop(1, '#d97706');
            break;
          case 'minimal-light':
            grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            grad.addColorStop(0, '#fafafa');
            grad.addColorStop(1, '#f4f4f5');
            break;
          case 'violet-dusk':
            grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            grad.addColorStop(0, '#3b0764');
            grad.addColorStop(1, '#1e1b4b');
            break;
          case 'neon-matrix':
            grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
            grad.addColorStop(0, '#020617');
            grad.addColorStop(1, '#064e3b');
            break;
          case 'rose-sweet':
            grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            grad.addColorStop(0, '#fdf2f8');
            grad.addColorStop(1, '#fbcfe8');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            break;
          case 'zagros-special':
            // 1. Base Radial Gradient
            const cx = canvas.width / 2;
            const cy = canvas.height * 0.45;
            const maxRadius = Math.max(canvas.width, canvas.height) * 1.5;
            const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxRadius);
            bgGrad.addColorStop(0, '#18153d');
            bgGrad.addColorStop(1, '#080718');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // 2. High-Quality Conic Sunburst Rays (solves aliasing/low-alpha staircasing)
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, canvas.width, canvas.height);
            ctx.clip();
            if (ctx.createConicGradient) {
              const conicGrad = ctx.createConicGradient(0, cx, cy);
              const raysCount = 32; // Alternates between 16 white rays and 16 transparent rays
              for (let i = 0; i < raysCount; i += 2) {
                const start1 = i / raysCount;
                const end1 = (i + 1) / raysCount;
                conicGrad.addColorStop(start1, 'rgba(255, 255, 255, 0.018)');
                conicGrad.addColorStop(end1, 'rgba(255, 255, 255, 0.018)');
                
                const start2 = (i + 1) / raysCount;
                const end2 = (i + 2) / raysCount;
                conicGrad.addColorStop(start2, 'rgba(255, 255, 255, 0)');
                conicGrad.addColorStop(end2, 'rgba(255, 255, 255, 0)');
              }
              ctx.fillStyle = conicGrad;
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            } else {
              // Fallback to manual arc slices
              const rays = 32;
              for (let i = 0; i < rays; i++) {
                const angleStart = (i * 2 * Math.PI) / rays;
                const angleEnd = ((i + 0.5) * 2 * Math.PI) / rays;
                
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.arc(cx, cy, maxRadius, angleStart, angleEnd);
                ctx.closePath();
                ctx.fillStyle = 'rgba(255, 255, 255, 0.018)';
                ctx.fill();
              }
            }
            ctx.restore();

            // 3. Top-Left Dot Grid (light) with scale support
            ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
            for (let r = 0; r < 6; r++) {
              for (let c = 0; c < 8; c++) {
                const dotX = canvas.width * 0.03 + c * 8 * dotScale;
                const dotY = canvas.height * 0.04 + r * 8 * dotScale;
                ctx.beginPath();
                ctx.arc(dotX, dotY, 1.2 * dotScale, 0, Math.PI * 2);
                ctx.fill();
              }
            }

            // 4. Plus Signs with scale support
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.lineWidth = 1.2 * dotScale;
            const drawPlusOnCanvas = (px: number, py: number, size: number) => {
              ctx.beginPath();
              ctx.moveTo(px - size, py);
              ctx.lineTo(px + size, py);
              ctx.moveTo(px, py - size);
              ctx.lineTo(px, py + size);
              ctx.stroke();
            };
            drawPlusOnCanvas(canvas.width * 0.22, canvas.height * 0.18, 5 * dotScale);
            drawPlusOnCanvas(canvas.width * 0.88, canvas.height * 0.76, 5 * dotScale);

            // 5. Bottom White Wave (drawn using matching proportions to live preview)
            ctx.save();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(0, canvas.height);
            ctx.lineTo(0, (287 / (config.height || 350)) * canvas.height);
            ctx.bezierCurveTo(
              (135 / (config.width || 450)) * canvas.width, (280 / (config.height || 350)) * canvas.height,
              (292.5 / (config.width || 450)) * canvas.width, (343 / (config.height || 350)) * canvas.height,
              canvas.width, (252 / (config.height || 350)) * canvas.height
            );
            ctx.lineTo(canvas.width, canvas.height);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // 6. Bottom-Right Dot Grid (dark) on the white wave with scale support (matches preview!)
            ctx.fillStyle = 'rgba(0, 0, 0, 0.10)';
            const gridW = 8 * 8 * dotScale;
            const gridH = 6 * 8 * dotScale;
            const startX = canvas.width * 0.97 - gridW;
            const startY = canvas.height * 0.96 - gridH;
            for (let r = 0; r < 6; r++) {
              for (let c = 0; c < 8; c++) {
                const dotX = startX + c * 8 * dotScale;
                const dotY = startY + r * 8 * dotScale;
                ctx.beginPath();
                ctx.arc(dotX, dotY, 1.2 * dotScale, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            break;
        }
        if (config.bgPreset !== 'zagros-special') {
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      }

      // Pattern overlays with scale support
      if (config.bgPattern === 'grid') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1 * dotScale;
        const gridSize = 24 * dotScale;
        for (let x = 0; x < canvas.width; x += gridSize) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += gridSize) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }
      } else if (config.bgPattern === 'dots') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        const dotGap = 16 * dotScale;
        for (let x = 8 * dotScale; x < canvas.width; x += dotGap) {
          for (let y = 8 * dotScale; y < canvas.height; y += dotGap) {
            ctx.beginPath();
            ctx.arc(x, y, 1.2 * dotScale, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (config.bgPattern === 'radial') {
        const grad = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 50 * dotScale, canvas.width / 2, canvas.height / 2, canvas.width / 2);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Vignette
      if (config.vignette) {
        const grad = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, canvas.width / 4, canvas.width / 2, canvas.height / 2, canvas.width / 1.5);
        grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0.65)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // High-quality Monochrome Pattern Noise Overlay (prevents low-res pixelated artifacts)
      if (config.noiseOpacity > 0) {
        ctx.save();
        const noiseCanvas = document.createElement('canvas');
        noiseCanvas.width = 128;
        noiseCanvas.height = 128;
        const nCtx = noiseCanvas.getContext('2d');
        if (nCtx) {
          const imgData = nCtx.createImageData(128, 128);
          const data = imgData.data;
          for (let i = 0; i < data.length; i += 4) {
            const val = Math.floor(Math.random() * 60) + 98; // elegant monochrome spectrum
            data[i] = val;
            data[i + 1] = val;
            data[i + 2] = val;
            data[i + 3] = Math.floor((config.noiseOpacity / 100) * 255 * 0.40); // perfectly balanced alpha
          }
          nCtx.putImageData(imgData, 0, 0);
          
          const pattern = ctx.createPattern(noiseCanvas, 'repeat');
          if (pattern) {
            ctx.fillStyle = pattern;
            ctx.globalCompositeOperation = 'overlay';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
        }
        ctx.restore();
      }
    };

    // Load and draw an image safely on Canvas
    const loadImageAndDraw = (url: string, x: number, y: number, scale: number, shadowBlur: number = 0, shadowOpacity: number = 0): Promise<void> => {
      return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.save();
          
          // Image coordinates based on percentage
          const targetW = (canvas.width * 0.45) * scale;
          const targetH = (img.height / img.width) * targetW;
          const drawX = (x / 100) * canvas.width - targetW / 2;
          const drawY = (y / 100) * canvas.height - targetH / 2;

          // Optional Drop Shadow
          if (shadowBlur > 0 && shadowOpacity > 0) {
            ctx.shadowColor = `rgba(0, 0, 0, ${shadowOpacity})`;
            ctx.shadowBlur = shadowBlur;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = shadowBlur / 2;
          }

          // Background Removal
          if (config.productRemoveBg) {
            const tempCanvas = removeImageBackground(img, true, config.productRemoveBgColor || '#ffffff', config.productRemoveBgTolerance || 40);
            ctx.drawImage(tempCanvas, drawX, drawY, targetW, targetH);
          } else {
            ctx.drawImage(img, drawX, drawY, targetW, targetH);
          }

          ctx.restore();
          resolve();
        };
        img.onerror = () => {
          // If image fails, resolve anyway so process continues
          resolve();
        };
        img.src = url;
      });
    };

    const loadLogoAndDraw = (url: string, x: number, y: number, scale: number): Promise<void> => {
      return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.save();
          const targetW = (canvas.width * 0.12) * scale;
          const targetH = (img.height / img.width) * targetW;
          const drawX = (x / 100) * canvas.width - targetW / 2;
          const drawY = (y / 100) * canvas.height - targetH / 2;

          ctx.drawImage(img, drawX, drawY, targetW, targetH);
          ctx.restore();
          resolve();
        };
        img.onerror = () => {
          resolve();
        };
        img.src = url;
      });
    };

    // Main drawing task pipeline
    const runDrawingTask = async () => {
      drawBackground();

      // 1. Draw Product Image
      if (config.productImageUrl) {
        await loadImageAndDraw(
          config.productImageUrl, 
          config.productX, 
          config.productY, 
          config.productScale,
          config.productShadowBlur,
          config.productShadowOpacity
        );
      }

      // 2. Draw Logo
      if (config.brandShow && config.brandLogoUrl) {
        await loadLogoAndDraw(config.brandLogoUrl, config.brandX, config.brandY, config.brandScale);
      }

      // 3. Render Texts with customized drop shadow and stroke
      ctx.textAlign = config.textAlign === 'center' ? 'center' : config.textAlign === 'left' ? 'left' : 'right';
      ctx.textBaseline = 'middle';

      // Subtitle (Top Text)
      if (config.subtitle) {
        ctx.save();
        ctx.font = `500 ${config.subtitleSize * (canvas.height / (config.height || 350))}px 'Vazirmatn'`;
        ctx.fillStyle = config.subtitleColor;
        const subX = (config.subtitleX / 100) * canvas.width;
        const subY = (config.subtitleY / 100) * canvas.height;

        const maxSubW = canvas.width * 0.80;
        const words = config.subtitle.split(' ');
        const lines: string[] = [];
        let currentLine = '';

        for (let n = 0; n < words.length; n++) {
          const testLine = currentLine ? currentLine + ' ' + words[n] : words[n];
          const metrics = ctx.measureText(testLine);
          if (metrics.width > maxSubW && n > 0) {
            lines.push(currentLine);
            currentLine = words[n];
          } else {
            currentLine = testLine;
          }
        }
        if (currentLine) {
          lines.push(currentLine);
        }

        const lineHeight = config.subtitleSize * 1.35 * (canvas.height / (config.height || 350));
        const totalHeight = (lines.length - 1) * lineHeight;
        let yPos = subY - totalHeight / 2;

        for (let i = 0; i < lines.length; i++) {
          ctx.fillText(lines[i], subX, yPos);
          yPos += lineHeight;
        }
        ctx.restore();
      }

      // Main Title
      if (config.mainTitle) {
        ctx.save();
        ctx.font = `bold ${config.mainTitleSize * (canvas.height / (config.height || 350))}px 'Lalezar'`;
        ctx.fillStyle = config.mainTitleColor;

        // Apply Title Drop Shadow
        if (config.titleShadowOpacity > 0) {
          ctx.shadowColor = `rgba(0,0,0,${config.titleShadowOpacity})`;
          ctx.shadowBlur = config.titleShadowBlur;
          ctx.shadowOffsetX = config.titleShadowX;
          ctx.shadowOffsetY = config.titleShadowY;
        }

        const titleX = (config.mainTitleX / 100) * canvas.width;
        const titleY = (config.mainTitleY / 100) * canvas.height;

        const maxTitleW = canvas.width * 0.85;
        const words = config.mainTitle.split(' ');
        const lines: string[] = [];
        let currentLine = '';

        for (let n = 0; n < words.length; n++) {
          const testLine = currentLine ? currentLine + ' ' + words[n] : words[n];
          const metrics = ctx.measureText(testLine);
          if (metrics.width > maxTitleW && n > 0) {
            lines.push(currentLine);
            currentLine = words[n];
          } else {
            currentLine = testLine;
          }
        }
        if (currentLine) {
          lines.push(currentLine);
        }

        const lineHeight = config.mainTitleSize * 1.25 * (canvas.height / (config.height || 350));
        const totalHeight = (lines.length - 1) * lineHeight;
        let yPos = titleY - totalHeight / 2;

        for (let i = 0; i < lines.length; i++) {
          ctx.fillText(lines[i], titleX, yPos);
          if (config.mainTitleStroke) {
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2 * (canvas.height / (config.height || 350));
            ctx.strokeText(lines[i], titleX, yPos);
          }
          yPos += lineHeight;
        }
        ctx.restore();
      }

      // Description / Footer
      if (config.description) {
        ctx.save();
        ctx.font = `400 ${config.descriptionSize * (canvas.height / (config.height || 350))}px 'Vazirmatn'`;
        ctx.fillStyle = config.descriptionColor;
        
        const descX = (config.descriptionX / 100) * canvas.width;
        const descY = (config.descriptionY / 100) * canvas.height;

        // Multi-line support for long descriptions
        const maxTextW = canvas.width * 0.65;
        const words = config.description.split(' ');
        const lines: string[] = [];
        let currentLine = '';

        for (let n = 0; n < words.length; n++) {
          const testLine = currentLine ? currentLine + ' ' + words[n] : words[n];
          const metrics = ctx.measureText(testLine);
          if (metrics.width > maxTextW && n > 0) {
            lines.push(currentLine);
            currentLine = words[n];
          } else {
            currentLine = testLine;
          }
        }
        if (currentLine) {
          lines.push(currentLine);
        }

        const lineHeight = config.descriptionSize * 1.5 * (canvas.height / (config.height || 350));
        const totalHeight = (lines.length - 1) * lineHeight;
        let yPos = descY - totalHeight / 2;

        for (let i = 0; i < lines.length; i++) {
          ctx.fillText(lines[i], descX, yPos);
          yPos += lineHeight;
        }
        ctx.restore();
      }

      // Button Text
      if (config.buttonShow && config.buttonText) {
        ctx.save();
        const btnFontSize = config.buttonSize * (canvas.height / (config.height || 350));
        ctx.font = `600 ${btnFontSize}px 'Vazirmatn'`;
        
        const textMetrics = ctx.measureText(config.buttonText);
        const paddingX = 24;
        const paddingY = 10;
        const btnW = textMetrics.width + paddingX * 2;
        const btnH = btnFontSize + paddingY * 2;
        
        const bX = (config.buttonX / 100) * canvas.width;
        const bY = (config.buttonY / 100) * canvas.height;

        const btnX = config.textAlign === 'center' 
          ? bX - btnW / 2 
          : config.textAlign === 'left' 
            ? bX 
            : bX - btnW;
            
        const btnY = bY - btnH / 2;

        // Draw rounded button background
        ctx.fillStyle = config.buttonBgColor;
        const radius = 8;
        ctx.beginPath();
        ctx.moveTo(btnX + radius, btnY);
        ctx.lineTo(btnX + btnW - radius, btnY);
        ctx.quadraticCurveTo(btnX + btnW, btnY, btnX + btnW, btnY + radius);
        ctx.lineTo(btnX + btnW, btnY + btnH - radius);
        ctx.quadraticCurveTo(btnX + btnW, btnY + btnH, btnX + btnW - radius, btnY + btnH);
        ctx.lineTo(btnX + radius, btnY + btnH);
        ctx.quadraticCurveTo(btnX, btnY + btnH, btnX, btnY + btnH - radius);
        ctx.lineTo(btnX, btnY + radius);
        ctx.quadraticCurveTo(btnX, btnY, btnX + radius, btnY);
        ctx.closePath();
        ctx.fill();

        // Draw button text
        ctx.fillStyle = config.buttonTextColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(config.buttonText, btnX + btnW / 2, btnY + btnH / 2 + 1);
        ctx.restore();
      }

      // Trigger browser download with selected format and quality
      let mimeType = 'image/png';
      let extension = 'png';
      if (options.format === 'webp') {
        mimeType = 'image/webp';
        extension = 'webp';
      } else if (options.format === 'jpeg') {
        mimeType = 'image/jpeg';
        extension = 'jpg';
      }

      const link = document.createElement('a');
      link.download = `cover-seo-${Date.now()}.${extension}`;
      link.href = canvas.toDataURL(mimeType, options.format === 'png' ? undefined : options.quality);
      link.click();
      setIsExporting(false);
    };

    runDrawingTask();
  };

  // Register the export trigger callback for parent Header to call
  useEffect(() => {
    exportTrigger(() => exportCanvas);
  }, [config]);

  // Render exact live preview at selected preset dimensions
  const renderMiniPreview = () => {
    let targetWidth = config.width;
    let targetHeight = config.height;
    if (exportPreset === 'google-blog') { targetWidth = 1200; targetHeight = 630; }
    else if (exportPreset === 'google-shopping') { targetWidth = 1000; targetHeight = 1000; }
    else if (exportPreset === 'web-hero') { targetWidth = 1200; targetHeight = 500; }
    else if (exportPreset === 'social-16-9') { targetWidth = 800; targetHeight = 450; }

    const previewWidth = 240; // perfect size inside the modal sidebar
    const scale = previewWidth / targetWidth;
    const previewHeight = targetHeight * scale;

    return (
      <div 
        className="relative rounded-lg border border-slate-800 bg-slate-950 shadow-2xl overflow-hidden select-none"
        style={{
          width: `${previewWidth}px`,
          height: `${previewHeight}px`,
        }}
      >
        <div
          className="absolute top-0 left-0 transition-all origin-top-left"
          style={{
            width: `${targetWidth}px`,
            height: `${targetHeight}px`,
            transform: `scale(${scale})`,
          }}
        >
          {/* Render exact layout copy */}
          <div 
            className="absolute inset-0 w-full h-full flex flex-col justify-between p-8 relative"
            style={getBackgroundStyle()}
          >
            {/* Pattern overlay */}
            <div className="absolute inset-0 pointer-events-none" style={getPatternStyle()} />

            {/* Vignette effect */}
            {config.vignette && (
              <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(0,0,0,0)_30%,rgba(0,0,0,0.65)_100%)]" />
            )}

            {/* Noise layer texture */}
            {config.noiseOpacity > 0 && (
              <div 
                className="absolute inset-0 opacity-15 mix-blend-overlay pointer-events-none"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                  opacity: config.noiseOpacity / 100,
                }}
              />
            )}

            {/* Zagros Special Theme Extras */}
            {config.bgPreset === 'zagros-special' && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
                <div 
                  className="absolute inset-0 opacity-100 mix-blend-overlay"
                  style={{
                    background: 'repeating-conic-gradient(from 0deg at 50% 45%, transparent 0deg, transparent 11.25deg, rgba(255,255,255,0.015) 11.25deg, rgba(255,255,255,0.015) 22.5deg)',
                  }}
                />
                
                <div className="absolute top-[4%] left-[3%] grid grid-cols-8 gap-1 opacity-20">
                  {Array.from({ length: 48 }).map((_, i) => (
                    <div key={i} className="w-1 h-1 bg-white rounded-full" />
                  ))}
                </div>

                <div className="absolute top-[18%] left-[22%] text-white/20 text-sm font-light select-none">+</div>
                <div className="absolute bottom-[24%] right-[12%] text-white/20 text-sm font-light select-none">+</div>

                <svg 
                  viewBox="0 0 450 350" 
                  preserveAspectRatio="none" 
                  className="absolute inset-0 w-full h-full"
                >
                  <path 
                    d="M 0,350 L 0,287 C 135,280 292.5,343 450,252 L 450,350 Z" 
                    fill="#ffffff" 
                  />
                </svg>

                <div className="absolute bottom-[4%] right-[3%] grid grid-cols-8 gap-1 opacity-10">
                  {Array.from({ length: 48 }).map((_, i) => (
                    <div key={i} className="w-1 h-1 bg-black rounded-full" />
                  ))}
                </div>
              </div>
            )}

            {/* Subtitle */}
            {config.subtitle && (
              <div
                className="absolute z-30 flex items-center justify-center"
                style={{
                  left: `${config.subtitleX}%`,
                  top: `${config.subtitleY}%`,
                  transform: config.textAlign === 'center' ? 'translate(-50%, -50%)' : config.textAlign === 'left' ? 'translate(0, -50%)' : 'translate(-100%, -50%)',
                  maxWidth: '80%',
                }}
              >
                <span 
                  className="font-medium tracking-wide block break-words leading-relaxed"
                  style={{ 
                    fontSize: `${config.subtitleSize}px`,
                    color: config.subtitleColor,
                    textAlign: config.textAlign,
                  }}
                >
                  {config.subtitle}
                </span>
              </div>
            )}

            {/* Main Title */}
            {config.mainTitle && (
              <div
                className="absolute z-30 flex items-center justify-center"
                style={{
                  left: `${config.mainTitleX}%`,
                  top: `${config.mainTitleY}%`,
                  transform: config.textAlign === 'center' ? 'translate(-50%, -50%)' : config.textAlign === 'left' ? 'translate(0, -50%)' : 'translate(-100%, -50%)',
                  maxWidth: '85%',
                }}
              >
                <h1 
                  className="font-display leading-tight tracking-tight block break-words"
                  style={{ 
                    fontSize: `${config.mainTitleSize}px`,
                    color: config.mainTitleColor,
                    textAlign: config.textAlign,
                    textShadow: config.titleShadowOpacity > 0 
                      ? `${config.titleShadowX}px ${config.titleShadowY}px ${config.titleShadowBlur}px rgba(0,0,0,${config.titleShadowOpacity})`
                      : 'none',
                    WebkitTextStroke: config.mainTitleStroke ? `1px black` : 'none',
                  }}
                >
                  {config.mainTitle}
                </h1>
              </div>
            )}

            {/* Description */}
            {config.description && (
              <div
                className="absolute z-30 flex items-center justify-center"
                style={{
                  left: `${config.descriptionX}%`,
                  top: `${config.descriptionY}%`,
                  transform: config.textAlign === 'center' ? 'translate(-50%, -50%)' : config.textAlign === 'left' ? 'translate(0, -50%)' : 'translate(-100%, -50%)',
                  maxWidth: '75%',
                }}
              >
                <p 
                  className="leading-relaxed block break-words"
                  style={{ 
                    fontSize: `${config.descriptionSize}px`,
                    color: config.descriptionColor,
                    textAlign: config.textAlign,
                  }}
                >
                  {config.description}
                </p>
              </div>
            )}

            {/* Contact Button */}
            {config.buttonShow && config.buttonText && (
              <div
                className="absolute z-30 flex items-center justify-center"
                style={{
                  left: `${config.buttonX}%`,
                  top: `${config.buttonY}%`,
                  transform: config.textAlign === 'center' ? 'translate(-50%, -50%)' : config.textAlign === 'left' ? 'translate(0, -50%)' : 'translate(-100%, -50%)',
                }}
              >
                <div 
                  className="font-semibold rounded-lg shadow-lg px-6 py-2.5 text-center block whitespace-nowrap"
                  style={{ 
                    fontSize: `${config.buttonSize}px`,
                    backgroundColor: config.buttonBgColor,
                    color: config.buttonTextColor,
                  }}
                >
                  {config.buttonText}
                </div>
              </div>
            )}

            {/* Brand Logo */}
            {config.brandShow && config.brandLogoUrl && (
              <div
                className="absolute z-20 flex items-center justify-center"
                style={{
                  left: `${config.brandX}%`,
                  top: `${config.brandY}%`,
                  transform: 'translate(-50%, -50%)',
                  width: `${12 * config.brandScale}%`,
                }}
              >
                <img 
                  src={config.brandLogoUrl} 
                  alt="Logo" 
                  className="w-full h-auto object-contain drop-shadow-md"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}

            {/* Product Image */}
            {processedProductUrl && (
              <div
                className="absolute z-25 flex items-center justify-center"
                style={{
                  left: `${config.productX}%`,
                  top: `${config.productY}%`,
                  transform: 'translate(-50%, -50%)',
                  width: `${45 * config.productScale}%`,
                }}
              >
                <img 
                  src={processedProductUrl} 
                  alt="Product" 
                  className="w-full h-auto object-contain"
                  style={{
                    filter: config.productShadowBlur > 0 && config.productShadowOpacity > 0
                      ? `drop-shadow(0px ${config.productShadowBlur / 2}px ${config.productShadowBlur}px rgba(0,0,0,${config.productShadowOpacity}))`
                      : 'none',
                  }}
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center w-full bg-slate-900 p-4 lg:p-8 rounded-xl border border-slate-800 shadow-2xl overflow-hidden relative group">
      
      {/* Visual background lights for modern card style */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Info */}
      <div className="w-full flex justify-between items-center mb-4 pb-4 border-b border-slate-800 z-10">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs text-slate-400 font-mono">LIVE PREVIEW ({config.width}x{config.height}px)</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Move className="w-3.5 h-3.5" />
          <span>کشیدن و رها کردن برای جابجایی عناصر</span>
        </div>
      </div>

      {/* Main visual Stage wrapper with responsive aspect ratio */}
      <div 
        className="w-full relative rounded-lg border-2 border-slate-800 bg-slate-950 shadow-inner overflow-hidden select-none"
        style={{
          aspectRatio: `${config.width} / ${config.height}`,
        }}
        ref={containerRef}
      >
        {/* Render Stage Layer */}
        <div 
          className="absolute inset-0 w-full h-full flex flex-col justify-between p-8 transition-all duration-300 relative"
          style={getBackgroundStyle()}
        >
          {/* Pattern overlay */}
          <div className="absolute inset-0 pointer-events-none" style={getPatternStyle()} />

          {/* Vignette effect */}
          {config.vignette && (
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(0,0,0,0)_30%,rgba(0,0,0,0.65)_100%)]" />
          )}

          {/* Noise layer texture */}
          {config.noiseOpacity > 0 && (
            <div 
              className="absolute inset-0 opacity-15 mix-blend-overlay pointer-events-none"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                opacity: config.noiseOpacity / 100,
              }}
            />
          )}

          {/* Zagros Special Theme Extras */}
          {config.bgPreset === 'zagros-special' && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
              {/* Sunburst Rays */}
              <div 
                className="absolute inset-0 opacity-100 mix-blend-overlay"
                style={{
                  background: 'repeating-conic-gradient(from 0deg at 50% 45%, transparent 0deg, transparent 11.25deg, rgba(255,255,255,0.015) 11.25deg, rgba(255,255,255,0.015) 22.5deg)',
                }}
              />
              
              {/* Top-Left Dot Grid */}
              <div className="absolute top-[4%] left-[3%] grid grid-cols-8 gap-1 opacity-20">
                {Array.from({ length: 48 }).map((_, i) => (
                  <div key={i} className="w-1 h-1 bg-white rounded-full" />
                ))}
              </div>

              {/* Decorative Plus Signs */}
              <div className="absolute top-[18%] left-[22%] text-white/20 text-sm font-light select-none">+</div>
              <div className="absolute bottom-[24%] right-[12%] text-white/20 text-sm font-light select-none">+</div>

              {/* Bottom White Wave */}
              <svg 
                viewBox="0 0 450 350" 
                preserveAspectRatio="none" 
                className="absolute inset-0 w-full h-full"
              >
                <path 
                  d="M 0,350 L 0,287 C 135,280 292.5,343 450,252 L 450,350 Z" 
                  fill="#ffffff" 
                />
              </svg>

              {/* Bottom-Right Dot Grid on the white wave */}
              <div className="absolute bottom-[4%] right-[3%] grid grid-cols-8 gap-1 opacity-10">
                {Array.from({ length: 48 }).map((_, i) => (
                  <div key={i} className="w-1 h-1 bg-black rounded-full" />
                ))}
              </div>
            </div>
          )}

          {/* Draggable Subtitle / Category text */}
          {config.subtitle && (
            <div
              className={`absolute cursor-grab active:cursor-grabbing border border-dashed border-transparent hover:border-slate-400/80 rounded px-1.5 py-0.5 group/sub z-30 flex items-center justify-center ${activeDrag === 'subtitle' ? 'shadow-2xl scale-105 ring-2 ring-indigo-500' : ''}`}
              style={{
                left: `${config.subtitleX}%`,
                top: `${config.subtitleY}%`,
                transform: config.textAlign === 'center' ? 'translate(-50%, -50%)' : config.textAlign === 'left' ? 'translate(0, -50%)' : 'translate(-100%, -50%)',
                maxWidth: '80%',
              }}
              onMouseDown={(e) => handleMouseDown(e, 'subtitle')}
            >
              <span 
                className="font-medium tracking-wide block select-none pointer-events-none break-words leading-relaxed"
                style={{ 
                  fontSize: `${config.subtitleSize}px`,
                  color: config.subtitleColor,
                  textAlign: config.textAlign,
                }}
              >
                {config.subtitle}
              </span>
              <div className="absolute -top-6 bg-slate-900/95 text-[10px] text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 opacity-0 group-hover/sub:opacity-100 transition-opacity flex items-center gap-1 pointer-events-none whitespace-nowrap z-50">
                <Move className="w-2.5 h-2.5" /> زیرعنوان
              </div>
            </div>
          )}

          {/* Draggable Main Title with optional text-shadow & outline stroke */}
          {config.mainTitle && (
            <div
              className={`absolute cursor-grab active:cursor-grabbing border border-dashed border-transparent hover:border-slate-400/80 rounded px-1.5 py-0.5 group/main z-30 flex items-center justify-center ${activeDrag === 'mainTitle' ? 'shadow-2xl scale-105 ring-2 ring-indigo-500' : ''}`}
              style={{
                left: `${config.mainTitleX}%`,
                top: `${config.mainTitleY}%`,
                transform: config.textAlign === 'center' ? 'translate(-50%, -50%)' : config.textAlign === 'left' ? 'translate(0, -50%)' : 'translate(-100%, -50%)',
                maxWidth: '85%',
              }}
              onMouseDown={(e) => handleMouseDown(e, 'mainTitle')}
            >
              <h1 
                className="font-display leading-tight tracking-tight select-none pointer-events-none block break-words"
                style={{ 
                  fontSize: `${config.mainTitleSize}px`,
                  color: config.mainTitleColor,
                  textAlign: config.textAlign,
                  textShadow: config.titleShadowOpacity > 0 
                    ? `${config.titleShadowX}px ${config.titleShadowY}px ${config.titleShadowBlur}px rgba(0,0,0,${config.titleShadowOpacity})`
                    : 'none',
                  WebkitTextStroke: config.mainTitleStroke ? '1px black' : 'none'
                }}
              >
                {config.mainTitle}
              </h1>
              <div className="absolute -top-6 bg-slate-900/95 text-[10px] text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 opacity-0 group-hover/main:opacity-100 transition-opacity flex items-center gap-1 pointer-events-none whitespace-nowrap z-50">
                <Move className="w-2.5 h-2.5" /> عنوان اصلی
              </div>
            </div>
          )}

          {/* Draggable Description Paragraph */}
          {config.description && (
            <div
              className={`absolute cursor-grab active:cursor-grabbing border border-dashed border-transparent hover:border-slate-400/80 rounded px-1.5 py-0.5 group/desc z-30 flex items-center justify-center ${activeDrag === 'description' ? 'shadow-2xl scale-105 ring-2 ring-indigo-500' : ''}`}
              style={{
                left: `${config.descriptionX}%`,
                top: `${config.descriptionY}%`,
                transform: config.textAlign === 'center' ? 'translate(-50%, -50%)' : config.textAlign === 'left' ? 'translate(0, -50%)' : 'translate(-100%, -50%)',
                maxWidth: '65%',
              }}
              onMouseDown={(e) => handleMouseDown(e, 'description')}
            >
              <p 
                className="leading-relaxed opacity-85 block select-none pointer-events-none"
                style={{ 
                  fontSize: `${config.descriptionSize}px`,
                  color: config.descriptionColor,
                  textAlign: config.textAlign,
                }}
              >
                {config.description}
              </p>
              <div className="absolute -top-6 bg-slate-900/95 text-[10px] text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 opacity-0 group-hover/desc:opacity-100 transition-opacity flex items-center gap-1 pointer-events-none whitespace-nowrap z-50">
                <Move className="w-2.5 h-2.5" /> توضیحات
              </div>
            </div>
          )}

          {/* Draggable Direct call button */}
          {config.buttonShow && config.buttonText && (
            <div
              className={`absolute cursor-grab active:cursor-grabbing border border-dashed border-transparent hover:border-slate-400/80 rounded px-1.5 py-0.5 group/btn z-30 flex items-center justify-center ${activeDrag === 'button' ? 'shadow-2xl scale-105 ring-2 ring-indigo-500' : ''}`}
              style={{
                left: `${config.buttonX}%`,
                top: `${config.buttonY}%`,
                transform: config.textAlign === 'center' ? 'translate(-50%, -50%)' : config.textAlign === 'left' ? 'translate(0, -50%)' : 'translate(-100%, -50%)',
              }}
              onMouseDown={(e) => handleMouseDown(e, 'button')}
            >
              <div 
                className="font-semibold rounded-lg shadow-lg px-6 py-2.5 text-center select-none pointer-events-none block whitespace-nowrap"
                style={{ 
                  fontSize: `${config.buttonSize}px`,
                  backgroundColor: config.buttonBgColor,
                  color: config.buttonTextColor,
                }}
              >
                {config.buttonText}
              </div>
              <div className="absolute -top-6 bg-slate-900/95 text-[10px] text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 opacity-0 group-hover/btn:opacity-100 transition-opacity flex items-center gap-1 pointer-events-none whitespace-nowrap z-50">
                <Move className="w-2.5 h-2.5" /> دکمه تماس / آدرس
              </div>
            </div>
          )}

          {/* Brand Logo overlay (Absolute, Draggable) */}
          {config.brandShow && config.brandLogoUrl && (
            <div
              className={`absolute cursor-grab active:cursor-grabbing border border-dashed border-transparent hover:border-slate-400/80 rounded p-1 group/logo flex items-center justify-center transition-shadow z-20 ${activeDrag === 'brand' ? 'shadow-2xl scale-105 ring-2 ring-indigo-500' : ''}`}
              style={{
                left: `${config.brandX}%`,
                top: `${config.brandY}%`,
                transform: 'translate(-50%, -50%)',
                width: `${12 * config.brandScale}%`,
              }}
              onMouseDown={(e) => handleMouseDown(e, 'brand')}
            >
              <img 
                src={config.brandLogoUrl} 
                alt="Logo" 
                className="w-full h-auto object-contain pointer-events-none drop-shadow-md"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -top-6 bg-slate-900/95 text-[10px] text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 opacity-0 group-hover/logo:opacity-100 transition-opacity flex items-center gap-1 pointer-events-none whitespace-nowrap">
                <Move className="w-2.5 h-2.5" /> لوگو
              </div>
            </div>
          )}

          {/* Product Image overlay (Absolute, Draggable) */}
          {processedProductUrl && (
            <div
              className={`absolute cursor-grab active:cursor-grabbing border border-dashed border-transparent hover:border-slate-400/80 rounded group/prod flex items-center justify-center z-25 ${activeDrag === 'product' ? 'shadow-2xl scale-105 ring-2 ring-indigo-500' : ''}`}
              style={{
                left: `${config.productX}%`,
                top: `${config.productY}%`,
                transform: 'translate(-50%, -50%)',
                width: `${45 * config.productScale}%`,
              }}
              onMouseDown={(e) => handleMouseDown(e, 'product')}
            >
              <img 
                src={processedProductUrl} 
                alt="Product" 
                className="w-full h-auto object-contain pointer-events-none transition-transform"
                style={{
                  filter: config.productShadowBlur > 0 && config.productShadowOpacity > 0
                    ? `drop-shadow(0px ${config.productShadowBlur / 2}px ${config.productShadowBlur}px rgba(0,0,0,${config.productShadowOpacity}))`
                    : 'none',
                }}
                referrerPolicy="no-referrer"
              />
              <div className="absolute -top-6 bg-slate-900/95 text-[10px] text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 opacity-0 group-hover/prod:opacity-100 transition-opacity flex items-center gap-1 pointer-events-none whitespace-nowrap">
                <Move className="w-2.5 h-2.5" /> محصول
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom export action & info */}
      <div className="w-full mt-4 flex justify-between items-center z-10">
        <p className="text-[11px] text-slate-500">
          تغییرات شما به صورت آنی در پیش‌نمایش بالا اعمال می‌شود. برای جابجایی تصاویر، آنها را بکشید.
        </p>
        {isExporting && (
          <div className="flex items-center gap-1 text-xs text-indigo-400">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>در حال تولید فایل عکس...</span>
          </div>
        )}
      </div>

      {/* Google SEO Export Modal */}
      {isExportModalOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center z-[9999] p-4 text-right" dir="rtl">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl md:max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-fade-in text-slate-200">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800/80 flex justify-between items-center bg-slate-950/40">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                  <Gauge className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">🚀 مرکز خروجی سئو و بهینه‌سازی گوگل</h3>
                  <p className="text-[10px] text-slate-400 font-medium">بهینه‌سازی خودکار ابعاد، فرمت و حجم تصاویر طبق قوانین گوگل</p>
                </div>
              </div>
              <button 
                onClick={() => setIsExportModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex flex-col md:grid md:grid-cols-12 md:gap-8 text-xs text-slate-300 leading-relaxed max-h-[70vh]">
              
              {/* Right column: Export settings (takes 7 cols on md+) */}
              <div className="md:col-span-7 flex flex-col gap-5 order-1 md:order-2">
                
                {/* Option 1: Format */}
                <div>
                  <span className="text-slate-200 font-semibold text-xs block mb-2">۱. فرمت خروجی تصویر (توصیه‌شده برای سئو):</span>
                  <div className="grid grid-cols-1 gap-2">
                    
                    {/* WebP Option */}
                    <button
                      onClick={() => setExportFormat('webp')}
                      className={`p-3 rounded-xl border text-right transition-all flex gap-3 items-start ${exportFormat === 'webp' ? 'bg-indigo-600/10 border-indigo-500/60 shadow-lg text-white' : 'bg-slate-950/40 border-slate-800 hover:bg-slate-950/80 hover:border-slate-700'}`}
                    >
                      <div className={`w-4 h-4 rounded-full border mt-1 flex items-center justify-center flex-shrink-0 ${exportFormat === 'webp' ? 'border-indigo-500 bg-indigo-600 text-white' : 'border-slate-600'}`}>
                        {exportFormat === 'webp' && <Check className="w-2.5 h-2.5" />}
                      </div>
                      <div className="flex-1 text-right">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-100">فرمت مدرن WebP</span>
                          <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-500/15 text-emerald-400 font-semibold font-mono">پیشنهاد گوگل</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">تا ۸۰٪ فشرده‌تر از PNG بدون هیچ افت کیفیت محسوس. سرعت بالا آمدن سایت شما را چندین برابر می‌کند.</p>
                      </div>
                    </button>

                    {/* JPEG Option */}
                    <button
                      onClick={() => setExportFormat('jpeg')}
                      className={`p-3 rounded-xl border text-right transition-all flex gap-3 items-start ${exportFormat === 'jpeg' ? 'bg-indigo-600/10 border-indigo-500/60 shadow-lg text-white' : 'bg-slate-950/40 border-slate-800 hover:bg-slate-950/80 hover:border-slate-700'}`}
                    >
                      <div className={`w-4 h-4 rounded-full border mt-1 flex items-center justify-center flex-shrink-0 ${exportFormat === 'jpeg' ? 'border-indigo-500 bg-indigo-600 text-white' : 'border-slate-600'}`}>
                        {exportFormat === 'jpeg' && <Check className="w-2.5 h-2.5" />}
                      </div>
                      <div className="flex-1 text-right">
                        <span className="font-bold text-slate-100">فرمت استاندارد JPEG بهینه</span>
                        <p className="text-[10px] text-slate-400 mt-0.5">سازگاری ۱۰۰٪ با تمامی وبلاگ‌ها، سایت‌ها و فروشگاه‌های اینترنتی قدیمی. حجم متوسط و مناسب.</p>
                      </div>
                    </button>

                    {/* PNG Option */}
                    <button
                      onClick={() => setExportFormat('png')}
                      className={`p-3 rounded-xl border text-right transition-all flex gap-3 items-start ${exportFormat === 'png' ? 'bg-rose-500/5 border-rose-500/30 text-white' : 'bg-slate-950/40 border-slate-800 hover:bg-slate-950/80 hover:border-slate-700'}`}
                    >
                      <div className={`w-4 h-4 rounded-full border mt-1 flex items-center justify-center flex-shrink-0 ${exportFormat === 'png' ? 'border-rose-500 bg-rose-600 text-white' : 'border-slate-600'}`}>
                        {exportFormat === 'png' && <Check className="w-2.5 h-2.5" />}
                      </div>
                      <div className="flex-1 text-right">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-100">فرمت خام PNG بدون فشرده‌سازی</span>
                          <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-500/10 text-amber-500 font-semibold">حجم بسیار بالا</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">بدون هیچ نوع فشرده‌سازی. حجم فایل بسیار بزرگ است و برای رتبه سئو و سرعت لود سایت به هیچ عنوان توصیه نمی‌شود.</p>
                      </div>
                    </button>

                  </div>
                </div>

                {/* Option 2: Preset Dimensions */}
                <div>
                  <span className="text-slate-200 font-semibold text-xs block mb-2">۲. ابعاد و سایز خروجی (مطابق استانداردهای وب گوگل):</span>
                  <div className="grid grid-cols-2 gap-2 text-right">
                    
                    {/* Current Canvas size */}
                    <button
                      type="button"
                      onClick={() => setExportPreset('current')}
                      className={`p-2.5 rounded-xl border text-right transition-all ${exportPreset === 'current' ? 'bg-indigo-600/10 border-indigo-500/50 text-white font-semibold' : 'bg-slate-950/30 border-slate-800 hover:bg-slate-950/60'}`}
                    >
                      <span className="block text-slate-100 font-bold">پیش‌فرض بوم طراحی</span>
                      <span className="text-[10px] text-slate-400 font-mono">{config.width} × {config.height} px (نسبت آزاد)</span>
                    </button>

                    {/* Google Blog Standard */}
                    <button
                      type="button"
                      onClick={() => setExportPreset('google-blog')}
                      className={`p-2.5 rounded-xl border text-right transition-all ${exportPreset === 'google-blog' ? 'bg-indigo-600/10 border-indigo-500/50 text-white font-semibold' : 'bg-slate-950/30 border-slate-800 hover:bg-slate-950/60'}`}
                    >
                      <span className="block text-slate-100 font-bold">کاور مقالات گوگل (Discover / OG)</span>
                      <span className="text-[10px] text-slate-400 font-mono">1200 × 630 px (نسبت ۱.۹۱:۱)</span>
                    </button>

                    {/* Google Shopping Standard */}
                    <button
                      type="button"
                      onClick={() => setExportPreset('google-shopping')}
                      className={`p-2.5 rounded-xl border text-right transition-all ${exportPreset === 'google-shopping' ? 'bg-indigo-600/10 border-indigo-500/50 text-white font-semibold' : 'bg-slate-950/30 border-slate-800 hover:bg-slate-950/60'}`}
                    >
                      <span className="block text-slate-100 font-bold">گوگل شاپینگ / فروشگاهی</span>
                      <span className="text-[10px] text-slate-400 font-mono">1000 × 1000 px (نسبت ۱:۱ مربع)</span>
                    </button>

                    {/* Web Hero Banner */}
                    <button
                      type="button"
                      onClick={() => setExportPreset('web-hero')}
                      className={`p-2.5 rounded-xl border text-right transition-all ${exportPreset === 'web-hero' ? 'bg-indigo-600/10 border-indigo-500/50 text-white font-semibold' : 'bg-slate-950/30 border-slate-800 hover:bg-slate-950/60'}`}
                    >
                      <span className="block text-slate-100 font-bold">بنر عریض هدر سایت (Hero)</span>
                      <span className="text-[10px] text-slate-400 font-mono">1200 × 500 px (نسبت ۲.۴:۱ عریض)</span>
                    </button>

                    {/* Social Video 16:9 */}
                    <button
                      type="button"
                      onClick={() => setExportPreset('social-16-9')}
                      className={`p-2.5 rounded-xl border text-right transition-all col-span-2 ${exportPreset === 'social-16-9' ? 'bg-indigo-600/10 border-indigo-500/50 text-white font-semibold' : 'bg-slate-950/30 border-slate-800 hover:bg-slate-950/60'}`}
                    >
                      <span className="block text-slate-100 font-bold">کاور ویدیو استاندارد (یوتیوب / آپارات)</span>
                      <span className="text-[10px] text-slate-400 font-mono">800 × 450 px (نسبت ۱۶:۹ استاندارد)</span>
                    </button>

                  </div>
                </div>

                {/* Option 3: Resolution Scale Multiplier (Super-Resolution / DPI Scale) */}
                <div>
                  <span className="text-slate-200 font-semibold text-xs block mb-2">۳. ضریب رزولوشن خروجی (افزایش کیفیت و وضوح تصویر - DPI Scale):</span>
                  <div className="grid grid-cols-3 gap-2">
                    
                    {/* 1x Standard */}
                    <button
                      type="button"
                      onClick={() => setExportScale(1)}
                      className={`p-2 rounded-xl border text-center transition-all ${exportScale === 1 ? 'bg-indigo-600/10 border-indigo-500/40 text-slate-200 font-semibold' : 'bg-slate-950/30 border-slate-800 hover:bg-slate-950/60 text-slate-400'}`}
                    >
                      <span className="block text-xs font-bold">کیفیت معمولی (1x)</span>
                      <span className="text-[9px] block opacity-80 mt-0.5">بدون افزایش پیکسل</span>
                    </button>

                    {/* 2x Double (Recommended) */}
                    <button
                      type="button"
                      onClick={() => setExportScale(2)}
                      className={`p-2 rounded-xl border text-center transition-all ${exportScale === 2 ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400 font-bold shadow-md' : 'bg-slate-950/30 border-slate-800 hover:bg-slate-950/60 text-slate-400'}`}
                    >
                      <span className="block text-xs flex items-center justify-center gap-1 font-bold">
                        <Check className="w-3 h-3 text-emerald-400" /> کیفیت بالا (2x)
                      </span>
                      <span className="text-[9px] block opacity-80 mt-0.5">شفافیت عالی (پیشنهادی)</span>
                    </button>

                    {/* 3x Ultra-HD */}
                    <button
                      type="button"
                      onClick={() => setExportScale(3)}
                      className={`p-2 rounded-xl border text-center transition-all ${exportScale === 3 ? 'bg-emerald-600/15 border-emerald-500 text-emerald-400 font-bold' : 'bg-slate-950/30 border-slate-800 hover:bg-slate-950/60 text-slate-400'}`}
                    >
                      <span className="block text-xs font-bold">وضوح فوق‌العاده (3x)</span>
                      <span className="text-[9px] block opacity-80 mt-0.5">کیفیت خیره‌کننده 4K</span>
                    </button>

                  </div>
                </div>

                {/* Option 4: Quality Compression */}
                {exportFormat !== 'png' && (
                  <div>
                    <span className="text-slate-200 font-semibold text-xs block mb-2">۴. درصد فشرده‌سازی و فشرده‌سازی کیفی:</span>
                    <div className="grid grid-cols-3 gap-2">
                      
                      {/* Ultra */}
                      <button
                        type="button"
                        onClick={() => setExportQualityPreset('ultra')}
                        className={`p-2 rounded-xl border text-center transition-all ${exportQualityPreset === 'ultra' ? 'bg-emerald-600/15 border-emerald-500 text-emerald-400 font-bold' : 'bg-slate-950/30 border-slate-800 hover:bg-slate-950/60'}`}
                      >
                        <span className="block text-xs">کاهش فوق‌العاده حجم</span>
                        <span className="text-[9px] block opacity-80 mt-0.5">کیفیت ۶۵٪ (حجم بسیار ناچیز)</span>
                      </button>

                      {/* Balanced */}
                      <button
                        type="button"
                        onClick={() => setExportQualityPreset('balanced')}
                        className={`p-2 rounded-xl border text-center transition-all ${exportQualityPreset === 'balanced' ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400 font-bold shadow-md' : 'bg-slate-950/30 border-slate-800 hover:bg-slate-950/60'}`}
                      >
                        <span className="block text-xs flex items-center justify-center gap-1">
                          <Check className="w-3 h-3 text-emerald-400" /> بهینه گوگل سئو
                        </span>
                        <span className="text-[9px] block opacity-80 mt-0.5">کیفیت ۸۲٪ (توصیه شده)</span>
                      </button>

                      {/* Max */}
                      <button
                        type="button"
                        onClick={() => setExportQualityPreset('max')}
                        className={`p-2 rounded-xl border text-center transition-all ${exportQualityPreset === 'max' ? 'bg-slate-800 border-slate-700 text-white font-semibold' : 'bg-slate-950/30 border-slate-800 hover:bg-slate-950/60'}`}
                      >
                        <span className="block text-xs">کیفیت ۱۰۰٪ حداکثری</span>
                        <span className="text-[9px] block opacity-80 mt-0.5">بدون کاهش کیفیت</span>
                      </button>

                    </div>
                  </div>
                )}

                {/* SEO Real-Time Metrics & Warnings */}
                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 flex flex-col gap-2.5">
                  <span className="text-[11px] text-slate-400 font-bold flex items-center gap-1.5 border-b border-slate-800 pb-1.5 justify-start">
                    <FileImage className="w-3.5 h-3.5 text-indigo-400" />
                    برآورد شاخص سئو و حجم فایل خروجی گوگل:
                  </span>
                  
                  <div className="grid grid-cols-2 gap-y-2 text-[11px] text-right">
                    <div className="flex justify-between pl-4 border-l border-slate-800/80">
                      <span className="text-slate-500">ابعاد نهایی:</span>
                      <span className="font-mono text-slate-300 font-semibold">
                        {exportPreset === 'current' ? `${config.width * exportScale}x${config.height * exportScale}px` : 
                         exportPreset === 'google-blog' ? `${1200 * exportScale}x${630 * exportScale}px` : 
                         exportPreset === 'google-shopping' ? `${1000 * exportScale}x${1000 * exportScale}px` : 
                         exportPreset === 'web-hero' ? `${1200 * exportScale}x${500 * exportScale}px` : `${800 * exportScale}x${450 * exportScale}px`}
                      </span>
                    </div>
                    <div className="flex justify-between pr-4">
                      <span className="text-slate-500">فرمت نهایی فایل:</span>
                      <span className="font-mono text-slate-300 font-semibold uppercase">{exportFormat}</span>
                    </div>
                    <div className="flex justify-between pl-4 border-l border-slate-800/80">
                      <span className="text-slate-500">حجم تقریبی فایل:</span>
                      <span className="font-mono text-emerald-400 font-bold">
                        {exportFormat === 'webp' && exportQualityPreset === 'ultra' ? '~15 - 25 KB' :
                         exportFormat === 'webp' && exportQualityPreset === 'balanced' ? '~28 - 45 KB' :
                         exportFormat === 'webp' && exportQualityPreset === 'max' ? '~80 - 120 KB' :
                         exportFormat === 'jpeg' && exportQualityPreset === 'ultra' ? '~30 - 55 KB' :
                         exportFormat === 'jpeg' && exportQualityPreset === 'balanced' ? '~50 - 85 KB' :
                         exportFormat === 'jpeg' && exportQualityPreset === 'max' ? '~120 - 180 KB' : '~350 - 750 KB'}
                      </span>
                    </div>
                    <div className="flex justify-between pr-4">
                      <span className="text-slate-500">امتیاز سرعت لود (LCP):</span>
                      <span className={`font-bold ${exportFormat === 'webp' ? 'text-emerald-400' : exportFormat === 'jpeg' ? 'text-amber-400' : 'text-rose-500'}`}>
                        {exportFormat === 'webp' ? '۹۹٪ (برق‌آسا)' : exportFormat === 'jpeg' ? '۸۵٪ (خوب)' : '۲۵٪ (بسیار ضعیف)'}
                      </span>
                    </div>
                  </div>

                  {exportFormat === 'png' && (
                    <div className="flex gap-1.5 p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-[10px] text-rose-300 justify-start items-center">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                      <span>گوگل فایل‌های بالای ۲۰۰ کیلوبایت را با افت سرعت مواجه می‌کند. فرمت PNG برای وب توصیه نمی‌شود.</span>
                    </div>
                  )}
                  {exportFormat === 'webp' && (
                    <div className="flex gap-1.5 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-300 justify-start items-center">
                      <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      <span>فرمت مدرن WebP با فشرده‌سازی پیشرفته، پهنای باند را حفظ کرده و لود صفحه را سرعت می‌بخشد.</span>
                    </div>
                  )}
                </div>

              </div>

              {/* Left column: Live Mini-Preview of output (takes 5 cols on md+) */}
              <div className="md:col-span-5 flex flex-col gap-4 items-center justify-start border-t md:border-t-0 md:border-r border-slate-800/80 pt-5 md:pt-0 md:pr-6 order-2 md:order-1">
                <div className="text-right w-full mb-1">
                  <span className="text-slate-200 font-semibold text-xs block">پیش‌نمایش زنده ابعاد خروجی انتخابی:</span>
                  <p className="text-[10px] text-slate-400 mt-0.5">این کادربندی نهایی تصویر دانلودی شما طبق ابعاد انتخابی است.</p>
                </div>
                
                {/* Scaled Preview Box */}
                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-center justify-center w-full min-h-[180px]">
                  {renderMiniPreview()}
                </div>

                {/* Notes list */}
                <div className="w-full text-[10px] text-slate-400 bg-slate-950/30 p-3 rounded-lg border border-slate-800/40 leading-relaxed text-right">
                  <ul className="list-disc list-inside space-y-1">
                    <li>کادربندی‌ها بر اساس استانداردهای گوگل تنظیم شده‌اند.</li>
                    <li>می‌توانید کلمات و تصاویر را در این ابعاد بسنجید.</li>
                    <li>برای ویرایش مکان متون یا تعویض تصاویر، این پنجره را ببندید و در بوم اصلی کار کنید.</li>
                  </ul>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-all"
              >
                انصراف
              </button>
              
              <button
                type="button"
                onClick={() => {
                  let w = config.width;
                  let h = config.height;
                  if (exportPreset === 'google-blog') { w = 1200; h = 630; }
                  else if (exportPreset === 'google-shopping') { w = 1000; h = 1000; }
                  else if (exportPreset === 'web-hero') { w = 1200; h = 500; }
                  else if (exportPreset === 'social-16-9') { w = 800; h = 450; }

                  let q = 0.82;
                  if (exportQualityPreset === 'ultra') q = 0.65;
                  if (exportQualityPreset === 'max') q = 1.0;

                  exportCanvas({
                    format: exportFormat,
                    width: w * exportScale,
                    height: h * exportScale,
                    quality: q
                  });
                  setIsExportModalOpen(false);
                }}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 px-5 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.01]"
              >
                <Gauge className="w-4 h-4" />
                <span>خروجی و دانلود فایل با استاندارد گوگل</span>
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
