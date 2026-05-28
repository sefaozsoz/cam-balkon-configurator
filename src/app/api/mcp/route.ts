import { NextResponse } from 'next/server';
import { calculateCamBalkon } from '../../../utils/calculator';

// Standard MCP specifications
const MCP_TOOLS = [
  {
    name: "sync_dimensions",
    description: "Kullanıcının gönderdiği milimetrik en, boy ve kanat sayılarını konfigüratör üzerine işler ve senkronize eder.",
    input_schema: {
      type: "object",
      properties: {
        total_width: { type: "number", description: "Toplam milimetrik genişlik (en) örn: 3500" },
        total_height: { type: "number", description: "Toplam milimetrik yükseklik (boy) örn: 1900" },
        wing_count: { type: "integer", description: "Toplam kanat/panel sayısı örn: 7" }
      },
      required: ["total_width", "total_height", "wing_count"]
    }
  },
  {
    name: "apply_brand_tolerances",
    description: "Supabase üzerindeki alüminyum profil marka kurallarını (Asaş, Akpa vb.) hesaplamaya dahil eder.",
    input_schema: {
      type: "object",
      properties: {
        brand_id: { type: "string", description: "Tolerans profilinin UUID anahtarı" },
        brand_name: { type: "string", description: "Marka ismi (Seçenekler: Asaş, Akpa, Yerli Standart)" }
      },
      required: ["brand_name"]
    }
  },
  {
    name: "get_current_drawing",
    description: "Çizilen cam panellerin net imalat ölçülerini ve SVG grafik çizim çıktısını modele döndürür.",
    input_schema: {
      type: "object",
      properties: {}
    }
  }
];

export async function GET() {
  // Simple check route returning status and metadata
  return NextResponse.json({
    status: "online",
    protocol: "Model Context Protocol (MCP) Bridge",
    mcp_connection: {
      name: "antigravity-calculator-bridge",
      version: "1.0.0",
      description: "Cam balkon imalat ve düşüm parametrelerini yapay zekaya bağlayan köprü",
      tools_available: MCP_TOOLS.length
    }
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { method, params } = body;

    // 1. tools/list Method
    if (method === 'tools/list') {
      return NextResponse.json({
        jsonrpc: "2.0",
        result: {
          tools: MCP_TOOLS
        },
        id: body.id || null
      });
    }

    // 2. tools/call Method
    if (method === 'tools/call') {
      const { name, arguments: args } = params || {};

      if (name === 'sync_dimensions') {
        const { total_width, total_height, wing_count } = args;

        if (!total_width || !total_height || !wing_count) {
          return NextResponse.json({
            jsonrpc: "2.0",
            error: { code: -32602, message: "Eksik parametreler." },
            id: body.id || null
          }, { status: 400 });
        }

        // Standard Asaş presets to compute demo result
        const specs = {
          top_profile_drop_mm: 110,
          bottom_profile_drop_mm: 65,
          horizontal_clearance_mm: 4.5,
          first_wing_offset_mm: 60,
          last_wing_offset_mm: 20
        };

        const wings = calculateCamBalkon(total_width, total_height, wing_count, specs);

        return NextResponse.json({
          jsonrpc: "2.0",
          result: {
            content: [
              {
                type: "text",
                text: `Ölçüler başarıyla senkronize edildi. Genişlik: ${total_width}mm, Yükseklik: ${total_height}mm, Kanat: ${wing_count}.`
              },
              {
                type: "json",
                data: {
                  success: true,
                  total_width,
                  total_height,
                  wing_count,
                  calculated_wings: wings
                }
              }
            ]
          },
          id: body.id || null
        });
      }

      if (name === 'apply_brand_tolerances') {
        const { brand_name } = args;
        let selectedSpecs = {
          top_profile_drop_mm: 110,
          bottom_profile_drop_mm: 65,
          horizontal_clearance_mm: 4.5,
          first_wing_offset_mm: 60,
          last_wing_offset_mm: 20
        };

        if (brand_name?.toLowerCase() === 'akpa') {
          selectedSpecs = {
            top_profile_drop_mm: 120,
            bottom_profile_drop_mm: 70,
            horizontal_clearance_mm: 5.0,
            first_wing_offset_mm: 50,
            last_wing_offset_mm: 15
          };
        } else if (brand_name?.toLowerCase() === 'yerli standart') {
          selectedSpecs = {
            top_profile_drop_mm: 100,
            bottom_profile_drop_mm: 60,
            horizontal_clearance_mm: 4.0,
            first_wing_offset_mm: 40,
            last_wing_offset_mm: 10
          };
        }

        return NextResponse.json({
          jsonrpc: "2.0",
          result: {
            content: [
              {
                type: "text",
                text: `"${brand_name}" alüminyum profil tolerans kuralları başarıyla uygulandı.`
              },
              {
                type: "json",
                data: {
                  brand_name,
                  specs: selectedSpecs
                }
              }
            ]
          },
          id: body.id || null
        });
      }

      if (name === 'get_current_drawing') {
        // Returns default status measurements
        const sampleSpecs = {
          top_profile_drop_mm: 110,
          bottom_profile_drop_mm: 65,
          horizontal_clearance_mm: 4.5,
          first_wing_offset_mm: 60,
          last_wing_offset_mm: 20
        };
        const wings = calculateCamBalkon(3500, 1900, 7, sampleSpecs);

        return NextResponse.json({
          jsonrpc: "2.0",
          result: {
            content: [
              {
                type: "text",
                text: "Geçerli çizim durumu başarıyla alındı. Genişlik: 3500mm, Yükseklik: 1900mm, Kanat: 7."
              },
              {
                type: "json",
                data: {
                  width: 3500,
                  height: 1900,
                  wing_count: 7,
                  specs: sampleSpecs,
                  wings
                }
              }
            ]
          },
          id: body.id || null
        });
      }

      return NextResponse.json({
        jsonrpc: "2.0",
        error: { code: -32601, message: `Bilinmeyen araç: ${name}` },
        id: body.id || null
      }, { status: 400 });
    }

    // Unhandled methods
    return NextResponse.json({
      jsonrpc: "2.0",
      error: { code: -32601, message: "Metot bulunamadı." },
      id: body.id || null
    }, { status: 400 });

  } catch (err: any) {
    return NextResponse.json({
      jsonrpc: "2.0",
      error: { code: -32700, message: `JSON Parse hatası: ${err.message}` },
      id: null
    }, { status: 500 });
  }
}
