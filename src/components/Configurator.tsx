'use client';

import React, { useState, useEffect } from 'react';
import { calculateCamBalkon, WingCalculation } from '../utils/calculator';
import { dbService, ProfileSystem, Calculation } from '../utils/supabaseClient';
import { 
  Ruler, 
  Layers, 
  TrendingUp, 
  Save, 
  Printer, 
  Check, 
  RefreshCw, 
  ChevronRight, 
  Info,
  Maximize2,
  Trash2
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ConfiguratorProps {
  profiles: ProfileSystem[];
  onCalculationSaved: () => void;
  selectedProfileId?: string;
}

export default function Configurator({ profiles, onCalculationSaved, selectedProfileId }: ConfiguratorProps) {
  // Configurator Parameters
  const [width, setWidth] = useState<number>(3500);
  const [height, setHeight] = useState<number>(1900);
  const [wingCount, setWingCount] = useState<number>(7);
  const [direction, setDirection] = useState<'LEFT' | 'RIGHT' | 'SPLIT'>('LEFT');
  const [customerName, setCustomerName] = useState<string>('');
  const [projectTag, setProjectTag] = useState<string>('Salon Balkonu');
  
  // Profile Selection
  const [selectedProfile, setSelectedProfile] = useState<ProfileSystem | null>(null);
  
  // Custom Overrides (when user wants to manually tune values)
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [customTopDrop, setCustomTopDrop] = useState<number>(110);
  const [customBottomDrop, setCustomBottomDrop] = useState<number>(65);
  const [customClearance, setCustomClearance] = useState<number>(4.5);
  const [customFirstOffset, setCustomFirstOffset] = useState<number>(60);
  const [customLastOffset, setCustomLastOffset] = useState<number>(20);

  // Computed Wings State
  const [wings, setWings] = useState<WingCalculation[]>([]);
  
  // Interactive Hover & Focus State
  const [hoveredWing, setHoveredWing] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [showPrintView, setShowPrintView] = useState<boolean>(false);

  // Set initial selected profile
  useEffect(() => {
    if (profiles.length > 0) {
      const initial = selectedProfileId 
        ? profiles.find(p => p.id === selectedProfileId) || profiles[0]
        : profiles[0];
      setSelectedProfile(initial);
    }
  }, [profiles, selectedProfileId]);

  // Sync custom overrides when selected profile changes
  useEffect(() => {
    if (selectedProfile) {
      setCustomTopDrop(Number(selectedProfile.top_profile_drop_mm));
      setCustomBottomDrop(Number(selectedProfile.bottom_profile_drop_mm));
      setCustomClearance(Number(selectedProfile.horizontal_clearance_mm));
      setCustomFirstOffset(Number(selectedProfile.first_wing_offset_mm));
      setCustomLastOffset(Number(selectedProfile.last_wing_offset_mm));
    }
  }, [selectedProfile]);

  // Recalculate wings dynamically
  useEffect(() => {
    const specs = {
      top_profile_drop_mm: isCustomMode ? customTopDrop : Number(selectedProfile?.top_profile_drop_mm || 110),
      bottom_profile_drop_mm: isCustomMode ? customBottomDrop : Number(selectedProfile?.bottom_profile_drop_mm || 65),
      horizontal_clearance_mm: isCustomMode ? customClearance : Number(selectedProfile?.horizontal_clearance_mm || 4.5),
      first_wing_offset_mm: isCustomMode ? customFirstOffset : Number(selectedProfile?.first_wing_offset_mm || 60),
      last_wing_offset_mm: isCustomMode ? customLastOffset : Number(selectedProfile?.last_wing_offset_mm || 20),
    };

    const result = calculateCamBalkon(width, height, wingCount, specs);
    setWings(result);
  }, [width, height, wingCount, selectedProfile, isCustomMode, customTopDrop, customBottomDrop, customClearance, customFirstOffset, customLastOffset]);

  // Handle Save
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      alert('Lütfen müşteri adını girin.');
      return;
    }

    setIsSaving(true);
    try {
      await dbService.addCalculation({
        customer_name: customerName,
        project_tag: projectTag,
        total_width_mm: width,
        total_height_mm: height,
        wing_count: wingCount,
        direction: direction,
        system_id: selectedProfile?.id || null,
        calculated_data: {
          wings,
          specs: {
            top_profile_drop_mm: isCustomMode ? customTopDrop : Number(selectedProfile?.top_profile_drop_mm),
            bottom_profile_drop_mm: isCustomMode ? customBottomDrop : Number(selectedProfile?.bottom_profile_drop_mm),
            horizontal_clearance_mm: isCustomMode ? customClearance : Number(selectedProfile?.horizontal_clearance_mm),
            first_wing_offset_mm: isCustomMode ? customFirstOffset : Number(selectedProfile?.first_wing_offset_mm),
            last_wing_offset_mm: isCustomMode ? customLastOffset : Number(selectedProfile?.last_wing_offset_mm),
          }
        }
      });

      // Blast colorful confetti!
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.8 },
        colors: ['#06b6d4', '#f59e0b', '#3b82f6']
      });

      setCustomerName('');
      setProjectTag('Yeni Balkon');
      onCalculationSaved();
    } catch (err) {
      console.error(err);
      alert('Sipariş kaydedilirken bir hata oluştu.');
    } finally {
      setIsSaving(false);
    }
  };

  // Helper values
  const activeSpecs = {
    top: isCustomMode ? customTopDrop : Number(selectedProfile?.top_profile_drop_mm || 110),
    bottom: isCustomMode ? customBottomDrop : Number(selectedProfile?.bottom_profile_drop_mm || 65),
    clearance: isCustomMode ? customClearance : Number(selectedProfile?.horizontal_clearance_mm || 4.5),
    first: isCustomMode ? customFirstOffset : Number(selectedProfile?.first_wing_offset_mm || 60),
    last: isCustomMode ? customLastOffset : Number(selectedProfile?.last_wing_offset_mm || 20),
  };

  const netHeight = Math.max(0, height - (activeSpecs.top + activeSpecs.bottom));
  const totalClearances = wingCount * activeSpecs.clearance;

  return (
    <div className="space-y-6">
      {/* 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Controls Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
              <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
                <Ruler className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white tracking-wide">Ölçü ve Parametre Girişi</h3>
                <p className="text-xs text-slate-400">Milimetrik imalat değerleri</p>
              </div>
            </div>

            {/* Slider / Numeric Controls */}
            <div className="space-y-4">
              {/* Width */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Toplam Genişlik (mm)</label>
                  <span className="text-sm font-bold text-amber-500 font-mono">{width} mm</span>
                </div>
                <div className="flex space-x-3 items-center">
                  <input 
                    type="range" 
                    min="1000" 
                    max="10000" 
                    step="10"
                    value={width} 
                    onChange={(e) => setWidth(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    value={width}
                    onChange={(e) => setWidth(Math.max(0, Number(e.target.value)))}
                    className="w-20 px-2 py-1 bg-slate-950 border border-slate-800 text-slate-200 text-right font-mono rounded text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Height */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Toplam Yükseklik (mm)</label>
                  <span className="text-sm font-bold text-amber-500 font-mono">{height} mm</span>
                </div>
                <div className="flex space-x-3 items-center">
                  <input 
                    type="range" 
                    min="800" 
                    max="3500" 
                    step="10"
                    value={height} 
                    onChange={(e) => setHeight(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(Math.max(0, Number(e.target.value)))}
                    className="w-20 px-2 py-1 bg-slate-950 border border-slate-800 text-slate-200 text-right font-mono rounded text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Wing Count */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Kanat (Panel) Sayısı</label>
                  <span className="text-sm font-bold text-cyan-400 font-mono">{wingCount} Kanat</span>
                </div>
                <div className="flex space-x-3 items-center">
                  <input 
                    type="range" 
                    min="2" 
                    max="15" 
                    value={wingCount} 
                    onChange={(e) => setWingCount(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    value={wingCount}
                    onChange={(e) => setWingCount(Math.max(1, Number(e.target.value)))}
                    className="w-20 px-2 py-1 bg-slate-950 border border-slate-800 text-slate-200 text-right font-mono rounded text-sm focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* System & Brand Select */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Profil Sistemi</label>
                  <select
                    value={selectedProfile?.id || ''}
                    onChange={(e) => {
                      const prof = profiles.find(p => p.id === e.target.value);
                      if (prof) {
                        setSelectedProfile(prof);
                        setIsCustomMode(false);
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-sm focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    {profiles.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.brand_name} - {p.system_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Katlanma Yönü</label>
                  <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                    {(['LEFT', 'RIGHT', 'SPLIT'] as const).map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => setDirection(dir)}
                        className={`text-xs py-1 rounded font-bold transition-all ${
                          direction === dir 
                            ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-extrabold shadow' 
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {dir === 'LEFT' ? 'Sol' : dir === 'RIGHT' ? 'Sağ' : 'Ortadan'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Custom Clearance / Drop Overrides Toggle */}
            <div className="border-t border-slate-800/80 pt-4">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Manuel Düşüm Ayarları</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={isCustomMode}
                    onChange={(e) => setIsCustomMode(e.target.checked)}
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500 peer-checked:after:bg-slate-900 peer-checked:after:border-transparent"></div>
                </label>
              </div>

              {isCustomMode && (
                <div className="grid grid-cols-2 gap-3 bg-slate-950/50 p-3 rounded-xl border border-slate-800/60 text-xs text-slate-300 animate-fadeIn">
                  <div>
                    <label className="block text-slate-500 mb-1">Üst Profil Düşüm (mm)</label>
                    <input 
                      type="number"
                      value={customTopDrop}
                      onChange={(e) => setCustomTopDrop(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded font-mono text-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Alt Profil Düşüm (mm)</label>
                    <input 
                      type="number"
                      value={customBottomDrop}
                      onChange={(e) => setCustomBottomDrop(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded font-mono text-amber-500"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-slate-500 mb-1">Kanat Boşluğu (Dikey Fitil) (mm)</label>
                    <input 
                      type="number"
                      step="0.1"
                      value={customClearance}
                      onChange={(e) => setCustomClearance(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded font-mono text-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">İlk Kanat Genişlik +/-</label>
                    <input 
                      type="number"
                      value={customFirstOffset}
                      onChange={(e) => setCustomFirstOffset(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Son Kanat Genişlik +/-</label>
                    <input 
                      type="number"
                      value={customLastOffset}
                      onChange={(e) => setCustomLastOffset(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded font-mono"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Save to Supabase DB Card */}
            <form onSubmit={handleSave} className="border-t border-slate-800/80 pt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Müşteri Adı</label>
                  <input 
                    type="text"
                    required
                    placeholder="Müşteri Adı Soyadı"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-sm focus:outline-none focus:border-amber-500 placeholder-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Poz / Balkon Adı</label>
                  <input 
                    type="text"
                    placeholder="Mutfak Balkonu"
                    value={projectTag}
                    onChange={(e) => setProjectTag(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-sm focus:outline-none focus:border-amber-500 placeholder-slate-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold rounded-xl flex items-center justify-center space-x-2 hover:opacity-90 active:scale-95 transition disabled:opacity-50 cursor-pointer shadow-lg shadow-orange-500/10"
              >
                {isSaving ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    <span>Hesaplamayı Kaydet (Supabase)</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Visual SVG Drawing & Cutting List */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Schematic Drawing Frame */}
          <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Layers className="w-5 h-5 text-cyan-400" />
                <h4 className="text-md font-bold text-white tracking-wide">Dinamik Şematik Çizim</h4>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowPrintView(true)}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold flex items-center space-x-1 cursor-pointer transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>İmalat Fişi</span>
                </button>
                <div className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xxs tracking-wider uppercase font-bold rounded">
                  Saf SVG Motoru
                </div>
              </div>
            </div>

            {/* Responsive SVG Container */}
            <div className="border border-slate-800/80 rounded-xl bg-[#090d16] p-4 flex justify-center items-center overflow-x-auto select-none relative group min-h-[300px]">
              
              {/* Overlay panel info details */}
              {hoveredWing !== null && wings[hoveredWing] && (
                <div className="absolute top-4 left-4 bg-slate-950/90 border border-slate-800 px-3 py-2 rounded-xl text-xs space-y-0.5 shadow-2xl animate-fadeIn">
                  <div className="text-slate-400 font-semibold">Kanat #{wings[hoveredWing].wingNumber}</div>
                  <div className="text-white font-bold text-sm">Genişlik: <span className="text-cyan-400">{wings[hoveredWing].width} mm</span></div>
                  <div className="text-white font-bold text-sm">Yükseklik: <span className="text-cyan-400">{wings[hoveredWing].height} mm</span></div>
                  <div className="text-[10px] text-slate-500 italic mt-0.5">
                    {wings[hoveredWing].isFixed ? 'Çıkış Kanadı (Sabit)' : 'Hareketli Katlanır'}
                  </div>
                </div>
              )}

              {/* Dynamic SVG Drawing */}
              <svg 
                width="100%" 
                height="320" 
                viewBox={`0 0 ${width + 300} ${height + 250}`} 
                className="max-w-full h-auto"
                style={{ transform: 'translate3d(0,0,0)' }}
              >
                <defs>
                  {/* Glass Sheen Shimmer Gradient */}
                  <linearGradient id="glassGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.12" />
                    <stop offset="30%" stopColor="#22d3ee" stopOpacity="0.08" />
                    <stop offset="70%" stopColor="#ffffff" stopOpacity="0.03" />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.08" />
                  </linearGradient>
                  
                  {/* Hover Glass Gradient */}
                  <linearGradient id="glassHoverGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.05" />
                  </linearGradient>

                  {/* Metallic Frame Gradient */}
                  <linearGradient id="metallicFrame" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#475569" />
                    <stop offset="30%" stopColor="#64748b" />
                    <stop offset="70%" stopColor="#334155" />
                    <stop offset="100%" stopColor="#1e293b" />
                  </linearGradient>
                </defs>

                {/* Grid Grid Backdrop */}
                <rect x="0" y="0" width={width + 300} height={height + 250} fill="none" />

                {/* 1. Üst Kasa Alüminyum Profil (Gradient fill & outline) */}
                <rect x="100" y="50" width={width} height="40" fill="url(#metallicFrame)" stroke="#0f172a" strokeWidth="2" rx="4" />
                <line x1="100" y1="70" x2={width + 100} y2="70" stroke="#94a3b8" strokeOpacity="0.2" strokeWidth="1" />

                {/* 2. Alt Kasa Alüminyum Profil */}
                <rect x="100" y={height + 10} width={width} height="40" fill="url(#metallicFrame)" stroke="#0f172a" strokeWidth="2" rx="4" />
                <line x1="100" y1={height + 30} x2={width + 100} y2={height + 30} stroke="#94a3b8" strokeOpacity="0.2" strokeWidth="1" />

                {/* 3. Cam Kanatlar */}
                {wings.map((wing, index) => {
                  const previousWingsWidth = wings.slice(0, index).reduce((sum, w) => sum + w.width, 0);
                  const startX = 100 + previousWingsWidth;
                  const wingWidth = wing.width;
                  const isHovered = hoveredWing === index;

                  return (
                    <g 
                      key={wing.wingNumber}
                      onMouseEnter={() => setHoveredWing(index)}
                      onMouseLeave={() => setHoveredWing(null)}
                      className="cursor-pointer transition-all duration-300"
                    >
                      {/* Glass panel block */}
                      <rect 
                        x={startX} 
                        y="90" 
                        width={wingWidth} 
                        height={height - 80} 
                        fill={isHovered ? "url(#glassHoverGradient)" : "url(#glassGradient)"}
                        stroke={isHovered ? "#f59e0b" : "#22d3ee"} 
                        strokeOpacity={isHovered ? "0.9" : "0.5"}
                        strokeWidth={isHovered ? "3.5" : "2"}
                        rx="2"
                      />

                      {/* Glass Sheen diagonals */}
                      <line x1={startX + 10} y1="120" x2={startX + Math.min(wingWidth - 10, 50)} y2="160" stroke={isHovered ? "#f59e0b" : "#ffffff"} strokeOpacity="0.15" strokeWidth="1.5" />
                      <line x1={startX + 20} y1="110" x2={startX + Math.min(wingWidth - 10, 40)} y2="130" stroke={isHovered ? "#f59e0b" : "#ffffff"} strokeOpacity="0.15" strokeWidth="1.5" />
                      
                      {/* Kanat Numarası (Premium cyber label format) */}
                      <circle cx={startX + 30} cy="130" r="16" fill="#0f172a" stroke={isHovered ? "#f59e0b" : "#38bdf8"} strokeWidth="1.5" />
                      <text 
                        x={startX + 30} 
                        y="135" 
                        fontSize="14" 
                        fontWeight="bold" 
                        fill={isHovered ? "#f59e0b" : "#38bdf8"} 
                        textAnchor="middle"
                        fontFamily="monospace"
                      >
                        {wing.wingNumber}
                      </text>

                      {/* Net Cam Ölçüsü Metni (Örn: 485 x 1725) */}
                      <text 
                        x={startX + (wingWidth / 2)} 
                        y={height / 2 + 30} 
                        fontSize="26" 
                        fontWeight="bold"
                        fill={isHovered ? "#f59e0b" : "#e2e8f0"} 
                        textAnchor="middle" 
                        transform={`rotate(-90, ${startX + (wingWidth / 2)}, ${height / 2 + 30})`}
                        fontFamily="sans-serif"
                      >
                        {`${wing.width} x ${wing.height}`}
                      </text>

                      {/* Alt Kısım Genişlik Bilgisi */}
                      <rect 
                        x={startX + (wingWidth / 2) - 30} 
                        y={height - 25} 
                        width="60" 
                        height="20" 
                        fill="#090d16" 
                        stroke="#1e293b" 
                        rx="4" 
                      />
                      <text 
                        x={startX + (wingWidth / 2)} 
                        y={height - 11} 
                        fontSize="12" 
                        fontWeight="bold" 
                        fill="#f8fafc" 
                        textAnchor="middle"
                        fontFamily="monospace"
                      >
                        {wing.width}
                      </text>

                      {/* Yön Okları veya Sabit Etiketi */}
                      {wing.isFixed ? (
                        <g>
                          <rect 
                            x={startX + (wingWidth / 2) - 35} 
                            y={height - 65} 
                            width="70" 
                            height="24" 
                            fill="#f59e0b" 
                            rx="12" 
                          />
                          <text 
                            x={startX + (wingWidth / 2)} 
                            y={height - 49} 
                            fontSize="11" 
                            fontWeight="bold" 
                            fill="#090d16" 
                            textAnchor="middle"
                          >
                            Sabit (Çıkış)
                          </text>
                        </g>
                      ) : (
                        /* Flow sliding direction cyber arrows */
                        direction === 'LEFT' ? (
                          <path 
                            d={`M ${startX + wingWidth - 25} ${height - 50} L ${startX + 25} ${height - 50} M ${startX + 35} ${height - 60} L ${startX + 25} ${height - 50} L ${startX + 35} ${height - 40}`} 
                            stroke="#06b6d4" 
                            strokeWidth="3.5" 
                            fill="none" 
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ) : direction === 'RIGHT' ? (
                          <path 
                            d={`M ${startX + 25} ${height - 50} L ${startX + wingWidth - 25} ${height - 50} M ${startX + wingWidth - 35} ${height - 60} L ${startX + wingWidth - 25} ${height - 50} L ${startX + wingWidth - 35} ${height - 40}`} 
                            stroke="#06b6d4" 
                            strokeWidth="3.5" 
                            fill="none" 
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ) : (
                          /* SPLIT: Alternate arrows left / right depending on index position */
                          index < wingCount / 2 ? (
                            <path 
                              d={`M ${startX + wingWidth - 25} ${height - 50} L ${startX + 25} ${height - 50} M ${startX + 35} ${height - 60} L ${startX + 25} ${height - 50} L ${startX + 35} ${height - 40}`} 
                              stroke="#a855f7" 
                              strokeWidth="3.5" 
                              fill="none" 
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          ) : (
                            <path 
                              d={`M ${startX + 25} ${height - 50} L ${startX + wingWidth - 25} ${height - 50} M ${startX + wingWidth - 35} ${height - 60} L ${startX + wingWidth - 25} ${height - 50} L ${startX + wingWidth - 35} ${height - 40}`} 
                              stroke="#a855f7" 
                              strokeWidth="3.5" 
                              fill="none" 
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          )
                        )
                      )}
                    </g>
                  );
                })}

                {/* 4. Dış Ölçülendirme Çizgileri & Arrowheads */}
                {/* Yükseklik Çizgisi (Sağ Taraf) */}
                <g stroke="#64748b" strokeWidth="2">
                  <line x1={width + 150} y1="50" x2={width + 150} y2={height + 50} />
                  {/* Arrow heads */}
                  <path d={`M ${width + 143} 65 L ${width + 150} 50 L ${width + 157} 65`} fill="none" />
                  <path d={`M ${width + 143} ${height + 35} L ${width + 150} ${height + 50} L ${width + 157} ${height + 35}`} fill="none" />
                </g>
                <rect x={width + 125} y={height / 2 + 20} width="60" height="30" fill="#090d16" stroke="#475569" rx="6" />
                <text 
                  x={width + 155} 
                  y={height / 2 + 40} 
                  fontSize="16" 
                  fontWeight="black" 
                  fill="#f59e0b"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {height}
                </text>

                {/* Genişlik Çizgisi (Alt Taraf) */}
                <g stroke="#64748b" strokeWidth="2">
                  <line x1="100" y1={height + 100} x2={width + 100} y2={height + 100} />
                  {/* Arrow heads */}
                  <path d={`M 115 ${height + 93} L 100 ${height + 100} L 115 ${height + 107}`} fill="none" />
                  <path d={`M ${width + 85} ${height + 93} L ${width + 100} ${height + 100} L ${width + 85} ${height + 107}`} fill="none" />
                </g>
                <rect x={width / 2 + 60} y={height + 85} width="80" height="30" fill="#090d16" stroke="#475569" rx="6" />
                <text 
                  x={width / 2 + 100} 
                  y={height + 105} 
                  fontSize="16" 
                  fontWeight="black" 
                  fill="#f59e0b" 
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {width}
                </text>
              </svg>
            </div>
          </div>

          {/* Quick Metrics and Calculations Sheet Summary */}
          <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <h4 className="text-md font-bold text-white tracking-wide border-b border-slate-800 pb-3 mb-4 flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-amber-500" />
              <span>İmalat ve Kesim Analizi</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-xl">
                <span className="text-slate-500 block mb-1">Net Cam Yüksekliği</span>
                <span className="text-sm font-bold text-slate-200 font-mono">{netHeight} mm</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">(-{activeSpecs.top + activeSpecs.bottom} drop)</span>
              </div>
              <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-xl">
                <span className="text-slate-500 block mb-1">Toplam Tolerans Payı</span>
                <span className="text-sm font-bold text-slate-200 font-mono">{totalClearances} mm</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">({wingCount} x {activeSpecs.clearance} clearance)</span>
              </div>
              <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-xl">
                <span className="text-slate-500 block mb-1">Baz Kanat Genişliği</span>
                <span className="text-sm font-bold text-slate-200 font-mono">
                  {wings.length > 0 ? (wings[1]?.width || wings[0]?.width) : 0} mm
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">(Standart Panel)</span>
              </div>
              <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-xl">
                <span className="text-slate-500 block mb-1">Kilit / İlk Kanat Eni</span>
                <span className="text-sm font-bold text-amber-500 font-mono">{wings[0]?.width || 0} mm</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">(Asimetrik: +{activeSpecs.first} mm)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PRINT VIEW MODAL */}
      {showPrintView && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white print:static">
          <div className="bg-white text-slate-900 rounded-2xl w-full max-w-4xl p-8 shadow-2xl space-y-6 print:shadow-none print:p-0 border border-slate-200 print:border-none relative">
            
            {/* Modal actions */}
            <div className="absolute top-4 right-4 flex space-x-2 print:hidden">
              <button 
                onClick={() => window.print()} 
                className="px-4 py-2 bg-amber-500 text-slate-950 rounded-xl font-bold text-xs flex items-center space-x-1 hover:opacity-90 active:scale-95 transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Yazdır / PDF Kaydet</span>
              </button>
              <button 
                onClick={() => setShowPrintView(false)} 
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs cursor-pointer transition"
              >
                Kapat
              </button>
            </div>

            {/* Print Shop Floor Sheet */}
            <div className="space-y-6">
              {/* Header */}
              <div className="border-b-4 border-slate-900 pb-4 flex justify-between items-end">
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">Antigravity Cam Balkon İmalat Kartı</h1>
                  <p className="text-xs text-slate-500">Tolerans ve Profil Kesim Detay Fişi</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold">Tarih: <span className="font-mono">{new Date().toLocaleDateString('tr-TR')}</span></div>
                  <div className="text-xs text-slate-500 font-mono">Sistem: {selectedProfile?.brand_name} - {selectedProfile?.system_name}</div>
                </div>
              </div>

              {/* Müşteri Bilgileri */}
              <div className="grid grid-cols-3 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Müşteri</span>
                  <span className="text-sm font-bold text-slate-800">{customerName || 'Belirtilmedi'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Balkon / Poz</span>
                  <span className="text-sm font-bold text-slate-800">{projectTag || 'Poz 1'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Yön / Kanat Sayısı</span>
                  <span className="text-sm font-bold text-slate-800">{direction === 'LEFT' ? 'Sola Katlanır' : direction === 'RIGHT' ? 'Sağa Katlanır' : 'Ortadan Bölünür'} ({wingCount} Adet)</span>
                </div>
              </div>

              {/* Ebat Kartı ve Kesim Matrisi */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* 1. Cam Sipariş Listesi */}
                <div className="space-y-3">
                  <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Temperli Cam Sipariş Ölçüleri</span>
                  </h2>
                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-900 text-white font-bold">
                          <th className="py-2.5 px-3">Cam No</th>
                          <th className="py-2.5 px-3 text-right">Genişlik En (mm)</th>
                          <th className="py-2.5 px-3 text-right">Yükseklik Boy (mm)</th>
                          <th className="py-2.5 px-3">Tipi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {wings.map((w) => (
                          <tr key={w.wingNumber} className="hover:bg-slate-50">
                            <td className="py-2 px-3 font-bold">Cam #{w.wingNumber}</td>
                            <td className="py-2 px-3 text-right text-slate-900 font-black">{w.width} mm</td>
                            <td className="py-2 px-3 text-right text-slate-900 font-black">{w.height} mm</td>
                            <td className="py-2 px-3 text-slate-600 font-sans">{w.isFixed ? 'Çıkış (Sabit)' : w.type === 'last' ? 'Son Kanat' : 'Standart'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 2. Profil İmalat Ölçüleri */}
                <div className="space-y-3">
                  <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                    <Layers className="w-4 h-4 text-amber-500" />
                    <span>Alüminyum Profil Kesim Ölçüleri</span>
                  </h2>
                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-200">
                          <th className="py-2.5 px-3">Profil Tipi</th>
                          <th className="py-2.5 px-3 text-right">Net Kesim Boyu</th>
                          <th className="py-2.5 px-3">Adet</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        <tr>
                          <td className="py-2.5 px-3 font-sans font-medium">Üst Kasa Profili</td>
                          <td className="py-2.5 px-3 text-right font-black">{width} mm</td>
                          <td className="py-2.5 px-3 text-slate-600">1 Adet</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-3 font-sans font-medium">Alt Kasa Profili</td>
                          <td className="py-2.5 px-3 text-right font-black">{width} mm</td>
                          <td className="py-2.5 px-3 text-slate-600">1 Adet</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-3 font-sans font-medium">Kanat Alt/Üst Baza Profili</td>
                          <td className="py-2.5 px-3 text-right font-black">Cam Eni - 4mm</td>
                          <td className="py-2.5 px-3 text-slate-600">{wingCount * 2} Adet</td>
                        </tr>
                        <tr className="bg-slate-50">
                          <td className="py-2.5 px-3 font-sans font-bold text-slate-800">Dikey Fitil Fitil (Silikon/Alüm.)</td>
                          <td className="py-2.5 px-3 text-right font-black text-slate-900">{netHeight - 10} mm</td>
                          <td className="py-2.5 px-3 text-slate-600">{wingCount - 1} Adet</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Tolerances info note */}
                  <div className="bg-amber-50 rounded-xl p-3 border border-amber-200/50 text-[10px] text-amber-800 space-y-1">
                    <div className="font-bold flex items-center space-x-1">
                      <Info className="w-3.5 h-3.5" />
                      <span>Uygulanan İmalat Toleransları</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>• Üst Kasa Düşümü: {activeSpecs.top} mm</div>
                      <div>• Alt Kasa Düşümü: {activeSpecs.bottom} mm</div>
                      <div>• Derz/Kanat Ara Boşluğu: {activeSpecs.clearance} mm</div>
                      <div>• İlk Kanat Farkı: +{activeSpecs.first} mm</div>
                      <div>• Son Kanat Farkı: +{activeSpecs.last} mm</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Printable simple barcode diagram placeholder */}
              <div className="border-t-2 border-dashed border-slate-200 pt-6 flex justify-between items-center">
                <div className="text-[10px] text-slate-400">
                  * Bu evrak atölye imalat kartıdır. Barkodlama sisteminde temperleme takibi için kullanılabilir.
                </div>
                <div className="font-mono bg-slate-100 text-slate-800 px-4 py-2 text-sm tracking-widest border border-slate-200 font-bold">
                  |||||| {width}X{height}X{wingCount} ||||||
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
