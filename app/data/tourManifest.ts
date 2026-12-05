export type LocalizedText = {
  en: string;
  ar: string;
};

export type TourPortalHotspot = {
  id: string;
  target: string;
  /** Optional direct tile folder path relative to /tiles (e.g. "FAC-00005/PLA-00044/HOT-00229") */
  targetTilePath?: string;
  /** 3D position in world coordinates (true floor plane y = -0.95 matching cubemap floor) */
  position: [number, number, number];
  label: LocalizedText;
};

export type TourMaterialPin = {
  id: string;
  position: [number, number, number];
  category: LocalizedText;
  title: LocalizedText;
  material: LocalizedText;
  detail: LocalizedText;
  spec: LocalizedText;
};

export type TourStyleVariant = {
  id: string;
  name: LocalizedText;
  subtitle: LocalizedText;
  /** 3 signature hex colors representing the furniture & finish palette */
  palette: [string, string, string];
  /** Different tiles folder path inside /public/tiles for this furniture/color design */
  tilePath: string;
};

export type TourFurnitureItem = {
  id: string;
  /** 3D position right on the furniture piece inside the cubemap */
  position: [number, number, number];
  category: LocalizedText;
  name: LocalizedText;
  brand: LocalizedText;
  material: LocalizedText;
  dimensions: LocalizedText;
  colors: string[];
  priceAed?: number;
  includedInSale?: boolean;
  detail: LocalizedText;
};

export type TourRoomNode = {
  id: string;
  index: string;
  name: LocalizedText;
  zone: LocalizedText;
  /** Brief editorial architectural narrative shown in Director's Cut mode */
  story?: LocalizedText;
  facilitiesId: string;
  placeId: string;
  tileBase: string;
  preview: string;
  /** Direct tile path override relative to /tiles, e.g. "FAC-00005/PLA-00044/HOT-00220" or "room1" */
  tilePath?: string;
  maxLevel: 1 | 2 | 3 | 4;
  /** Normalized 2D coordinates [-0.82, 0.82] */
  mapPos: { x: number; y: number };
  hotspots: TourPortalHotspot[];
  materialPins?: TourMaterialPin[];
  /** Alternate furniture / color designs for this room (each pointing to a different tiles folder) */
  styleVariants?: TourStyleVariant[];
  /** Clickable individual furniture pieces inside the room with full specs */
  furnitureItems?: TourFurnitureItem[];
};

export type PropertyTourManifest = {
  propertyId: string;
  facilitiesId: string;
  placeId: string;
  initialRoomId: string;
  rooms: TourRoomNode[];
};

type RoomSeed = {
  hotId: string;
  name: LocalizedText;
  zone: LocalizedText;
  mapPos: { x: number; y: number };
  maxLevel?: 3 | 4;
};

/**
 * Builds a spatially coherent walkthrough graph from real cubemap nodes
 * inside /public/tiles/{facilitiesId}/{placeId}/{hotId}/.
 * Floor portals are placed along the actual direction vector between room
 * map coordinates so stepping forward/back feels physically grounded.
 */
