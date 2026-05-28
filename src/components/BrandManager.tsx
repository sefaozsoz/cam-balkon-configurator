'use client';

import React, { useState } from 'react';
import { dbService, ProfileSystem } from '../utils/supabaseClient';
import { Plus, Trash2, ShieldAlert, BadgeAlert, Layers, CheckCircle } from 'lucide-react';

interface BrandManagerProps {
  profiles: ProfileSystem[];
  onProfilesChanged: () => void;
  onSelectProfile: (id: string) => void;
}

export default function BrandManager({ profiles, onProfilesChanged, onSelectProfile }: BrandManagerProps) {
  const [systemName, setSystemName] = useState<string>('Katlanır Sürme');
  const [brandName, setBrandName] = useState<string>('');
  const [glassThickness, setGlassThickness] = useState<number>(8);
  const [topDrop, setTopDrop] = useState<number>(115);
  const [bottomDrop, setBottomDrop] = useState<number>(65);
  const [clearance, setClearance] = useState<number>(4.5);
  const [firstOffset, setFirstOffset] = useState<number>(55);
  const [lastOffset, setLastOffset] = useState<number>(15);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) {
      alert('Lütfen marka adını girin.');
      return;
    }

    setIsSubmitting(true);
    try {
      await dbService.addProfileSystem({
        system_name: systemName,
        brand_name: brandName,
        glass_thickness_mm: glassThickness,
        top_profile_drop_mm: topDrop,
        bottom_profile_drop_mm: bottomDrop,
        horizontal_clearance_mm: clearance,
        first_wing_offset_mm: firstOffset,
        last_wing_offset_mm: lastOffset,
      });

      setBrandName('');
      setShowAddForm(false);
      onProfilesChanged();
    } catch (err) {
      console.error(err);
      alert('Sistem kaydedilemedi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Stop selection trigger
    if (confirm('Bu profil sistemini silmek istediğinize emin misiniz?')) {
      try {
        await dbService.deleteProfileSystem(id);
        onProfilesChanged();
      } catch (err) {
        console.error(err);
        alert('Profil silinirken hata oluştu.');
      }
    }
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-2">
          <Layers className="w-5 h-5 text-amber-500" />
          <div>
            <h3 className="text-md font-bold text-white tracking-wide">Profil Tolerans Veritabanı</h3>
            <p className="text-xxs text-slate-400">Markalara özel milimetrik kesim kuralları</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="py-1 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg flex items-center space-x-1 transition active:scale-95 cursor-pointer shadow-md"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showAddForm ? 'Kapat' : 'Sistem Ekle'}</span>
        </button>
      </div>

      {/* NEW BRAND SYSTEM ADD FORM */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-4 animate-fadeIn">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Marka Adı</label>
              <input 
                type="text"
                required
                placeholder="Örn: Asaş, Fırat, Albert"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-200 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Sistem Modeli</label>
              <input 
                type="text"
                required
                placeholder="Örn: 8mm Sürme"
                value={systemName}
                onChange={(e) => setSystemName(e.target.value)}
                className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-200 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Cam Kalınlığı (mm)</label>
              <select
                value={glassThickness}
                onChange={(e) => setGlassThickness(Number(e.target.value))}
                className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-200 focus:outline-none focus:border-amber-500"
              >
                <option value={8}>8 mm</option>
                <option value={10}>10 mm</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Kanat Boşluğu (mm)</label>
              <input 
                type="number"
                step="0.1"
                required
                value={clearance}
                onChange={(e) => setClearance(Number(e.target.value))}
                className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded font-mono text-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Üst Profil Düşümü (mm)</label>
              <input 
                type="number"
                required
                value={topDrop}
                onChange={(e) => setTopDrop(Number(e.target.value))}
                className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded font-mono text-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Alt Profil Düşümü (mm)</label>
              <input 
                type="number"
                required
                value={bottomDrop}
                onChange={(e) => setBottomDrop(Number(e.target.value))}
                className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded font-mono text-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">1. Kanat Genişlik +/- (mm)</label>
              <input 
                type="number"
                required
                value={firstOffset}
                onChange={(e) => setFirstOffset(Number(e.target.value))}
                className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded font-mono focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Son Kanat Genişlik +/- (mm)</label>
              <input 
                type="number"
                required
                value={lastOffset}
                onChange={(e) => setLastOffset(Number(e.target.value))}
                className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded font-mono focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold rounded-lg text-xs hover:opacity-90 active:scale-95 transition disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? 'Kaydediliyor...' : 'Veritabanına Ekle'}
          </button>
        </form>
      )}

      {/* BRANDS LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4 max-h-[300px] overflow-y-auto pr-1">
        {profiles.map((p) => (
          <div
            key={p.id}
            onClick={() => onSelectProfile(p.id)}
            className="group relative p-4 bg-slate-950/40 hover:bg-slate-950/90 border border-slate-800 hover:border-slate-700/80 rounded-xl cursor-pointer transition duration-200 flex justify-between items-start"
          >
            <div className="space-y-1">
              <div className="flex items-center space-x-1.5">
                <span className="text-sm font-bold text-slate-100">{p.brand_name}</span>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-medium">
                  {p.glass_thickness_mm}mm Cam
                </span>
              </div>
              <p className="text-xxs text-slate-500 font-bold">{p.system_name}</p>
              
              {/* Deduction specifications badges */}
              <div className="flex flex-wrap gap-1.5 pt-2 text-[10px] font-mono text-slate-400">
                <span className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded">
                  Üst Drop: <span className="text-amber-500 font-bold">{p.top_profile_drop_mm}</span>
                </span>
                <span className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded">
                  Alt Drop: <span className="text-amber-500 font-bold">{p.bottom_profile_drop_mm}</span>
                </span>
                <span className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded">
                  Fitil: <span className="text-cyan-400 font-bold">{p.horizontal_clearance_mm}</span>
                </span>
                <span className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded">
                  Kilit +/-: <span className="text-white font-bold">+{p.first_wing_offset_mm}/{p.last_wing_offset_mm}</span>
                </span>
              </div>
            </div>

            <button
              onClick={(e) => handleDelete(p.id, e)}
              className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg cursor-pointer transition opacity-0 group-hover:opacity-100"
              title="Sistemi Sil"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        {profiles.length === 0 && (
          <div className="p-6 text-center border border-dashed border-slate-800 rounded-xl space-y-2 text-slate-500">
            <BadgeAlert className="w-8 h-8 text-slate-700 mx-auto" />
            <p className="text-xs">Kayıtlı alüminyum profil sistemi bulunamadı.</p>
          </div>
        )}
      </div>
    </div>
  );
}
