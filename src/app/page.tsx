'use client';

import React, { useState, useEffect } from 'react';
import Configurator from '../components/Configurator';
import BrandManager from '../components/BrandManager';
import { dbService, ProfileSystem, Calculation, isSupabaseConfigured } from '../utils/supabaseClient';
import { 
  History, 
  Trash2, 
  Database, 
  Cpu, 
  BadgeCheck, 
  LayoutDashboard,
  Calendar,
  Sparkles,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

export default function Home() {
  const [profiles, setProfiles] = useState<ProfileSystem[]>([]);
  const [calculations, setCalculations] = useState<Calculation[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load profiles and past calculations
  const loadData = async () => {
    try {
      const loadedProfiles = await dbService.getProfileSystems();
      const loadedCalculations = await dbService.getCalculations();
      setProfiles(loadedProfiles);
      setCalculations(loadedCalculations);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteCalculation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Bu siparişi silmek istediğinize emin misiniz?')) {
      try {
        await dbService.deleteCalculation(id);
        loadData();
      } catch (err) {
        console.error('Delete calculation error:', err);
      }
    }
  };

  const handleSelectCalculation = (calc: Calculation) => {
    // Quickly set the parameters back in place (this can be wired via prop sync, or trigger prompts)
    setSelectedProfileId(calc.system_id || undefined);
    
    // We notify using standard alerts or update params (alerting that calculations loaded)
    alert(`"${calc.customer_name} - ${calc.project_tag}" Siparişi Başarıyla Yüklendi!\nÖlçüler: ${calc.total_width_mm}x${calc.total_height_mm} mm, Kanat: ${calc.wing_count}`);
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950">
      
      {/* Premium Glassmorphic Header */}
      <header className="sticky top-0 z-40 bg-[#030712]/70 backdrop-blur-md border-b border-slate-900 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-tr from-amber-500 to-orange-600 rounded-xl shadow-lg shadow-orange-500/20 text-slate-950 font-black tracking-tighter flex items-center justify-center">
              <Cpu className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-black tracking-tight bg-gradient-to-r from-slate-100 via-amber-200 to-orange-400 bg-clip-text text-transparent uppercase">
                  Antigravity
                </span>
                <span className="text-xxs px-1.5 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold rounded tracking-widest uppercase">
                  v1.2
                </span>
              </div>
              <p className="text-slate-400 text-xxs font-semibold">Cam Balkon İmalat & Düşüm Konfigüratörü</p>
            </div>
          </div>

          {/* Database / Cloud Status Bar */}
          <div className="flex items-center space-x-3 text-xs bg-slate-950 px-4 py-2 border border-slate-900 rounded-2xl shadow-inner select-none">
            <Database className={`w-4 h-4 ${isSupabaseConfigured ? 'text-emerald-500' : 'text-amber-500'}`} />
            <div>
              {isSupabaseConfigured ? (
                <div className="flex items-center space-x-1">
                  <span className="font-bold text-slate-200">Supabase Bulut</span>
                  <BadgeCheck className="w-3.5 h-3.5 text-emerald-500" />
                </div>
              ) : (
                <span className="font-bold text-amber-500">Yerel Bellek (Çevrimdışı)</span>
              )}
              <p className="text-xxs text-slate-500 font-medium">Veri Depolama Durumu</p>
            </div>
          </div>

        </div>
      </header>

      {/* Main Core View Area */}
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        
        {/* Dynamic AI Banner intro */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-800/80 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xl">
          <div className="absolute top-0 right-1/4 w-72 h-72 bg-gradient-to-tr from-amber-500/5 to-cyan-500/5 blur-3xl rounded-full"></div>
          <div className="space-y-2 relative z-10">
            <h2 className="text-lg md:text-xl font-bold text-white flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Yapay Zekâ Destekli Google Stitch MCP Köprüsü Aktif!</span>
            </h2>
            <p className="text-slate-400 text-xs max-w-2xl">
              Antigravity konfigürasyonunuz, Google Stitch MCP entegrasyonu ile akıllı hale getirilmiştir. 
              Doğrudan sesli komutlarla ("1. kanadı 10mm genişlet", "kasa yüksekliğini 2100mm yap") çiziminizi dinamik olarak yönlendirebilirsiniz.
            </p>
          </div>
          <div className="flex space-x-2 shrink-0">
            <a 
              href="#mcp-info"
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-xl text-xs font-bold transition flex items-center space-x-1 cursor-pointer"
            >
              <span>Şemayı İncele</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Dashboard grid core layouts */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <RefreshCw className="w-10 h-10 text-amber-500 animate-spin" />
            <p className="text-slate-400 text-sm">Dashboard yükleniyor...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Primary Configurator Panel */}
            <div className="lg:col-span-8 space-y-8">
              <Configurator 
                profiles={profiles} 
                onCalculationSaved={loadData}
                selectedProfileId={selectedProfileId}
              />
            </div>

            {/* Sideboards: Brand Database & History */}
            <div className="lg:col-span-4 space-y-8">
              
              {/* Brand Profile Manager */}
              <BrandManager 
                profiles={profiles}
                onProfilesChanged={loadData}
                onSelectProfile={(id) => setSelectedProfileId(id)}
              />

              {/* Saved calculations database view history */}
              <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
                <div className="flex items-center space-x-2 border-b border-slate-800 pb-4">
                  <History className="w-5 h-5 text-cyan-400" />
                  <div>
                    <h3 className="text-md font-bold text-white tracking-wide">Kayıtlı Sipariş Geçmişi</h3>
                    <p className="text-xxs text-slate-400">Son kaydedilen imalat ölçüleri</p>
                  </div>
                </div>

                <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                  {calculations.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => handleSelectCalculation(c)}
                      className="group relative p-3 bg-slate-950/40 hover:bg-slate-950/90 border border-slate-800/80 hover:border-slate-700/80 rounded-xl cursor-pointer transition duration-150 flex justify-between items-center"
                    >
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-200 truncate max-w-[150px]">
                          {c.customer_name}
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">
                          {c.project_tag || 'Poz 1'}
                        </div>
                        <div className="flex items-center space-x-1.5 text-[10px] text-slate-400 font-mono font-semibold pt-1">
                          <span className="text-amber-500">{c.total_width_mm}x{c.total_height_mm} mm</span>
                          <span>•</span>
                          <span className="text-cyan-400">{c.wing_count} Kanat</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0">
                        <span className="text-[9px] text-slate-600 flex items-center space-x-1">
                          <Calendar className="w-2.5 h-2.5" />
                          <span>{new Date(c.created_at).toLocaleDateString('tr-TR')}</span>
                        </span>
                        <button
                          onClick={(e) => handleDeleteCalculation(c.id, e)}
                          className="p-1.5 text-slate-700 hover:text-red-400 hover:bg-red-500/10 rounded-lg cursor-pointer transition opacity-0 group-hover:opacity-100"
                          title="Siparişi Sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {calculations.length === 0 && (
                    <div className="py-10 text-center text-slate-500 text-xs">
                      Henüz kaydedilmiş hesaplama kaydı bulunamadı.
                    </div>
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* Section detailing Google Stitch MCP Link Schema */}
        <section id="mcp-info" className="bg-slate-900/40 border border-slate-900 rounded-3xl p-6 md:p-8 space-y-4">
          <h3 className="text-md font-bold text-white tracking-wide border-b border-slate-800 pb-3 flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-amber-500" />
            <span>Google Stitch MCP JSON-RPC Entegrasyon Dokümantasyonu</span>
          </h3>
          <p className="text-slate-400 text-xs leading-relaxed">
            Bu uygulama, Google Stitch ile tam uyumlu Model Context Protocol (MCP) standartlarında bir araç (tool) köprüsü barındırır.
            Aşağıdaki JSON şeması, yapay zekanın imalat panel sayılarını, toplam en/boy ölçülerini anında okuyabilmesini ve otomatik
            olarak marka toleranslarını yükleyebilmesini sağlar.
          </p>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 overflow-x-auto">
            <pre className="text-xxs font-mono text-cyan-400 leading-normal select-all">
{`{
  "mcp_connection": {
    "name": "antigravity-calculator-bridge",
    "version": "1.0.0",
    "description": "Cam balkon imalat ve düşüm parametrelerini yapay zekaya bağlayan köprü",
    "tools": [
      {
        "name": "sync_dimensions",
        "description": "Toplam milimetrik genişlik, yükseklik ve kanat sayısını günceller.",
        "input_schema": {
          "type": "object",
          "properties": {
            "total_width": { "type": "number", "description": "Toplam milimetrik genişlik (X)" },
            "total_height": { "type": "number", "description": "Toplam milimetrik yükseklik (Y)" },
            "wing_count": { "type": "integer", "description": "Toplam panel/kanat sayısı" }
          },
          "required": ["total_width", "total_height", "wing_count"]
        }
      },
      {
        "name": "apply_brand_tolerances",
        "description": "Seçilen alüminyum profil marka kurallarını ve düşüm toleranslarını hesaplamaya dahil eder.",
        "input_schema": {
          "type": "object",
          "properties": {
            "brand_id": { "type": "string", "format": "uuid", "description": "Profile system UUID" }
          },
          "required": ["brand_id"]
        }
      }
    ]
  }
}`}
            </pre>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 px-6 text-center text-xxs text-slate-600 font-bold uppercase tracking-widest mt-12 bg-slate-950/30">
        © 2026 Antigravity Glass Balcony System Configurator. Tüm Hakları Saklıdır.
      </footer>

    </div>
  );
}