const DEFAULT_MATERIAL_PINS: TourMaterialPin[] = [
  {
    id: "mat-travertine",
    position: [0.55, -0.58, -0.78],
    category: { en: "Flooring", ar: "الأرضيات" },
    title: { en: "Book-Matched Natural Marble", ar: "رخام طبيعي معرّق متناظر" },
    material: { en: "Honed Crema Marfil & Travertine", ar: "ترافرتين ورخام طبيعي مصقول" },
    detail: {
      en: "Large-format hand-selected slabs laid with micro-grout joints for seamless gallery reflections.",
      ar: "ألواح رخامية كبيرة منتقاة يدوياً بفواصل دقيقة تمنح انعكاساً معمارياً متصلاً في كامل المساحة.",
    },
    spec: { en: "24mm Honed Slab · Thermal-Cool", ar: "سماكة 24 مم · بارد الملمس" },
  },
  {
    id: "mat-lighting",
    position: [-0.25, 0.62, -0.82],
    category: { en: "Lighting", ar: "الإضاءة المعمارية" },
    title: { en: "Recessed Warm Cove Lighting", ar: "إضاءة مخفية دافئة 2700K" },
    material: { en: "2700K Dimmable Architectural LED", ar: "إضاءة LED معمارية قابلة للتعتيم" },
    detail: {
      en: "Scene-programmable warm indirect ceiling coves designed for effortless Day-to-Evening ambiance.",
      ar: "إضاءة سقف مخفية مبرمجة بالمشاهد تتيح الانتقال السلس بين أجواء النهار والمساء بلمسة واحدة.",
    },
    spec: { en: "CRI 97+ · Lutron Smart Dimming", ar: "نقاء ألوان CRI 97+ · تحكم ذكي" },
  },
  {
    id: "mat-joinery",
    position: [-0.78, 0.08, 0.42],
    category: { en: "Craftsmanship", ar: "الأعمال الخشبية" },
    title: { en: "Bespoke Dark Walnut Joinery", ar: "أعمال خشب الجوز الداكن المخصصة" },
    material: { en: "Matte Smoked European Walnut", ar: "خشب جوز أوروبي مدخن مطفي" },
    detail: {
      en: "Full-height acoustic wall paneling and solid timber portals finished in satin architectural lacquer.",
      ar: "كسوة جدارية عازلة للصوت وأبواب خشبية مصمتة بارتفاع كامل ومشطبة بطلاء معماري مطفي.",
    },
    spec: { en: "Acoustic Rated · Brass Hardware", ar: "عزل صوتي عالي · مقابض برونزية" },
  },
];

const DEFAULT_FURNITURE_ITEMS: TourFurnitureItem[] = [
  {
    id: "furn-sofa",
    position: [0.68, -0.34, 0.45],
    category: { en: "Seating", ar: "الجلوس" },
    name: { en: "Modular Velvet Lounge Sofa", ar: "كنبة مخملية فاخرة مخصصة" },
    brand: { en: "Minotti · Made in Italy", ar: "مينوتي · صناعة إيطالية" },
    material: {
      en: "Cashmere-blend velvet & kiln-dried walnut plinth",
      ar: "مخمل ممزوج بالكشمير مع قاعدة من خشب الجوز المجفف",
    },
    dimensions: { en: "340 × 112 × 76 cm", ar: "340 × 112 × 76 سم" },
    colors: ["#E6DEC8", "#7A2E43", "#2A2420"],
    priceAed: 94000,
    includedInSale: true,
    detail: {
      en: "Deep architectural seating tailored specifically for this salon's proportions with stain-shield couture upholstery.",
      ar: "جلسة عميقة مفصّلة خصيصاً لمقاسات هذه الصالة بتنجيد فاخر مقاوم للبقع ومصمم للاستخدام اليومي الراقي.",
    },
  },
  {
    id: "furn-table",
    position: [0.42, -0.52, -0.58],
    category: { en: "Centerpiece", ar: "طاولة الوسط" },
    name: { en: "Sculpted Travertine & Brass Table", ar: "طاولة ترافرتين ونحاس مصقول" },
    brand: { en: "Baxter · Como, Italy", ar: "باكستر · إيطاليا" },
    material: {
      en: "Honed Roman Travertine top with hand-burnished bronze base",
      ar: "سطح ترافرتين روماني مصقول مع قاعدة من البرونز المعتّق يدوياً",
    },
    dimensions: { en: "160 × 95 × 36 cm", ar: "160 × 95 × 36 سم" },
    colors: ["#DFD5C3", "#A67C52", "#161412"],
    priceAed: 42000,
    includedInSale: true,
    detail: {
      en: "Monolithic low-profile table anchoring the reception salon with rounded bullnose edges.",
      ar: "طاولة منخفضة بتصميم نحتي متكامل وحواف ناعمة مصقولة تتوسط الصالة بتناغم تام.",
    },
  },
  {
    id: "furn-console",
    position: [-0.62, -0.22, -0.55],
    category: { en: "Accent Piece", ar: "قطعة مميزة" },
    name: { en: "Smoked Walnut & Gold Inlay Console", ar: "كونسول خشب الجوز المطعّم بالذهب" },
    brand: { en: "Poliform · Bespoke Edition", ar: "بوليفورم · إصدار خاص" },
    material: {
      en: "Smoked walnut veneer with brushed brass geometric inlay",
      ar: "خشب جوز مدخن مع تطعيمات هندسية من النحاس المصقول",
    },
    dimensions: { en: "180 × 48 × 82 cm", ar: "180 × 48 × 82 سم" },
    colors: ["#3A281E", "#C9A67E", "#F5F1EA"],
    priceAed: 36500,
    includedInSale: true,
    detail: {
      en: "Handcrafted entry and gallery console paired with an architectural brass-framed mirror.",
      ar: "كونسول استقبال مصنوع يدوياً يتكامل مع مرآة بإطار نحاسي هندسي فريد.",
    },
  },
  {
    id: "furn-chandelier",
    position: [-0.15, 0.52, -0.68],
    category: { en: "Lighting", ar: "الثريا والإضاءة" },
    name: { en: "Warm Recessed & Brass Architectural Halo", ar: "إضاءة معمارية دافئة بإطار برونزي" },
    brand: { en: "Flos Architectural", ar: "فلوس للإضاءة المعمارية" },
    material: {
      en: "Brushed champagne bronze & optical alabaster diffuser",
      ar: "برونز شامبين مصقول مع ناشر ضوئي من الألاباستر",
    },
    dimensions: { en: "Ø 120 × 28 cm", ar: "قطر 120 × ارتفاع 28 سم" },
    colors: ["#C9A67E", "#FAF8F4", "#24201D"],
    priceAed: 58000,
    includedInSale: true,
    detail: {
      en: "Tunable 2400K–3000K architectural lighting integrated directly with the residence's smart scene keypad.",
      ar: "إضاءة معمارية قابلة لتعديل الدفء (2400K–3000K) ومرتبطة بنظام المنزل الذكي.",
    },
  },
];

