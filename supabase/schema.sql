-- ==========================================
-- Antigravity Glass Balcony Database Schema
-- Place inside Supabase SQL Editor and Run
-- ==========================================

-- 1. Sistem ve Profil Toleransları Tablosu
CREATE TABLE IF NOT EXISTS public.profile_systems (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    system_name VARCHAR NOT NULL,               -- Örn: '8mm Katlanır Eşikli', 'Sürme Seri'
    brand_name VARCHAR NOT NULL,                -- Örn: 'Asaş', 'Akpa', 'Yerli Standart'
    glass_thickness_mm INT DEFAULT 8,           -- 8mm veya 10mm
    top_profile_drop_mm NUMERIC NOT NULL,       -- Üst kasa profil düşüm payı
    bottom_profile_drop_mm NUMERIC NOT NULL,    -- Alt kasa profil düşüm payı
    horizontal_clearance_mm NUMERIC NOT NULL,   -- Kanatlar arası dikey fitil/çalışma boşluğu
    first_wing_offset_mm NUMERIC DEFAULT 0,     -- İlk/Kilit kanadı genişlik farkı (+/-)
    last_wing_offset_mm NUMERIC DEFAULT 0       -- Son kanat genişlik farkı (+/-)
);

-- 2. Hesaplamalar ve Siparişler Tablosu
CREATE TABLE IF NOT EXISTS public.calculations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID DEFAULT auth.uid(),            -- Defaults to logged in auth user
    customer_name VARCHAR NOT NULL,
    project_tag VARCHAR,                         -- Örn: 'POZ(1) 1', 'Mutfak Balkonu'
    total_width_mm NUMERIC NOT NULL,            -- Toplam En (X)
    total_height_mm NUMERIC NOT NULL,           -- Toplam Boy (Y)
    wing_count INT NOT NULL,                    -- Kanat Sayısı
    direction VARCHAR NOT NULL,                 -- 'LEFT', 'RIGHT', 'SPLIT'
    system_id UUID REFERENCES public.profile_systems(id) ON DELETE SET NULL,
    calculated_data JSONB NOT NULL,             -- Kanat kanat net ölçü matrisi
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security (RLS) Ayarları
ALTER TABLE public.profile_systems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calculations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Allow anyone to read profile systems (so configurations can be retrieved by anyone)
DROP POLICY IF EXISTS "Herkes sistem tiplerini görebilir" ON public.profile_systems;
CREATE POLICY "Herkes sistem tiplerini görebilir" ON public.profile_systems 
    FOR SELECT USING (true);

-- Allow authenticated users to insert/update profile systems if needed (or keep it open for demo/admin)
DROP POLICY IF EXISTS "Sistem tiplerini herkes ekleyebilir" ON public.profile_systems;
CREATE POLICY "Sistem tiplerini herkes ekleyebilir" ON public.profile_systems 
    FOR INSERT WITH CHECK (true);

-- Calculations are secured by user_id
DROP POLICY IF EXISTS "Kullanıcılar sadece kendi hesaplamalarını yönetebilir" ON public.calculations;
CREATE POLICY "Kullanıcılar sadece kendi hesaplamalarını yönetebilir" ON public.calculations 
    FOR ALL USING (auth.uid() = user_id OR user_id IS NULL); -- Allow anonymous users for local/offline mock testing

-- ==========================================
-- Pre-Populating Initial Brand Configurations
-- ==========================================
INSERT INTO public.profile_systems 
    (system_name, brand_name, glass_thickness_mm, top_profile_drop_mm, bottom_profile_drop_mm, horizontal_clearance_mm, first_wing_offset_mm, last_wing_offset_mm)
VALUES 
    ('8mm Katlanır Eşikli', 'Asaş', 8, 110, 65, 4.5, 60, 20),
    ('10mm Katlanır Eşikli', 'Asaş', 10, 112, 67, 5.0, 65, 22),
    ('8mm Katlanır Eşikli', 'Akpa', 8, 120, 70, 5.0, 50, 15),
    ('8mm Eşiksiz', 'Yerli Standart', 8, 100, 60, 4.0, 40, 10)
ON CONFLICT DO NOTHING;
