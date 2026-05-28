import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Initialize real Supabase if keys are provided
export const isSupabaseConfigured = supabaseUrl && supabaseAnonKey;
export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// ==========================================
// Robust Offline Mock Database Store Fallback
// ==========================================

export interface ProfileSystem {
  id: string;
  created_at: string;
  system_name: string;
  brand_name: string;
  glass_thickness_mm: number;
  top_profile_drop_mm: number;
  bottom_profile_drop_mm: number;
  horizontal_clearance_mm: number;
  first_wing_offset_mm: number;
  last_wing_offset_mm: number;
}

export interface Calculation {
  id: string;
  customer_name: string;
  project_tag: string;
  total_width_mm: number;
  total_height_mm: number;
  wing_count: number;
  direction: 'LEFT' | 'RIGHT' | 'SPLIT';
  system_id: string | null;
  calculated_data: any;
  created_at: string;
}

// Memory cache for SSR safety
const DEFAULT_PROFILES: ProfileSystem[] = [
  {
    id: 'asaş-8mm',
    created_at: new Date().toISOString(),
    system_name: '8mm Katlanır Eşikli',
    brand_name: 'Asaş',
    glass_thickness_mm: 8,
    top_profile_drop_mm: 110,
    bottom_profile_drop_mm: 65,
    horizontal_clearance_mm: 4.5,
    first_wing_offset_mm: 60,
    last_wing_offset_mm: 20
  },
  {
    id: 'asaş-10mm',
    created_at: new Date().toISOString(),
    system_name: '10mm Katlanır Eşikli',
    brand_name: 'Asaş',
    glass_thickness_mm: 10,
    top_profile_drop_mm: 112,
    bottom_profile_drop_mm: 67,
    horizontal_clearance_mm: 5.0,
    first_wing_offset_mm: 65,
    last_wing_offset_mm: 22
  },
  {
    id: 'akpa-8mm',
    created_at: new Date().toISOString(),
    system_name: '8mm Katlanır Eşikli',
    brand_name: 'Akpa',
    glass_thickness_mm: 8,
    top_profile_drop_mm: 120,
    bottom_profile_drop_mm: 70,
    horizontal_clearance_mm: 5.0,
    first_wing_offset_mm: 50,
    last_wing_offset_mm: 15
  },
  {
    id: 'yerli-8mm',
    created_at: new Date().toISOString(),
    system_name: '8mm Eşiksiz',
    brand_name: 'Yerli Standart',
    glass_thickness_mm: 8,
    top_profile_drop_mm: 100,
    bottom_profile_drop_mm: 60,
    horizontal_clearance_mm: 4.0,
    first_wing_offset_mm: 40,
    last_wing_offset_mm: 10
  }
];

function getLocalStorageItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('LocalStorage error:', error);
    return defaultValue;
  }
}

function setLocalStorageItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('LocalStorage write error:', error);
  }
}

export const dbService = {
  // --- Profile Systems ---
  async getProfileSystems(): Promise<ProfileSystem[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('profile_systems')
        .select('*')
        .order('brand_name', { ascending: true });
      if (!error && data) return data as ProfileSystem[];
      console.warn('Supabase fetch profiles error, using mock fallback:', error);
    }

    // LocalStorage Fallback
    const saved = getLocalStorageItem<ProfileSystem[]>('mock_profile_systems', []);
    if (saved.length === 0) {
      setLocalStorageItem('mock_profile_systems', DEFAULT_PROFILES);
      return DEFAULT_PROFILES;
    }
    return saved;
  },

  async addProfileSystem(profile: Omit<ProfileSystem, 'id' | 'created_at'>): Promise<ProfileSystem> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('profile_systems')
        .insert([profile])
        .select()
        .single();
      if (!error && data) return data as ProfileSystem;
      console.warn('Supabase add profile error, using mock fallback:', error);
    }

    // LocalStorage Fallback
    const saved = getLocalStorageItem<ProfileSystem[]>('mock_profile_systems', DEFAULT_PROFILES);
    const newProfile: ProfileSystem = {
      ...profile,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    };
    const updated = [...saved, newProfile];
    setLocalStorageItem('mock_profile_systems', updated);
    return newProfile;
  },

  async deleteProfileSystem(id: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('profile_systems')
        .delete()
        .eq('id', id);
      if (!error) return true;
      console.warn('Supabase delete profile error, using mock fallback:', error);
    }

    // LocalStorage Fallback
    const saved = getLocalStorageItem<ProfileSystem[]>('mock_profile_systems', DEFAULT_PROFILES);
    const updated = saved.filter(p => p.id !== id);
    setLocalStorageItem('mock_profile_systems', updated);
    return true;
  },

  // --- Calculations ---
  async getCalculations(): Promise<Calculation[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('calculations')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data as Calculation[];
      console.warn('Supabase fetch calculations error, using mock fallback:', error);
    }

    // LocalStorage Fallback
    return getLocalStorageItem<Calculation[]>('mock_calculations', []);
  },

  async addCalculation(calc: Omit<Calculation, 'id' | 'created_at'>): Promise<Calculation> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('calculations')
        .insert([calc])
        .select()
        .single();
      if (!error && data) return data as Calculation;
      console.warn('Supabase add calculation error, using mock fallback:', error);
    }

    // LocalStorage Fallback
    const saved = getLocalStorageItem<Calculation[]>('mock_calculations', []);
    const newCalculation: Calculation = {
      ...calc,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    };
    const updated = [newCalculation, ...saved];
    setLocalStorageItem('mock_calculations', updated);
    return newCalculation;
  },

  async deleteCalculation(id: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('calculations')
        .delete()
        .eq('id', id);
      if (!error) return true;
      console.warn('Supabase delete calculation error, using mock fallback:', error);
    }

    // LocalStorage Fallback
    const saved = getLocalStorageItem<Calculation[]>('mock_calculations', []);
    const updated = saved.filter(c => c.id !== id);
    setLocalStorageItem('mock_calculations', updated);
    return true;
  }
};