// Curated real alternate tile folders from /public/tiles for instant furniture/color style switching
const ALTERNATE_STYLE_TILES = [
  "FAC-00005/PLA-00044/HOT-00221",
  "FAC-00004/PLA-00033/HOT-00150",
  "FAC-00005/PLA-00065/HOT-00360",
  "FAC-00004/PLA-00039/HOT-00190",
  "FAC-00005/PLA-00043/HOT-00216",
];

const DEFAULT_ROOM_STORIES: LocalizedText[] = [
  {
    en: "A serene arrival framed by honed stone floors, concealed warm light, and quiet architectural proportion.",
    ar: "استقبال هادئ يجمع بين الرخام الطبيعي المصقول والإضاءة المخفية الدافئة بتوازن معماري متقن.",
  },
  {
    en: "Generous living volume designed for effortless hosting, acoustic serenity, and natural daylight flow.",
    ar: "مساحة معيشة رحبة صُممت للضيافة الراقية مع هدوء صوتي وانسيابية طبيعية للضوء.",
  },
  {
    en: "Formal entertaining zone uniting sculptural timber joinery with timeless warm stone surfaces.",
    ar: "جناح ضيافة وطعام يجمع بين دقة الأعمال الخشبية الفاخرة والأسطح الحجرية الدافئة.",
  },
  {
    en: "Intimate private sanctuary finished in tactile fabrics, soft recessed coves, and bespoke detailing.",
    ar: "مساحة خاصة هادئة بتشطيبات فاخرة وتفاصيل إضاءة مخفية تمنح أقصى درجات الراحة والخصوصية.",
  },
];

