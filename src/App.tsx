import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, 
  Trash2, 
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  Coins, 
  Fingerprint,
  RotateCcw,
  Layout,
  MousePointer2,
  Calendar,
  Clock,
  Target,
  TrendingUp,
  DollarSign
} from "lucide-react";

// --- Types ---

interface Marker {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontWeight: string | number;
  color: string;
  opacity: number;
  type: 'personal-earn' | 'year-earn' | 'item-earn' | 'settle-date' | 'update-date' | 'info';
  fontFamily?: string;
}

const FONTS = [
  { name: '默认样式 (Inherit)', value: '' },
  // 1. WeChat 5-Region Classification Fonts (Based on user request)
  { name: '🚩 1. 顶部大号总收益 (iOS: SF Pro Bold / 苹方 Heavy; 安卓: 思源 Bold / Roboto Bold)', value: '"SF Pro Display", -apple-system, BlinkMacSystemFont, "PingFang SC", "Source Han Sans CN", "Noto Sans SC", "Roboto", "Helvetica Neue", sans-serif' },
  { name: '🚩 2. 今日/昨日收益 (iOS: SF Pro Medium / 苹方中粗; 安卓: 思源 Medium / Roboto Medium)', value: '"SF Pro Text", -apple-system, BlinkMacSystemFont, "PingFang SC", "Source Han Sans CN", "Noto Sans SC", "Roboto", "Helvetica Neue", sans-serif' },
  { name: '🚩 3. 合计收益等宽 (等宽无衬线数字 / DIN)', value: '"DIN Alternate", "DIN", "SF Pro Display", -apple-system, "PingFang SC", "Noto Sans SC", "Roboto", sans-serif' },
  { name: '🚩 4. 迅雷收益常规 (iOS: SF Regular / 苹方常规; 安卓: 思源常规 / Roboto Regular)', value: '"SF Pro Text", -apple-system, BlinkMacSystemFont, "PingFang SC", "Source Han Sans CN", "Noto Sans SC", "Roboto", "Helvetica Neue", sans-serif' },
  { name: '🚩 5. 结算日期标准 (iOS: 苹方 SC Regular + SF; 安卓: 思源 Regular + Roboto)', value: '"PingFang SC", "Source Han Sans CN", "Noto Sans SC", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Roboto", sans-serif' },
  
  // 2. Extra Popular WeChat Mini Program Numeric Fonts (Mainly for Numbers)
  { name: '📊 [数字专选] 微信支付 DIN (经典等宽极客数)', value: '"DIN Alternate", "DIN Condensed", "DIN", "SF Pro Display", -apple-system, sans-serif' },
  { name: '📊 [数字专选] Oswald Condensed (高耸金融感)', value: "'Oswald', sans-serif" },
  { name: '📊 [数字专选] Barlow Condensed (科技运动高紧凑)', value: "'Barlow Condensed', sans-serif" },
  { name: '📊 [数字专选] Impact Heavy (超重磅短粗霸气数字)', value: 'Impact, "Arial Black", sans-serif' },
  { name: '📊 [数字专选] Bahnschrift Tech (数字强硬刻线工业感)', value: 'Bahnschrift, "DIN Alternate", sans-serif' },
  { name: '📊 [数字专选] JetBrains Mono (程序员等宽代码感)', value: "'JetBrains Mono', monospace" },
  { name: '📊 [数字专选] Trebuchet MS (圆润活泼活力数字)', value: '"Trebuchet MS", "Lucida Grande", sans-serif' },
  
  // 3. Other Premium Fonts
  { name: 'Montserrat (时尚重磅几何)', value: "'Montserrat', sans-serif" },
  { name: 'Inter (优雅现代无衬线)', value: "'Inter', sans-serif" },
  { name: 'Noto Sans SC (思源黑体 Web 版)', value: "'Noto Sans SC', sans-serif" },
  { name: 'Playfair Display (优雅经典衬线)', value: "'Playfair Display', serif" }
];

