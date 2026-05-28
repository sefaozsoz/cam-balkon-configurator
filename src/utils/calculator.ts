export interface SystemSpecs {
  top_profile_drop_mm: number;
  bottom_profile_drop_mm: number;
  horizontal_clearance_mm: number;
  first_wing_offset_mm: number;
  last_wing_offset_mm: number;
}

export interface WingCalculation {
  wingNumber: number;
  width: number;
  height: number;
  isFixed: boolean;
  type: 'standard' | 'first' | 'last';
}

/**
 * Calculates net glass panels dimensions based on system parameters and total width/height.
 * 
 * @param totalWidth Total width in millimeters (X)
 * @param totalHeight Total height in millimeters (Y)
 * @param wingCount Total count of wings/panels
 * @param specs Tolerances and brand-specific drop/clearance margins
 * @returns Array of individual panel calculation metrics
 */
export function calculateCamBalkon(
  totalWidth: number,
  totalHeight: number,
  wingCount: number,
  specs: SystemSpecs
): WingCalculation[] {
  // Defensive validation to prevent division by zero or infinite loops
  if (wingCount <= 0 || totalWidth <= 0 || totalHeight <= 0) {
    return [];
  }

  // 1. Net Cam Yüksekliği Hesabı (Total height - top and bottom drops)
  const netHeight = Math.max(0, totalHeight - (specs.top_profile_drop_mm + specs.bottom_profile_drop_mm));

  // 2. Toplam Çalışma Boşluğunun Düşülmesi (Kanat adedine göre fitil payları)
  const netWorkingWidth = Math.max(0, totalWidth - (wingCount * specs.horizontal_clearance_mm));

  // 3. Baz Genişlik Hesabı (Round to 1 decimal place first)
  const baseWingWidth = wingCount > 0 ? Math.round((netWorkingWidth / wingCount) * 10) / 10 : 0;

  const wings: WingCalculation[] = [];

  for (let i = 1; i <= wingCount; i++) {
    let currentWidth = baseWingWidth;
    let type: 'standard' | 'first' | 'last' = 'standard';

    if (i === 1) {
      currentWidth += specs.first_wing_offset_mm;
      type = 'first';
    } else if (i === wingCount) {
      currentWidth += specs.last_wing_offset_mm;
      type = 'last';
    }

    wings.push({
      wingNumber: i,
      width: Math.max(0, Math.round(currentWidth)),
      height: Math.round(netHeight),
      isFixed: i === 1, // First wing acts as the fixed / exit panel
      type
    });
  }

  return wings;
}