function buildWalkthroughTour(
  propertyId: string,
  facilitiesId: string,
  placeId: string,
  seeds: RoomSeed[]
): PropertyTourManifest {
  const rooms: TourRoomNode[] = seeds.map((seed, idx) => {
    const hotspots: TourPortalHotspot[] = [];

    const addPortal = (targetIdx: number, portalSuffix: string) => {
      const target = seeds[targetIdx];
      if (!target) return;

      const dx = target.mapPos.x - seed.mapPos.x;
      const dy = target.mapPos.y - seed.mapPos.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = dx / len;
      const nz = dy / len;

      // Place portal flush on the real marble floor plane (y = -0.95 matches cubemap floor)
      const radius = 1.48;
      hotspots.push({
        id: `${seed.hotId}-to-${target.hotId}-${portalSuffix}`,
        target: target.hotId,
        targetTilePath: `${facilitiesId}/${placeId}/${target.hotId}`,
        position: [
          Number((nx * radius).toFixed(3)),
          -0.95,
          Number((nz * radius).toFixed(3)),
        ],
        label: target.name,
      });
    };

    // Connect sequential walkthrough path (next & previous rooms)
    if (idx < seeds.length - 1) {
      addPortal(idx + 1, "next");
    }
    if (idx > 0) {
      addPortal(idx - 1, "prev");
    }

    // Add a natural cross-link on larger tours so users can branch directly
    if (seeds.length >= 5 && idx === 1 && seeds[3]) {
      addPortal(3, "branch");
    }
    if (seeds.length >= 6 && idx === 3 && seeds[1]) {
      addPortal(1, "return");
    }
    if (seeds.length >= 4 && idx === seeds.length - 1) {
      addPortal(0, "origin");
    }

    const primaryTilePath = `${facilitiesId}/${placeId}/${seed.hotId}`;
    const altTileA =
      ALTERNATE_STYLE_TILES[idx % ALTERNATE_STYLE_TILES.length] === primaryTilePath
        ? ALTERNATE_STYLE_TILES[(idx + 1) % ALTERNATE_STYLE_TILES.length]
        : ALTERNATE_STYLE_TILES[idx % ALTERNATE_STYLE_TILES.length];
    const altTileB =
      ALTERNATE_STYLE_TILES[(idx + 2) % ALTERNATE_STYLE_TILES.length] === primaryTilePath
        ? ALTERNATE_STYLE_TILES[(idx + 3) % ALTERNATE_STYLE_TILES.length]
        : ALTERNATE_STYLE_TILES[(idx + 2) % ALTERNATE_STYLE_TILES.length];

    return {
      id: seed.hotId,
      index: String(idx + 1).padStart(2, "0"),
      name: seed.name,
      zone: seed.zone,
      story: DEFAULT_ROOM_STORIES[idx % DEFAULT_ROOM_STORIES.length],
      facilitiesId,
      placeId,
      tileBase: seed.hotId,
      preview: seed.hotId,
      tilePath: primaryTilePath,
      maxLevel: seed.maxLevel ?? 4,
      mapPos: seed.mapPos,
      hotspots,
      styleVariants: [
        {
          id: `${seed.hotId}-style-signature`,
          name: { en: "Signature Travertine", ar: "الترافرتين الكلاسيكي" },
          subtitle: { en: "Warm Sand & Espresso", ar: "رملي دافئ وإسبرسو" },
          palette: ["#E6DEC8", "#A67C52", "#24201D"],
          tilePath: primaryTilePath,
        },
        {
          id: `${seed.hotId}-style-noir`,
          name: { en: "Obsidian & Cognac", ar: "الأسود الفاخر والجلد" },
          subtitle: { en: "Smoked Leather & Brass", ar: "جلد داكن ونحاس" },
          palette: ["#1F1D1B", "#8C5A34", "#C9A67E"],
          tilePath: altTileA,
        },
        {
          id: `${seed.hotId}-style-ivory`,
          name: { en: "Alabaster Minimal", ar: "الألاباستر العصري" },
          subtitle: { en: "Sunlit Ivory & Oak", ar: "عاجي مشرق وبلوط" },
          palette: ["#FAF8F4", "#D8CFC0", "#9E8466"],
          tilePath: altTileB,
        },
      ],
      furnitureItems: DEFAULT_FURNITURE_ITEMS.map((item, fIdx) => {
        const theta = idx * 0.65 + fIdx * 1.55;
        return {
          ...item,
          id: `${seed.hotId}-${item.id}`,
          position: [
            Number((Math.cos(theta) * 0.84).toFixed(3)),
            item.position[1],
            Number((Math.sin(theta) * 0.84).toFixed(3)),
          ],
        };
      }),
      materialPins: DEFAULT_MATERIAL_PINS.map((pin, pIdx) => {
        const angleOffset = idx * 0.85 + pIdx * 2.05;
        return {
          ...pin,
          id: `${seed.hotId}-${pin.id}`,
          position: [
            Number((Math.cos(angleOffset) * 0.82).toFixed(3)),
            pin.position[1],
            Number((Math.sin(angleOffset) * 0.82).toFixed(3)),
          ],
        };
      }),
    };
  });

  return {
    propertyId,
    facilitiesId,
    placeId,
    initialRoomId: rooms[0].id,
    rooms,
  };
}