const WEIGHTS = [
  { name: '极细 (Light 300)', value: 300 },
  { name: '普通 (Regular 400)', value: 400 },
  { name: '中等 (Medium 500)', value: 500 },
  { name: '半粗 (Semibold 600)', value: 600 },
  { name: '加粗 (Bold 700)', value: 700 },
  { name: '极粗 (Extrabold 800)', value: 800 },
  { name: '最粗 (Black 900)', value: 900 }
];

// --- HSL Color Conversion Helpers ---
function hexToHsl(hex: string): { h: number; s: number; l: number } {
  let c = hex.replace(/^#/, '');
  if (c.length === 3) {
    c = c.split('').map(x => x + x).join('');
  }
  if (c.length !== 6) {
    return { h: 220, s: 100, l: 63 }; // Default to classic blue
  }
  const r = parseInt(c.substring(0, 2), 16) / 255;
  const g = parseInt(c.substring(2, 4), 16) / 255;
  const b = parseInt(c.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

function hslToHex(h: number, s: number, l: number): string {
  h /= 360; s /= 100; l /= 100;
  let r = l, g = l, b = l;
  if (s !== 0) {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  const toHex = (c: number) => {
    const hexVal = Math.round(c * 255).toString(16);
    return hexVal.length === 1 ? '0' + hexVal : hexVal;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

interface CustomColorPickerProps {
  color: string;
  onChange: (newColor: string) => void;
}

const CustomColorPicker: React.FC<CustomColorPickerProps> = ({ color, onChange }) => {
  const [hsl, setHsl] = useState(() => hexToHsl(color));
  const [tempHex, setTempHex] = useState(color);

  useEffect(() => {
    setHsl(hexToHsl(color));
    setTempHex(color);
  }, [color]);

  const handleHslChange = (h: number, s: number, l: number) => {
    const nextHsl = { h, s, l };
    setHsl(nextHsl);
    const hex = hslToHex(h, s, l);
    setTempHex(hex);
    onChange(hex);
  };

  const handleHexInput = (val: string) => {
    setTempHex(val);
    let cleaned = val.trim();
    if (cleaned && !cleaned.startsWith('#')) {
      cleaned = '#' + cleaned;
    }
    if (/^#[0-9a-fA-F]{3}$|^#[0-9a-fA-F]{6}$/.test(cleaned)) {
      onChange(cleaned.toUpperCase());
    }
  };

  const presets = [
    '#446DFF', '#3562FF', '#2E62F6', '#E16E53', 
    '#FF6B00', '#8B5CF6', '#EF4444', '#10B981', 
    '#F59E0B', '#737FB1', '#9EABB8', '#111827'
  ];

  return (
    <div className="space-y-3.5">
      {/* Visual Sliders or text field info */}
      <div className="flex items-center gap-3">
        {/* Color preview swatch */}
        <div 
          className="w-12 h-12 rounded-2xl border border-gray-100 shadow-sm flex-shrink-0 relative transition-transform" 
          style={{ backgroundColor: color }}
        />
        {/* Color HEX input text */}
        <div className="relative flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold font-mono">#</span>
          <input 
            type="text"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl pl-8 pr-4 py-3 text-sm font-bold font-mono outline-none focus:border-purple-500 transition-colors uppercase text-gray-800"
            value={tempHex.startsWith('#') ? tempHex.slice(1) : tempHex}
            onChange={(e) => handleHexInput(e.target.value)}
            placeholder="HEX"
            maxLength={7}
          />
        </div>
      </div>

      {/* Grid of Preset Colors */}
      <div className="grid grid-cols-6 gap-2">
        {presets.map(c => {
          const isSelected = color.toUpperCase() === c.toUpperCase();
          return (
            <button
              key={c}
              onClick={() => {
                const hex = c.toUpperCase();
                setTempHex(hex);
                onChange(hex);
              }}
              style={{ backgroundColor: c }}
              className={`h-8 rounded-xl border flex items-center justify-center transition-all ${
                isSelected 
                  ? 'border-black scale-110 shadow-md ring-2 ring-purple-500/20' 
                  : 'border-transparent hover:scale-105 hover:shadow-sm'
              }`}
              title={c}
            >
              {isSelected && (
                <div className="w-2 h-2 rounded-full bg-white mix-blend-difference" />
              )}
            </button>
          );
        })}
      </div>

      {/* Custom Color Sliders (HSL) - Premium adjustment without any native popups! */}
      <div className="space-y-2 mt-2 bg-gray-50/70 p-3 rounded-2xl border border-gray-100/50">
        {/* Hue Slider */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase">
            <span>色相 (Hue)</span>
            <span className="font-mono text-gray-500">{hsl.h}°</span>
          </div>
          <input 
            type="range"
            min="0"
            max="360"
            style={{
              background: 'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)'
            }}
            className="w-full h-3 rounded-lg appearance-none cursor-pointer accent-purple-500"
            value={hsl.h}
            onChange={(e) => handleHslChange(Number(e.target.value), hsl.s, hsl.l)}
          />
        </div>

        {/* Saturation Slider */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase">
            <span>饱和度 (Saturation)</span>
            <span className="font-mono text-gray-500">{hsl.s}%</span>
          </div>
          <input 
            type="range"
            min="0"
            max="100"
            style={{
              background: `linear-gradient(to right, #808080, ${hslToHex(hsl.h, 100, 50)})`
            }}
            className="w-full h-3 rounded-lg appearance-none cursor-pointer accent-purple-500"
            value={hsl.s}
            onChange={(e) => handleHslChange(hsl.h, Number(e.target.value), hsl.l)}
          />
        </div>

        {/* Lightness Slider */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase">
            <span>亮度 (Lightness)</span>
            <span className="font-mono text-gray-500">{hsl.l}%</span>
          </div>
          <input 
            type="range"
            min="0"
            max="100"
            style={{
              background: `linear-gradient(to right, #000000 0%, ${hslToHex(hsl.h, hsl.s, 50)} 50%, #ffffff 100%)`
            }}
            className="w-full h-3 rounded-lg appearance-none cursor-pointer accent-purple-500"
            value={hsl.l}
            onChange={(e) => handleHslChange(hsl.h, hsl.s, Number(e.target.value))}
          />
        </div>
      </div>
    </div>
  );
};

interface MarkerProps {
  marker: Marker;
  onUpdate: (id: string, updates: Partial<Marker>) => void;
  onDelete: (id: string) => void;
  onEdit: (marker: Marker) => void;
  isActive: boolean;
  onActivate: (id: string | null) => void;
  key?: React.Key;
}

const HoldButton = ({ 
  onMove, 
  icon, 
  className 
}: { 
  onMove: (step: number) => void; 
  icon: React.ReactNode; 
  className: string 
}) => {
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const speedRef = useRef(0.05);

  const startHolding = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLButtonElement).setPointerCapture(e.pointerId);
    speedRef.current = 0.05; // Pixel-level precision on start
    onMove(speedRef.current);
    
    timerRef.current = setTimeout(() => {
      let ticks = 0;
      intervalRef.current = setInterval(() => {
        ticks++;
        // Accelerate quickly and smoothly during holding, with a high speed cap
        if (ticks > 4) {
          speedRef.current = Math.min(1.8, speedRef.current + 0.12);
        } else {
          speedRef.current = Math.min(1.8, speedRef.current + 0.03);
        }
        onMove(speedRef.current);
      }, 30);
    }, 250);
  };

  const stopHolding = (e: React.PointerEvent) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    try {
      (e.currentTarget as HTMLButtonElement).releasePointerCapture(e.pointerId);
    } catch (err) {
      // Ignore if already released
    }
  };

  return (
    <button
      onPointerDown={startHolding}
      onPointerUp={stopHolding}
      onPointerLeave={stopHolding}
      onContextMenu={(e) => e.preventDefault()}
      className={className}
    >
      {icon}
    </button>
  );
};

const ControlPad = ({ 
  onMove, 
  onClose 
}: { 
  onMove: (dx: number, dy: number) => void; 
  onClose: () => void;
}) => {
  return (
    <motion.div 
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      className="absolute -top-40 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 z-[110] bg-white shadow-2xl p-2.5 rounded-3xl border border-gray-100 pointer-events-auto select-none"
      onClick={(e) => e.stopPropagation()}
    >
      <HoldButton 
        onMove={(s) => onMove(0, -s)}
        icon={<ChevronUp size={22} />}
        className="w-11 h-11 flex items-center justify-center bg-gray-50 hover:bg-blue-500 hover:text-white rounded-xl transition-colors active:scale-90"
      />
      <div className="flex gap-1 items-center">
        <HoldButton 
          onMove={(s) => onMove(-s, 0)}
          icon={<ChevronLeft size={22} />}
          className="w-11 h-11 flex items-center justify-center bg-gray-50 hover:bg-blue-500 hover:text-white rounded-xl transition-colors active:scale-90"
        />
        <button 
          onClick={onClose}
          className="w-11 h-11 flex items-center justify-center bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all active:scale-75 mx-1"
        >
          <X size={20} />
        </button>
        <HoldButton 
          onMove={(s) => onMove(s, 0)}
          icon={<ChevronRight size={22} />}
          className="w-11 h-11 flex items-center justify-center bg-gray-50 hover:bg-blue-500 hover:text-white rounded-xl transition-colors active:scale-90"
        />
      </div>
      <HoldButton 
        onMove={(s) => onMove(0, s)}
        icon={<ChevronDown size={22} />}
        className="w-11 h-11 flex items-center justify-center bg-gray-50 hover:bg-blue-500 hover:text-white rounded-xl transition-colors active:scale-90"
      />
    </motion.div>
  );
};

const DraggableMarker = ({ 
  marker, 
  onUpdate, 
  onDelete,
  onEdit,
  isActive,
  onActivate
}: MarkerProps) => {
  const pressTimer = useRef<NodeJS.Timeout | null>(null);
  const [isPressing, setIsPressing] = useState(false);

  const startPress = (e: React.PointerEvent) => {
    e.stopPropagation();
    setIsPressing(true);
    pressTimer.current = setTimeout(() => {
      onActivate(marker.id);
      setIsPressing(false);
    }, 600); // 600ms hold threshold
  };

  const cancelPress = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
    setIsPressing(false);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isActive) onEdit(marker);
  };

  return (
    <div
      style={{ 
        position: 'absolute',
        top: `${marker.y}%`,
        left: `${marker.x}%`,
        zIndex: isActive ? 100 : 50,
        opacity: marker.opacity ?? 1,
        transform: 'translate(-50%, -50%)',
        touchAction: 'none'
      }}
      className="select-none relative"
      onPointerDown={startPress}
      onPointerUp={cancelPress}
      onPointerLeave={cancelPress}
      onContextMenu={(e) => e.preventDefault()}
      onClick={handleClick}
    >
      <AnimatePresence>
        {isActive && (
          <ControlPad 
            onMove={(dx, dy) => {
              onUpdate(marker.id, { 
                x: Math.max(0, Math.min(100, marker.x + dx)), 
                y: Math.max(0, Math.min(100, marker.y + dy)) 
              });
            }}
            onClose={() => onActivate(null)}
          />
        )}
      </AnimatePresence>

      <button 
        onClick={(e) => {
          e.stopPropagation();
          onDelete(marker.id);
        }}
        className="absolute -top-4 -right-4 bg-red-500 text-white rounded-full p-1 opacity-0 hover:opacity-100 transition-opacity z-[60]"
      >
        <Trash2 size={10} />
      </button>

      <motion.div
        animate={isPressing ? { scale: 1.2, opacity: 0.7 } : { scale: 1, opacity: 1 }}
        style={{
          fontSize: `${marker.fontSize}px`,
          fontWeight: marker.fontWeight,
          color: marker.color,
          lineHeight: 1.2,
          fontFamily: marker.fontFamily || 'inherit'
        }}
        className={`px-1 rounded border-2 transition-all ${
          isActive ? 'border-purple-500 bg-purple-50/50 scale-105' : 'border-transparent hover:border-red-400/40'
        } whitespace-nowrap`}
      >
        {marker.text}
      </motion.div>
    </div>
  );
};

// --- Main Application ---

export default function App() {
  const [appBg, setAppBg] = useState<string | null>(null);
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [showToolbar, setShowToolbar] = useState(true);
  const [editingMarker, setEditingMarker] = useState<Marker | null>(null);
  const [activeControlId, setActiveControlId] = useState<string | null>(null);
  const appBgInputRef = useRef<HTMLInputElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Persistence
  useEffect(() => {
    try {
      const savedState = localStorage.getItem("markerAppState_v6");
      if (savedState) {
        const parsed = JSON.parse(savedState);
        if (parsed.appBg) setAppBg(parsed.appBg);
        if (parsed.markers) {
          setMarkers(parsed.markers);
        }
      }
    } catch (e) {
      console.error("Load state error:", e);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("markerAppState_v6", JSON.stringify({ appBg, markers }));
    } catch (e) {
      console.error("Save state error:", e);
    }
  }, [isLoaded, appBg, markers]);

  // Actions
  const addMarker = (type: Marker['type']) => {
    let initialText = "100517225927";
    let initialFontSize = 14;
    let initialFontWeight: string | number = 400;
    let initialColor = "#9EABB8";

    if (type === 'personal-earn') {
      // 总收益
      initialText = "3677.98";
      initialFontSize = 36;
      initialFontWeight = 800;
      initialColor = "#FFFFFF";
    } else if (type === 'year-earn') {
      // 今日收益
      initialText = "9.39";
      initialFontSize = 18;
      initialFontWeight = 700;
      initialColor = "#FFFFFF";
    } else if (type === 'item-earn') {
      // 合计收益
      initialText = "9.39元";
      initialFontSize = 16;
      initialFontWeight = 700;
      initialColor = "#446DFF";
    } else if (type === 'info') {
      // 收益
      initialText = "1.39";
      initialFontSize = 14;
      initialFontWeight = 700;
      initialColor = "#E16E53";
    } else if (type === 'settle-date') {
      // 结算日期
      initialText = "2026-06-27";
      initialFontSize = 13;
      initialFontWeight = 400;
      initialColor = "#737FB1";
    } else if (type === 'update-date') {
      // 更新日期
      initialText = "2026-06-27";
      initialFontSize = 13;
      initialFontWeight = 400;
      initialColor = "#9EABB8";
    }

    const newMarker: Marker = {
      id: Math.random().toString(36).substring(7),
      text: initialText,
      x: 50, // Center
      y: 45 + markers.length * 2, // Simple layered start
      fontSize: initialFontSize,
      fontWeight: initialFontWeight,
      color: initialColor,
      opacity: 1,
      type
    };
    setMarkers([...markers, newMarker]);
    setActiveControlId(newMarker.id); 
  };

  const updateMarker = (id: string, updates: Partial<Marker>) => {
    setMarkers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const deleteMarker = (id: string) => {
    setMarkers(prev => prev.filter(m => m.id !== id));
    if (activeControlId === id) setActiveControlId(null);
  };

  return (
    <div className="h-screen w-full flex flex-col bg-white overflow-hidden font-sans relative">
      
      {/* Invisible Toggle Area (Secret trigger in top-right) */}
      <div 
        onClick={() => setShowToolbar(!showToolbar)}
        className="fixed top-0 right-0 z-[110] w-16 h-16 cursor-default opacity-0"
        title="Toggle Menu"
      />

      {/* Top Controls Bar (Toggleable) */}
      <motion.div 
        initial={false}
        animate={{ y: showToolbar ? 0 : -100, opacity: showToolbar ? 1 : 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 100 }}
        className="h-20 bg-white shadow-2xl border-b border-gray-100 px-6 flex items-center justify-center gap-4 z-[100] absolute top-4 left-4 right-4 mx-auto max-w-xl rounded-3xl"
      >
        <button 
          onClick={() => appBgInputRef.current?.click()}
          className="flex flex-col items-center justify-center bg-gray-900 text-white hover:bg-black px-4 py-2 rounded-2xl text-sm font-medium transition-all active:scale-95 shadow-sm"
        >
          <Layout size={18} />
          <span className="text-[11px] mt-1">上传背景图</span>
        </button>
        
        <div className="w-[1px] h-8 bg-gray-100 mx-1" />

        <div className="flex items-center gap-1.5 md:gap-2">
          <button 
            onClick={() => addMarker('personal-earn')}
            className="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-2xl bg-purple-50 text-purple-600 hover:bg-purple-100 transition-all font-bold text-[10px] text-center"
          >
            <Coins size={16} />
            <span className="mt-1">总收益</span>
          </button>
          <button 
            onClick={() => addMarker('year-earn')}
            className="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-2xl bg-orange-50 text-orange-600 hover:bg-orange-100 transition-all font-bold text-[10px] text-center"
          >
            <TrendingUp size={16} />
            <span className="mt-1">今日收益</span>
          </button>
          <button 
            onClick={() => addMarker('item-earn')}
            className="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-2xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all font-bold text-[10px] text-center"
          >
            <DollarSign size={16} />
            <span className="mt-1">合计收益</span>
          </button>
          <button 
            onClick={() => addMarker('info')}
            className="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-2xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all font-bold text-[10px] text-center"
          >
            <Plus size={16} />
            <span className="mt-1">收益</span>
          </button>
          <button 
            onClick={() => addMarker('settle-date')}
            className="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-2xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-all font-bold text-[10px] text-center"
          >
            <Calendar size={16} />
            <span className="mt-1">结算日期</span>
          </button>
        </div>

        <div className="w-[1px] h-8 bg-gray-100 mx-1" />

        <button 
          onClick={() => {
            if(confirm("确定清空吗？")) setMarkers([]);
          }}
          className="text-gray-300 hover:text-red-400 p-2 rounded-2xl hover:bg-red-50 transition-all flex flex-col items-center"
        >
          <RotateCcw size={18} />
        </button>
      </motion.div>

      {/* Marker Editing Modal */}
      {editingMarker && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[32px] p-6 w-full max-w-[360px] shadow-2xl max-h-[92vh] overflow-y-auto hide-scrollbar"
          >
            <h3 className="text-xl font-bold mb-5 text-gray-900">编辑内容</h3>
            
            <div className="space-y-5">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">文本内容</label>
                <input 
                  autoFocus
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-lg outline-none focus:border-purple-500 transition-colors"
                  value={editingMarker.text}
                  onChange={(e) => setEditingMarker({ ...editingMarker, text: e.target.value })}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">字号 ({editingMarker.fontSize}px)</label>
                <div className="flex gap-4 items-center">
                  <input 
                    type="range"
                    min="8"
                    max="80"
                    className="flex-1 accent-purple-500 h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer"
                    value={editingMarker.fontSize}
                    onChange={(e) => setEditingMarker({ ...editingMarker, fontSize: Number(e.target.value) })}
                  />
                  <span className="text-sm font-bold bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl min-w-[50px] text-center text-gray-700 font-mono">
                    {editingMarker.fontSize}px
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">文字颜色</label>
                <CustomColorPicker 
                  color={editingMarker.color} 
                  onChange={(c) => setEditingMarker({ ...editingMarker, color: c })}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">更改字体</label>
                <select
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 outline-none focus:border-purple-500 transition-colors text-sm cursor-pointer appearance-none font-medium"
                  style={{ 
                    backgroundImage: 'url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23A0AEC0\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M6 9l6 6 6-6\'/%3E%3C/svg%3E")', 
                    backgroundPosition: 'right 16px center', 
                    backgroundSize: '16px', 
                    backgroundRepeat: 'no-repeat' 
                  }}
                  value={editingMarker.fontFamily || ''}
                  onChange={(e) => setEditingMarker({ ...editingMarker, fontFamily: e.target.value })}
                >
                  {FONTS.map(f => (
                    <option key={f.name} value={f.value}>{f.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">字体粗细</label>
                <select
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 outline-none focus:border-purple-500 transition-colors text-sm cursor-pointer appearance-none font-medium"
                  style={{ 
                    backgroundImage: 'url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23A0AEC0\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M6 9l6 6 6-6\'/%3E%3C/svg%3E")', 
                    backgroundPosition: 'right 16px center', 
                    backgroundSize: '16px', 
                    backgroundRepeat: 'no-repeat' 
                  }}
                  value={editingMarker.fontWeight || 400}
                  onChange={(e) => {
                    const val = e.target.value;
                    const numVal = Number(val);
                    setEditingMarker({ ...editingMarker, fontWeight: isNaN(numVal) ? val : numVal });
                  }}
                >
                  {WEIGHTS.map(w => (
                    <option key={w.name} value={w.value}>{w.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">透明度 ({(editingMarker.opacity * 100).toFixed(0)}%)</label>
                <input 
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  className="w-full accent-purple-500 h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer mt-2"
                  value={editingMarker.opacity}
                  onChange={(e) => setEditingMarker({ ...editingMarker, opacity: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button 
                onClick={() => setEditingMarker(null)}
                className="flex-1 bg-gray-100 text-gray-500 py-3.5 rounded-2xl font-bold transition-all active:scale-95"
              >
                取消
              </button>
              <button 
                onClick={() => {
                  updateMarker(editingMarker.id, { 
                    text: editingMarker.text, 
                    fontSize: editingMarker.fontSize,
                    color: editingMarker.color,
                    opacity: editingMarker.opacity,
                    fontWeight: editingMarker.fontWeight,
                    fontFamily: editingMarker.fontFamily
                  });
                  setEditingMarker(null);
                }}
                className="flex-1 bg-[#6A5AFA] text-white py-3.5 rounded-2xl font-bold shadow-lg shadow-purple-500/30 transition-all active:scale-95"
              >
                保存修改
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Main Canvas Scroll Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden bg-white relative scroll-smooth hide-scrollbar flex flex-col items-center">
        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          ref={appBgInputRef} 
          onChange={(e) => {
            if (e.target.files?.[0]) {
              const reader = new FileReader();
              reader.onload = (ev) => ev.target?.result && setAppBg(ev.target.result as string);
              reader.readAsDataURL(e.target.files[0]);
            }
          }}
        />

        {/* The Frame Container - Occupies full width on mobile, max width on desktop */}
        <div className="relative w-full max-w-[450px] min-h-full bg-white flex flex-col">
          {appBg ? (
            <div className="relative w-full h-auto">
              <img 
                src={appBg} 
                className="w-full h-auto block pointer-events-none select-none" 
                alt="bg"
              />
              
              {/* Markers Layer */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="relative w-full h-full pointer-events-auto">
                  {markers.map(m => (
                    <DraggableMarker 
                      key={m.id} 
                      marker={m} 
                      onUpdate={updateMarker} 
                      onDelete={deleteMarker} 
                      onEdit={setEditingMarker}
                      isActive={activeControlId === m.id}
                      onActivate={setActiveControlId}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div 
              className="flex-1 w-full flex flex-col items-center justify-center p-12 text-center cursor-pointer group min-h-screen"
              onClick={() => appBgInputRef.current?.click()}
            >
              <div className="w-24 h-24 bg-gray-50 rounded-[40px] flex items-center justify-center mb-8 border border-gray-100 group-hover:scale-110 group-hover:bg-purple-50 transition-all duration-500 shadow-sm">
                <Layout size={44} className="text-gray-300 group-hover:text-purple-400 transition-colors" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4 tracking-tight">上传背景图</h2>
              <p className="text-gray-400 text-base leading-relaxed max-w-xs mx-auto mb-10">
                图片将铺满屏幕宽度显示<br/>
                右上角隐藏区域可触发菜单
              </p>
              
              <div className="flex items-center gap-3 text-xs text-purple-600 bg-purple-50 px-6 py-2.5 rounded-full border border-purple-100 uppercase tracking-widest font-bold">
                <MousePointer2 size={14} />
                点击此处开始
              </div>
            </div>
          )}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