export const PROPERTY_TOURS: Record<string, PropertyTourManifest> = {
  // 01 · Qasr Al-Manara Estate — FAC-00005 / PLA-00044 (Real 17-node suite)
  "1": buildWalkthroughTour("1", "FAC-00005", "PLA-00044", [
    {
      hotId: "HOT-00220",
      name: { en: "Arrival Foyer", ar: "بهو الاستقبال الرئيسي" },
      zone: { en: "Main Entrance", ar: "المدخل الرئيسي" },
      mapPos: { x: -0.62, y: 0.56 },
    },
    {
      hotId: "HOT-00221",
      name: { en: "Grand Living Salon", ar: "الصالة الرئيسية الفاخرة" },
      zone: { en: "Reception Wing", ar: "جناح الاستقبال" },
      mapPos: { x: -0.18, y: 0.34 },
    },
    {
      hotId: "HOT-00222",
      name: { en: "Formal Dining Pavilion", ar: "صالة الطعام الرسمية" },
      zone: { en: "Reception Wing", ar: "جناح الاستقبال" },
      mapPos: { x: 0.34, y: 0.24 },
    },
    {
      hotId: "HOT-00223",
      name: { en: "Private Arabic Majlis", ar: "المجلس الخاص" },
      zone: { en: "East Lounge", ar: "الجناح الشرقي" },
      mapPos: { x: -0.42, y: -0.18 },
    },
    {
      hotId: "HOT-00224",
      name: { en: "Gallery Corridor", ar: "الممر المعماري" },
      zone: { en: "Central Axis", ar: "المحور الأوسط" },
      mapPos: { x: 0.14, y: -0.12 },
    },
    {
      hotId: "HOT-00225",
      name: { en: "Principal Suite", ar: "الجناح الرئيسي" },
      zone: { en: "Private Wing", ar: "الجناح الخاص" },
      mapPos: { x: 0.62, y: -0.26 },
    },
    {
      hotId: "HOT-00226",
      name: { en: "Executive Lounge", ar: "غرفة المعيشة الخاصة" },
      zone: { en: "Private Wing", ar: "الجناح الخاص" },
      mapPos: { x: 0.32, y: -0.62 },
    },
    {
      hotId: "HOT-00228",
      name: { en: "Guest Suite", ar: "جناح الضيوف" },
      zone: { en: "North Wing", ar: "الجناح الشمالي" },
      mapPos: { x: -0.28, y: -0.64 },
    },
  ]),

  // 02 · The Burj Horizon Penthouse — FAC-00005 / PLA-00065
  "2": buildWalkthroughTour("2", "FAC-00005", "PLA-00065", [
    {
      hotId: "HOT-00359",
      name: { en: "Sky Entry Gallery", ar: "بهو البنتهاوس" },
      zone: { en: "Private Lift Lobby", ar: "مدخل المصعد الخاص" },
      mapPos: { x: -0.6, y: 0.5 },
    },
    {
      hotId: "HOT-00360",
      name: { en: "Panoramic Sky Salon", ar: "الصالة البانورامية" },
      zone: { en: "Main Residence", ar: "المساحة الرئيسية" },
      mapPos: { x: -0.12, y: 0.32 },
    },
    {
      hotId: "HOT-00362",
      name: { en: "Boulevard Dining Room", ar: "غرفة الطعام" },
      zone: { en: "Main Residence", ar: "المساحة الرئيسية" },
      mapPos: { x: 0.42, y: 0.18 },
    },
    {
      hotId: "HOT-00365",
      name: { en: "Chef's Show Kitchen", ar: "مطبخ الضيافة" },
      zone: { en: "Culinary Wing", ar: "جناح الضيافة" },
      mapPos: { x: 0.52, y: -0.34 },
    },
    {
      hotId: "HOT-00368",
      name: { en: "Master Horizon Suite", ar: "جناح النوم الرئيسي" },
      zone: { en: "Private Sanctuary", ar: "الجناح الخاص" },
      mapPos: { x: -0.05, y: -0.58 },
    },
    {
      hotId: "HOT-00371",
      name: { en: "Marble Spa Bath", ar: "حمام السبا الرخامي" },
      zone: { en: "Private Sanctuary", ar: "الجناح الخاص" },
      mapPos: { x: -0.56, y: -0.36 },
    },
  ]),

  // 03 · Hills View Limestone Villa — FAC-00005 / PLA-00065 (east wing nodes)
  "3": buildWalkthroughTour("3", "FAC-00005", "PLA-00065", [
    {
      hotId: "HOT-00375",
      name: { en: "Reception Lounge", ar: "صالة الاستقبال" },
      zone: { en: "Ground Level", ar: "الطابق الأرضي" },
      mapPos: { x: -0.55, y: 0.52 },
    },
    {
      hotId: "HOT-00376",
      name: { en: "Central Living Hall", ar: "الصالة المركزية" },
      zone: { en: "Ground Level", ar: "الطابق الأرضي" },
      mapPos: { x: -0.08, y: 0.28 },
    },
    {
      hotId: "HOT-00378",
      name: { en: "Dining & Kitchen Salon", ar: "صالة الطعام والمطبخ" },
      zone: { en: "Ground Level", ar: "الطابق الأرضي" },
      mapPos: { x: 0.46, y: 0.14 },
    },
    {
      hotId: "HOT-00380",
      name: { en: "Family Sitting Room", ar: "مجلس العائلة" },
      zone: { en: "West Wing", ar: "الجناح الغربي" },
      mapPos: { x: 0.34, y: -0.44 },
    },
    {
      hotId: "HOT-00383",
      name: { en: "Principal Bedroom", ar: "غرفة النوم الرئيسية" },
      zone: { en: "Upper Level", ar: "الطابق العلوي" },
      mapPos: { x: -0.22, y: -0.56 },
    },
    {
      hotId: "HOT-00386",
      name: { en: "Guest Suite", ar: "غرفة الضيوف" },
      zone: { en: "Upper Level", ar: "الطابق العلوي" },
      mapPos: { x: -0.62, y: -0.18 },
    },
  ]),

  // 04 · Villa Solis · Frond N — FAC-00004 / PLA-00033
  "4": buildWalkthroughTour("4", "FAC-00004", "PLA-00033", [
    {
      hotId: "HOT-00149",
      name: { en: "Beachfront Foyer", ar: "بهو الفيلا الشاطئية" },
      zone: { en: "Arrival", ar: "المدخل" },
      mapPos: { x: -0.58, y: 0.5 },
    },
    {
      hotId: "HOT-00150",
      name: { en: "Sea-View Living Pavilion", ar: "صالة الإطلالة البحرية" },
      zone: { en: "Main Salon", ar: "الصالة الرئيسية" },
      mapPos: { x: -0.1, y: 0.3 },
    },
    {
      hotId: "HOT-00151",
      name: { en: "Sunlit Dining Hall", ar: "صالة الطعام المضيئة" },
      zone: { en: "Main Salon", ar: "الصالة الرئيسية" },
      mapPos: { x: 0.42, y: 0.16 },
    },
    {
      hotId: "HOT-00153",
      name: { en: "Private Lounge", ar: "الجلسة الخاصة" },
      zone: { en: "Terrace Side", ar: "جهة الشاطئ" },
      mapPos: { x: 0.38, y: -0.44 },
    },
    {
      hotId: "HOT-00155",
      name: { en: "Ocean Master Suite", ar: "جناح النوم البحري" },
      zone: { en: "Upper Floor", ar: "الطابق العلوي" },
      mapPos: { x: -0.24, y: -0.54 },
    },
    {
      hotId: "HOT-00157",
      name: { en: "Private Dressing & Suite", ar: "جناح الملابس الخاص" },
      zone: { en: "Upper Floor", ar: "الطابق العلوي" },
      mapPos: { x: -0.6, y: -0.18 },
    },
  ]),

  // 05 · Canal Pavilion Duplex — FAC-00005 / PLA-00043
  "5": buildWalkthroughTour("5", "FAC-00005", "PLA-00043", [
    {
      hotId: "HOT-00215",
      name: { en: "Duplex Entry Gallery", ar: "مدخل الدوبلكس" },
      zone: { en: "Lower Level", ar: "الطابق السفلي" },
      mapPos: { x: -0.55, y: 0.48 },
    },
    {
      hotId: "HOT-00216",
      name: { en: "Double-Height Living", ar: "الصالة ذات الارتفاع المزدوج" },
      zone: { en: "Lower Level", ar: "الطابق السفلي" },
      mapPos: { x: -0.04, y: 0.26 },
    },
    {
      hotId: "HOT-00217",
      name: { en: "Canal Dining Lounge", ar: "صالة طعام القناة" },
      zone: { en: "Lower Level", ar: "الطابق السفلي" },
      mapPos: { x: 0.48, y: 0.08 },
    },
    {
      hotId: "HOT-00218",
      name: { en: "Master Suite", ar: "الجناح الرئيسي" },
      zone: { en: "Upper Level", ar: "الطابق العلوي" },
      mapPos: { x: 0.18, y: -0.48 },
    },
    {
      hotId: "HOT-00219",
      name: { en: "Private Study & Guest", ar: "غرفة المكتب والضيوف" },
      zone: { en: "Upper Level", ar: "الطابق العلوي" },
      mapPos: { x: -0.44, y: -0.42 },
    },
  ]),

  // 06 · Serenity Bay Sanctuary — FAC-00005 / PLA-00065 (west wing nodes)
  "6": buildWalkthroughTour("6", "FAC-00005", "PLA-00065", [
    {
      hotId: "HOT-00388",
      name: { en: "Sanctuary Entry", ar: "مدخل الفيلا" },
      zone: { en: "Arrival", ar: "المدخل" },
      mapPos: { x: -0.56, y: 0.52 },
    },
    {
      hotId: "HOT-00390",
      name: { en: "Bayfront Salon", ar: "صالة الخليج الرئيسية" },
      zone: { en: "Main Wing", ar: "الجناح الرئيسي" },
      mapPos: { x: -0.08, y: 0.3 },
    },
    {
      hotId: "HOT-00392",
      name: { en: "Dining Pavilion", ar: "جناح الطعام" },
      zone: { en: "Main Wing", ar: "الجناح الرئيسي" },
      mapPos: { x: 0.45, y: 0.14 },
    },
    {
      hotId: "HOT-00394",
      name: { en: "Garden Lounge", ar: "صالة الحديقة" },
      zone: { en: "South Wing", ar: "الجناح الجنوبي" },
      mapPos: { x: 0.3, y: -0.46 },
    },
    {
      hotId: "HOT-00396",
      name: { en: "Principal Bedroom Suite", ar: "الجناح الرئيسي" },
      zone: { en: "Private Quarters", ar: "الجناح الخاص" },
      mapPos: { x: -0.34, y: -0.5 },
    },
  ]),

  // 07 · Creekside Sky Villa — FAC-00004 / PLA-00039
  "7": buildWalkthroughTour("7", "FAC-00004", "PLA-00039", [
    {
      hotId: "HOT-00188",
      name: { en: "Sky Villa Entrance", ar: "مدخل الفيلا السماوية" },
      zone: { en: "Arrival", ar: "المدخل" },
      mapPos: { x: -0.54, y: 0.48 },
    },
    {
      hotId: "HOT-00190",
      name: { en: "Creek Horizon Salon", ar: "صالة إطلالة الخور" },
      zone: { en: "Main Level", ar: "الطابق الرئيسي" },
      mapPos: { x: -0.02, y: 0.26 },
    },
    {
      hotId: "HOT-00192",
      name: { en: "Entertaining Dining Room", ar: "غرفة طعام الضيافة" },
      zone: { en: "Main Level", ar: "الطابق الرئيسي" },
      mapPos: { x: 0.48, y: 0.08 },
    },
    {
      hotId: "HOT-00194",
      name: { en: "Master Sanctuary", ar: "الجناح الرئيسي" },
      zone: { en: "Private Level", ar: "الطابق الخاص" },
      mapPos: { x: 0.2, y: -0.48 },
    },
    {
      hotId: "HOT-00196",
      name: { en: "Second Suite", ar: "الجناح الثاني" },
      zone: { en: "Private Level", ar: "الطابق الخاص" },
      mapPos: { x: -0.44, y: -0.4 },
    },
  ]),

  // 08 · Al-Wasl Heritage Compound — FAC-00004 / PLA-00040
  "8": buildWalkthroughTour("8", "FAC-00004", "PLA-00040", [
    {
      hotId: "HOT-00198",
      name: { en: "Courtyard Foyer", ar: "بهو الفناء الداخلي" },
      zone: { en: "Main Villa", ar: "الفيلا الرئيسية" },
      mapPos: { x: -0.56, y: 0.5 },
    },
    {
      hotId: "HOT-00200",
      name: { en: "Grand Majlis", ar: "المجلس الكبير" },
      zone: { en: "Main Villa", ar: "الفيلا الرئيسية" },
      mapPos: { x: -0.05, y: 0.28 },
    },
    {
      hotId: "HOT-00202",
      name: { en: "Family Salon", ar: "الصالة العائلية" },
      zone: { en: "Central Wing", ar: "الجناح الأوسط" },
      mapPos: { x: 0.48, y: 0.1 },
    },
    {
      hotId: "HOT-00204",
      name: { en: "Dining Pavilion", ar: "جناح الطعام" },
      zone: { en: "Central Wing", ar: "الجناح الأوسط" },
      mapPos: { x: 0.24, y: -0.46 },
    },
    {
      hotId: "HOT-00206",
      name: { en: "Royal Suite", ar: "الجناح الملكي" },
      zone: { en: "Private Wing", ar: "الجناح الخاص" },
      mapPos: { x: -0.42, y: -0.42 },
    },
  ]),

  // 09 · Marina Crown Penthouse — FAC-00005 / PLA-00044 (upper level nodes)
  "9": buildWalkthroughTour("9", "FAC-00005", "PLA-00044", [
    {
      hotId: "HOT-00229",
      name: { en: "Penthouse Reception", ar: "مدخل البنتهاوس" },
      zone: { en: "Arrival", ar: "المدخل" },
      mapPos: { x: -0.54, y: 0.48 },
    },
    {
      hotId: "HOT-00231",
      name: { en: "Marina View Salon", ar: "صالة إطلالة المارينا" },
      zone: { en: "Main Residence", ar: "الصالة الرئيسية" },
      mapPos: { x: -0.02, y: 0.28 },
    },
    {
      hotId: "HOT-00233",
      name: { en: "Dining & Lounge", ar: "صالة الطعام والاستراحة" },
      zone: { en: "Main Residence", ar: "الصالة الرئيسية" },
      mapPos: { x: 0.46, y: 0.08 },
    },
    {
      hotId: "HOT-00235",
      name: { en: "Principal Marina Suite", ar: "الجناح الرئيسي" },
      zone: { en: "Private Wing", ar: "الجناح الخاص" },
      mapPos: { x: 0.16, y: -0.48 },
    },
    {
      hotId: "HOT-00236",
      name: { en: "Guest Suite", ar: "جناح الضيوف" },
      zone: { en: "Private Wing", ar: "الجناح الخاص" },
      mapPos: { x: -0.44, y: -0.4 },
    },
  ]),
};

export function getPropertyTourManifest(propertyId: string): PropertyTourManifest {
  return PROPERTY_TOURS[propertyId] ?? PROPERTY_TOURS["1"];
}

export function getTilesBaseUrl(): string {
  const custom = process.env.NEXT_PUBLIC_TILES_BASE_URL?.trim();
  if (!custom) return "/tiles";
  return custom.replace(/\/+$/, "");
}

export function resolveRoomTilePath(room: TourRoomNode): string {
  if (room.tilePath && room.tilePath.trim().length > 0) {
    return room.tilePath.replace(/^\/+|\/+$/g, "");
  }
  return `${room.facilitiesId}/${room.placeId}/${room.tileBase}`;
}

export function getRoomPreviewUrl(room: TourRoomNode): string {
  return `${getTilesBaseUrl()}/${resolveRoomTilePath(room)}/preview.jpg`;
}

export function getRoomTileUrl(
  room: TourRoomNode,
  level: number,
  faceKey: string,
  tileY: number,
  tileX: number
): string {
  return `${getTilesBaseUrl()}/${resolveRoomTilePath(room)}/${level}/${faceKey}/${tileY}/${tileX}.jpg`;
}

/**
 * Returns the crisp single-tile Level 1 front-face URL for room thumbnail strip cards
 * (instant, crisp square thumbnail with zero vertical-strip cropping distortion!).
 */
export function getRoomThumbUrl(room: TourRoomNode): string {
  return `${getTilesBaseUrl()}/${resolveRoomTilePath(room)}/1/f/0/0.jpg`;
}

export function getThumbUrlForTilePath(tilePath: string): string {
  const clean = tilePath.replace(/^\/+|\/+$/g, "");
  return `${getTilesBaseUrl()}/${clean}/1/f/0/0.jpg`;
}
