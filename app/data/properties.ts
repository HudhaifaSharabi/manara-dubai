import type { Locale } from "./translations";

export type LocalizedString = {
  en: string;
  ar: string;
};

export type PropertyCategory =
  | "villa"
  | "penthouse"
  | "mansion"
  | "duplex"
  | "off-plan";

export type PropertySpec = {
  label: LocalizedString;
  value: LocalizedString;
};

export type Property = {
  id: string;
  code: string;
  category: PropertyCategory;
  title: LocalizedString;
  location: LocalizedString;
  enclave: LocalizedString;
  priceAed: number;
  price: LocalizedString;
  estimatedYieldPct: number;
  coordinates: { lat: number; lng: number };
  beds: number;
  baths: number;
  areaSqFt: number;
  status: LocalizedString;
  tag?: LocalizedString;
  tourUrl: string;
  image: string;
  gallery: string[];
  description: LocalizedString;
  highlights: { en: string[]; ar: string[] };
  amenities: { en: string[]; ar: string[] };
  specs: PropertySpec[];
};

export const properties: Property[] = [
  {
    id: "1",
    code: "MNR-01",
    category: "mansion",
    title: {
      en: "Qasr Al-Manara Estate",
      ar: "قصر المنارة الخاص",
    },
    location: {
      en: "Emirates Hills, Dubai",
      ar: "إيميريتس هيلز، دبي",
    },
    enclave: {
      en: "Emirates Hills",
      ar: "إيميريتس هيلز",
    },
    priceAed: 115000000,
    price: {
      en: "AED 115,000,000",
      ar: "115,000,000 د.إ",
    },
    estimatedYieldPct: 7.4,
    coordinates: { lat: 25.0706, lng: 55.1665 },
    beds: 7,
    baths: 10,
    areaSqFt: 21500,
    status: { en: "Off-Market", ar: "خارج السوق" },
    tag: { en: "Trophy Asset", ar: "أصل نادر" },
    tourUrl: "http://localhost:3002/realViewWeb/FAC-00005/PLA-00044",
    image: "/featured-properties/ai-generated-modern-styled-entryway.jpg",
    gallery: [
      "/featured-properties/ai-generated-modern-styled-entryway.jpg",
      "/featured-properties/3d-room-interior-with-classic-design-furniture.jpg",
      "/featured-properties/2.jpg",
      "/featured-properties/5.jpg",
      "/featured-properties/4.jpg",
    ],
    description: {
      en: "A monumental private mansion overlooking the Montgomerie Championship Golf Course and Dubai Marina skyline. Designed around tranquil reflecting pools, a sculptural arrival gallery, and museum-grade Italian travertine.",
      ar: "قصر خاص مهيب يطل على ملعب مونتجمري للجولف وأفق دبي مارينا. صُمم حول أحواض مائية هادئة وبهو استقبال نحتي مهيب بأرقى أنواع حجر الترافرتين الإيطالي.",
    },
    highlights: {
      en: [
        "Triple-height sculptural travertine arrival gallery",
        "Panoramic golf course & Dubai Marina skyline views",
        "Private subterranean wellness spa & hammam",
        "Showroom garage for 10 collector vehicles",
      ],
      ar: [
        "بهو استقبال نحتي بارتفاع ثلاثي من الترافرتين الطبيعي",
        "إطلالة مفتوحة على ملعب الجولف وأفق دبي مارينا",
        "منتجع صحي وحمام مغربي خاص تحت الأرض",
        "معرض سيارات تحت الأرض يتسع لـ 10 سيارات نادرة",
      ],
    },
    amenities: {
      en: [
        "Golf Frontage",
        "Private Hammam",
        "Home Cinema",
        "Internal Elevator",
        "10-Car Showroom",
      ],
      ar: [
        "إطلالة مباشرة على الجولف",
        "حمام وسبا خاص",
        "سينما خاصة",
        "مصعد داخلي",
        "معرض 10 سيارات",
      ],
    },
    specs: [
      {
        label: { en: "Residence Type", ar: "فئة العقار" },
        value: { en: "Bespoke Private Mansion", ar: "قصر خاص مصمم حسب الطلب" },
      },
      {
        label: { en: "Plot Area", ar: "مساحة الأرض" },
        value: { en: "28,400 sq.ft", ar: "28,400 قدم²" },
      },
      {
        label: { en: "Completion", ar: "سنة الإنجاز" },
        value: { en: "2025", ar: "2025" },
      },
      {
        label: { en: "Privacy Tier", ar: "مستوى الخصوصية" },
        value: { en: "Gated Sector E", ar: "القطاع E المغلق" },
      },
    ],
  },
  {
    id: "2",
    code: "MNR-02",
    category: "penthouse",
    title: {
      en: "The Burj Horizon Penthouse",
      ar: "بنتهاوس أفق برج خليفة",
    },
    location: {
      en: "Downtown Dubai · Boulevard",
      ar: "داون تاون دبي · البوليفارد",
    },
    enclave: {
      en: "Downtown Dubai",
      ar: "داون تاون دبي",
    },
    priceAed: 42000000,
    price: {
      en: "AED 42,000,000",
      ar: "42,000,000 د.إ",
    },
    estimatedYieldPct: 8.6,
    coordinates: { lat: 25.1972, lng: 55.2744 },
    beds: 4,
    baths: 5,
    areaSqFt: 6850,
    status: { en: "Exclusive", ar: "حصري" },
    tag: { en: "Full Floor", ar: "طابق كامل" },
    tourUrl: "http://localhost:3002/realViewWeb/FAC-00005/PLA-00044",
    image:
      "/featured-properties/3d-room-interior-with-classic-design-furniture.jpg",
    gallery: [
      "/featured-properties/3d-room-interior-with-classic-design-furniture.jpg",
      "/featured-properties/ai-generated-modern-styled-entryway.jpg",
      "/featured-properties/2.jpg",
      "/featured-properties/5.jpg",
      "/featured-properties/3.jpg",
    ],
    description: {
      en: "Occupying an entire upper floor above Mohammed Bin Rashid Boulevard, this bespoke sky residence pairs classic European gallery proportions with sweeping 270-degree views of Burj Khalifa and the Dubai Fountain.",
      ar: "يحتل طابقاً علوياً كاملاً فوق بوليفارد محمد بن راشد، ويجمع هذا البنتهاوس السماوي بين التناسب الأوروبي الكلاسيكي وإطلالات بانورامية بزاوية 270 درجة على برج خليفة ونافورة دبي.",
    },
    highlights: {
      en: [
        "Direct private elevator opening into marble foyer",
        "270° panoramic Burj Khalifa & Fountain vistas",
        "Wrap-around landscaped sky terrace (1,400 sq.ft)",
        "Custom bronze lighting & acoustic glass envelope",
      ],
      ar: [
        "مصعد خاص يفتح مباشرة على بهو رخامي فاخر",
        "إطلالة بانورامية 270° على برج خليفة والنافورة",
        "تراس سماوي محيط بمساحة 1,400 قدم²",
        "إضاءة برونزية مخصصة وزجاج عازل للصوت",
      ],
    },
    amenities: {
      en: [
        "Private Lift",
        "24/7 Concierge",
        "Valet Parking",
        "Sky Lounge",
        "Private Gym",
      ],
      ar: [
        "مصعد خاص",
        "كونسيرج 24/7",
        "خدمة صف السيارات",
        "لاونج سماوي",
        "نادي رياضي خاص",
      ],
    },
    specs: [
      {
        label: { en: "Residence Type", ar: "فئة العقار" },
        value: { en: "Full-Floor Sky Penthouse", ar: "بنتهاوس طابق كامل" },
      },
      {
        label: { en: "Elevation", ar: "الطابق" },
        value: { en: "Level 58", ar: "الطابق 58" },
      },
      {
        label: { en: "Terrace Area", ar: "مساحة التراس" },
        value: { en: "1,400 sq.ft", ar: "1,400 قدم²" },
      },
      {
        label: { en: "Parking", ar: "المواقف" },
        value: { en: "4 Climate-Controlled Bays", ar: "4 مواقف مكيفة" },
      },
    ],
  },
  {
    id: "3",
    code: "MNR-03",
    category: "villa",
    title: {
      en: "Hills View Limestone Villa",
      ar: "فيلا الحجر الجيري · دبي هيلز",
    },
    location: {
      en: "Dubai Hills Grove, Dubai",
      ar: "دبي هيلز جروف، دبي",
    },
    enclave: {
      en: "Dubai Hills",
      ar: "دبي هيلز",
    },
    priceAed: 54000000,
    price: {
      en: "AED 54,000,000",
      ar: "54,000,000 د.إ",
    },
    estimatedYieldPct: 8.1,
    coordinates: { lat: 25.1124, lng: 55.2452 },
    beds: 6,
    baths: 7,
    areaSqFt: 14800,
    status: { en: "Exclusive", ar: "حصري" },
    tag: { en: "Golf Views", ar: "إطلالة جولف" },
    tourUrl: "http://localhost:3002/realViewWeb/FAC-00005/PLA-00044",
    image: "/featured-properties/2.jpg",
    gallery: [
      "/featured-properties/2.jpg",
      "/featured-properties/ai-generated-modern-styled-entryway.jpg",
      "/featured-properties/3d-room-interior-with-classic-design-furniture.jpg",
      "/featured-properties/5.jpg",
      "/featured-properties/3.jpg",
    ],
    description: {
      en: "Set on Dubai Hills Estate's prestigious Street of Dreams, this sunlit residence balances serene desert modernism with lush golf fairways and an uninterrupted Downtown Dubai skyline backdrop.",
      ar: "تقع في شارع الأحلام المرموق بدبي هيلز إستيت، وتوازن هذه الفيلا المشمسة بين الحداثة الصحراوية الهادئة ومسطحات الجولف الخضراء مع خلفية أفق داون تاون دبي.",
    },
    highlights: {
      en: [
        "Elevated double plot on Dubai Hills Grove",
        "Double-height wood & limestone living pavilion",
        "Rooftop sunset terrace with Burj Khalifa backdrop",
        "Private basement wellness suite & cinema lounge",
      ],
      ar: [
        "قطعة أرض مزدوجة مرتفعة في دبي هيلز جروف",
        "صالة بارتفاع مزدوج من الخشب الطبيعي والحجر الجيري",
        "تراس علوي للغروب بخلفية برج خليفة",
        "جناح استجمام وسينما خاصة في الطابق السفلي",
      ],
    },
    amenities: {
      en: [
        "Roof Terrace",
        "Sunken Majlis",
        "25m Lap Pool",
        "Home Spa",
        "6-Car Basement",
      ],
      ar: [
        "تراس علوي",
        "مجلس غائر",
        "مسبح 25 متراً",
        "سبا منزلي",
        "مرآب لـ 6 سيارات",
      ],
    },
    specs: [
      {
        label: { en: "Residence Type", ar: "فئة العقار" },
        value: { en: "Modernist Estate Villa", ar: "فيلا حديثة مستقلة" },
      },
      {
        label: { en: "Plot Area", ar: "مساحة الأرض" },
        value: { en: "18,900 sq.ft", ar: "18,900 قدم²" },
      },
      {
        label: { en: "Completion", ar: "سنة الإنجاز" },
        value: { en: "2025", ar: "2025" },
      },
      {
        label: { en: "Parking", ar: "المواقف" },
        value: { en: "6 Underground Bays", ar: "6 مواقف سفلية" },
      },
    ],
  },
  {
    id: "4",
    code: "MNR-04",
    category: "villa",
    title: {
      en: "Villa Solis · Frond N",
      ar: "فيلا سوليس · السعفة N",
    },
    location: {
      en: "Palm Jumeirah, Dubai",
      ar: "نخلة جميرا، دبي",
    },
    enclave: {
      en: "Palm Jumeirah",
      ar: "نخلة جميرا",
    },
    priceAed: 68500000,
    price: {
      en: "AED 68,500,000",
      ar: "68,500,000 د.إ",
    },
    estimatedYieldPct: 8.5,
    coordinates: { lat: 25.1193, lng: 55.1387 },
    beds: 6,
    baths: 8,
    areaSqFt: 11400,
    status: { en: "Private Sale", ar: "بيع خاص" },
    tag: { en: "Beachfront", ar: "واجهة بحرية" },
    tourUrl: "http://localhost:3002/realViewWeb/FAC-00005/PLA-00044",
    image: "/featured-properties/5.jpg",
    gallery: [
      "/featured-properties/5.jpg",
      "/featured-properties/ai-generated-modern-styled-entryway.jpg",
      "/featured-properties/2.jpg",
      "/featured-properties/3d-room-interior-with-classic-design-furniture.jpg",
      "/featured-properties/3.jpg",
    ],
    description: {
      en: "An architectural travertine sanctuary directly on Palm Jumeirah's private white-sand shoreline. Double-height glass volumes frame sunset views toward Atlantis The Royal, finished in Italian stone and smoked oak.",
      ar: "ملاذ معماري على الشاطئ الرملي الخاص لنخلة جميرا. صالات زجاجية بارتفاع مزدوج تفتح على مشهد الغروب نحو أتلانتس ذا رويال، بتشطيبات من الحجر الإيطالي والبلوط المدخّن.",
    },
    highlights: {
      en: [
        "Private 32-meter beachfront with infinity horizon pool",
        "Double-height salon & acoustic glass façade",
        "Bespoke Italian kitchen with Gaggenau 400 series",
        "Full KNX architectural lighting & climate automation",
      ],
      ar: [
        "شاطئ خاص بطول 32 متراً مع مسبح لا متناهٍ على الأفق",
        "مجلس رئيسي بارتفاع مزدوج وواجهات زجاجية عازلة للصوت",
        "مطبخ إيطالي مصمم خصيصاً بأجهزة Gaggenau 400",
        "نظام تحكم ذكي متكامل للإضاءة المعمارية والتكييف",
      ],
    },
    amenities: {
      en: [
        "Private Beach",
        "Infinity Pool",
        "Wellness Spa",
        "Private Cinema",
        "6-Car Gallery",
      ],
      ar: [
        "شاطئ خاص",
        "مسبح لا متناهٍ",
        "سبا خاص",
        "سينما منزلية",
        "مرآب لـ 6 سيارات",
      ],
    },
    specs: [
      {
        label: { en: "Residence Type", ar: "فئة العقار" },
        value: { en: "Signature Beachfront Villa", ar: "فيلا شاطئية أيقونية" },
      },
      {
        label: { en: "Completion", ar: "سنة الإنجاز" },
        value: { en: "2025 · Brand New", ar: "2025 · تسليم جديد" },
      },
      {
        label: { en: "Plot Area", ar: "مساحة الأرض" },
        value: { en: "13,800 sq.ft", ar: "13,800 قدم²" },
      },
      {
        label: { en: "360° Capture", ar: "توثيق 360°" },
        value: { en: "8K Spatial Twin Ready", ar: "توأم مكاني جاهز بدقة 8K" },
      },
    ],
  },
  {
    id: "5",
    code: "MNR-05",
    category: "duplex",
    title: {
      en: "The DIFC Atelier Duplex",
      ar: "دوبلكس أتيليه DIFC",
    },
    location: {
      en: "DIFC · Gate District, Dubai",
      ar: "مركز دبي المالي العالمي (DIFC)",
    },
    enclave: {
      en: "DIFC",
      ar: "مركز دبي المالي",
    },
    priceAed: 19800000,
    price: {
      en: "AED 19,800,000",
      ar: "19,800,000 د.إ",
    },
    estimatedYieldPct: 9.1,
    coordinates: { lat: 25.2116, lng: 55.2816 },
    beds: 3,
    baths: 4,
    areaSqFt: 4350,
    status: { en: "Private Sale", ar: "بيع خاص" },
    tag: { en: "Turnkey", ar: "مفروش بالكامل" },
    tourUrl: "http://localhost:3002/realViewWeb/FAC-00005/PLA-00044",
    image: "/featured-properties/3.jpg",
    gallery: [
      "/featured-properties/3.jpg",
      "/featured-properties/ai-generated-modern-styled-entryway.jpg",
      "/featured-properties/2.jpg",
      "/featured-properties/3d-room-interior-with-classic-design-furniture.jpg",
      "/featured-properties/4.jpg",
    ],
    description: {
      en: "A gallery-inspired architectural duplex curated for global executives and collectors in the heart of DIFC. Warm travertine floors, bronze staircases, and floor-to-ceiling views of the Museum of the Future.",
      ar: "دوبلكس معماري مستوحى من صالات العرض الفنية في قلب مركز دبي المالي العالمي، بأرضيات ترافرتين دافئة وإطلالات كاملة على متحف المستقبل.",
    },
    highlights: {
      en: [
        "Direct skyline framing of Museum of the Future",
        "Fully furnished with custom Minotti & Poliform pieces",
        "Private executive study & acoustic boardroom",
        "Steps from Zuma, LPM, and DIFC art galleries",
      ],
      ar: [
        "إطلالة مباشرة ومؤطرة على متحف المستقبل",
        "تأثيث كامل بقطع مختارة من Minotti و Poliform",
        "مكتب تنفيذي خاص مع عزل صوتي متكامل",
        "على خطوات من أرقى مطاعم ومعارض DIFC الفنية",
      ],
    },
    amenities: {
      en: [
        "Turnkey Furnished",
        "Executive Study",
        "Concierge 24/7",
        "Lap Pool",
        "Private Lounge",
      ],
      ar: [
        "تأثيث فاخر متكامل",
        "مكتب تنفيذي",
        "كونسيرج 24/7",
        "مسبح أولمبي",
        "لاونج خاص",
      ],
    },
    specs: [
      {
        label: { en: "Residence Type", ar: "فئة العقار" },
        value: { en: "Architectural Duplex", ar: "دوبلكس معماري" },
      },
      {
        label: { en: "Elevation", ar: "الطابق" },
        value: { en: "Levels 34–35", ar: "الطابق 34–35" },
      },
      {
        label: { en: "Furnishing", ar: "التأثيث" },
        value: { en: "Bespoke Turnkey", ar: "جاهز بأثاث مصمم خاص" },
      },
      {
        label: { en: "Parking", ar: "المواقف" },
        value: { en: "3 Dedicated Bays", ar: "3 مواقف مخصصة" },
      },
    ],
  },
  {
    id: "6",
    code: "MNR-06",
    category: "off-plan",
    title: {
      en: "Jumeirah Bay Sea Pavilion",
      ar: "جناح بحر جزيرة جميرا باي",
    },
    location: {
      en: "Jumeirah Bay Island, Dubai",
      ar: "جزيرة جميرا باي، دبي",
    },
    enclave: {
      en: "Jumeirah Bay",
      ar: "جميرا باي",
    },
    priceAed: 89000000,
    price: {
      en: "AED 89,000,000",
      ar: "89,000,000 د.إ",
    },
    estimatedYieldPct: 8.2,
    coordinates: { lat: 25.2134, lng: 55.2392 },
    beds: 5,
    baths: 7,
    areaSqFt: 13200,
    status: { en: "Off-Plan 2027", ar: "على الخارطة 2027" },
    tag: { en: "Yacht Berth", ar: "مرسى يخت" },
    tourUrl: "http://localhost:3002/realViewWeb/FAC-00005/PLA-00044",
    image: "/featured-properties/4.jpg",
    gallery: [
      "/featured-properties/4.jpg",
      "/featured-properties/ai-generated-modern-styled-entryway.jpg",
      "/featured-properties/5.jpg",
      "/featured-properties/3d-room-interior-with-classic-design-furniture.jpg",
      "/featured-properties/2.jpg",
    ],
    description: {
      en: "Minimalist coastal architecture steps from the Bulgari Yacht Club. Seamlessly blurs indoor limestone galleries with cantilevered terraces hovering above turquoise Arabian Gulf waters.",
      ar: "عمارة ساحلية فائقة البساطة على خطوات من نادي بولغري لليخوت، تمزج بسلاسة بين الصالات المكسوة بالحجر الجيري والتراسات المعلّقة فوق مياه الخليج العربي.",
    },
    highlights: {
      en: [
        "Direct access to private marina & superyacht berth",
        "Cantilevered sunset deck over open Gulf water",
        "Curated art-wall lighting throughout main gallery",
        "60/40 bespoke handover payment plan",
      ],
      ar: [
        "وصول مباشر إلى المرسى الخاص ورصيف اليخوت",
        "تراس معلق بإطلالة مباشرة على مياه الخليج",
        "إضاءة متحفية مخصصة للأعمال الفنية في الصالة الرئيسية",
        "خطة سداد مرنة 60/40 حتى التسليم",
      ],
    },
    amenities: {
      en: [
        "Yacht Club Access",
        "Infinity Deck",
        "Art Lighting",
        "Smart Security",
        "Private Gym",
      ],
      ar: [
        "عضوية نادي اليخوت",
        "تراس لا متناهٍ",
        "إضاءة فنية",
        "أمن ذكي",
        "نادي رياضي خاص",
      ],
    },
    specs: [
      {
        label: { en: "Residence Type", ar: "فئة العقار" },
        value: { en: "Waterfront Pavilion", ar: "جناح على الواجهة البحرية" },
      },
      {
        label: { en: "Handover", ar: "موعد التسليم" },
        value: { en: "Q4 2027", ar: "الربع الرابع 2027" },
      },
      {
        label: { en: "View", ar: "الإطلالة" },
        value: { en: "Open Sea & Skyline", ar: "بحر مفتوح وأفق دبي" },
      },
      {
        label: { en: "Parking", ar: "المواقف" },
        value: { en: "5 Covered Bays", ar: "5 مواقف مغطاة" },
      },
    ],
  },
  {
    id: "7",
    code: "MNR-07",
    category: "penthouse",
    title: {
      en: "Marina Crown Sky Residence",
      ar: "مسكن تاج دبي مارينا السماوي",
    },
    location: {
      en: "Dubai Marina · Promenade",
      ar: "دبي مارينا · البروميناد",
    },
    enclave: {
      en: "Dubai Marina",
      ar: "دبي مارينا",
    },
    priceAed: 27500000,
    price: {
      en: "AED 27,500,000",
      ar: "27,500,000 د.إ",
    },
    estimatedYieldPct: 9.4,
    coordinates: { lat: 25.0805, lng: 55.1403 },
    beds: 4,
    baths: 5,
    areaSqFt: 5400,
    status: { en: "Private Sale", ar: "بيع خاص" },
    tag: { en: "Marina Views", ar: "إطلالة المارينا" },
    tourUrl: "http://localhost:3002/realViewWeb/FAC-00005/PLA-00044",
    image: "/featured-properties/ai-generated-modern-styled-entryway.jpg",
    gallery: [
      "/featured-properties/ai-generated-modern-styled-entryway.jpg",
      "/featured-properties/2.jpg",
      "/featured-properties/5.jpg",
    ],
    description: {
      en: "An elevated duplex penthouse commanding sweeping sunset vistas across Palm Jumeirah, Bluewaters Island, and the yacht-lined waters of Dubai Marina.",
      ar: "بنتهاوس دوبلكس مرتفع يطل على مشهد غروب بانورامي يجمع نخلة جميرا وجزيرة بلوواترز ومياه دبي مارينا.",
    },
    highlights: {
      en: [
        "Private plunge pool on sky terrace",
        "Unobstructed Palm & Ain Dubai views",
        "Dedicated concierge & marina yacht access",
      ],
      ar: [
        "مسبح خاص على التراس السماوي",
        "إطلالة مفتوحة على النخلة وعين دبي",
        "كونسيرج خاص ووصول مباشر لمرسى اليخوت",
      ],
    },
    amenities: {
      en: ["Sky Plunge Pool", "Private Lift", "Valet", "Marina Access"],
      ar: ["مسبح سماوي", "مصعد خاص", "خدمة صف السيارات", "وصول للمرسى"],
    },
    specs: [
      {
        label: { en: "Residence Type", ar: "فئة العقار" },
        value: { en: "Duplex Sky Penthouse", ar: "بنتهاوس دوبلكس" },
      },
      {
        label: { en: "Elevation", ar: "الطابق" },
        value: { en: "Level 64", ar: "الطابق 64" },
      },
      {
        label: { en: "Completion", ar: "سنة الإنجاز" },
        value: { en: "2024", ar: "2024" },
      },
      {
        label: { en: "Parking", ar: "المواقف" },
        value: { en: "3 Bays", ar: "3 مواقف" },
      },
    ],
  },
  {
    id: "8",
    code: "MNR-08",
    category: "off-plan",
    title: {
      en: "The Canal Bronze Residences",
      ar: "مساكن القناة المائية البرونزية",
    },
    location: {
      en: "Dubai Water Canal · Business Bay",
      ar: "قناة دبي المائية · الخليج التجاري",
    },
    enclave: {
      en: "Business Bay",
      ar: "الخليج التجاري",
    },
    priceAed: 16400000,
    price: {
      en: "AED 16,400,000",
      ar: "16,400,000 د.إ",
    },
    estimatedYieldPct: 9.2,
    coordinates: { lat: 25.1851, lng: 55.2662 },
    beds: 3,
    baths: 4,
    areaSqFt: 3820,
    status: { en: "Off-Plan 2026", ar: "على الخارطة 2026" },
    tag: { en: "Canal Front", ar: "واجهة القناة" },
    tourUrl: "http://localhost:3002/realViewWeb/FAC-00005/PLA-00044",
    image: "/featured-properties/2.jpg",
    gallery: [
      "/featured-properties/2.jpg",
      "/featured-properties/3d-room-interior-with-classic-design-furniture.jpg",
      "/featured-properties/ai-generated-modern-styled-entryway.jpg",
    ],
    description: {
      en: "Boutique waterfront residences sculpted in travertine and architectural bronze directly along the Dubai Water Canal promenade, 5 minutes from Burj Khalifa.",
      ar: "مساكن بوتيك على الواجهة المائية لقناة دبي المائية بتفاصيل الترافرتين والبرونز المعماري، على بعد 5 دقائق من برج خليفة.",
    },
    highlights: {
      en: [
        "Direct Dubai Water Canal boardwalk access",
        "Private resident jetty & wellness sanctuary",
        "50/50 post-handover investment plan",
      ],
      ar: [
        "وصول مباشر إلى ممشى قناة دبي المائية",
        "رصيف قوارب خاص ونادٍ صحي للسكان",
        "خطة سداد استثمارية 50/50",
      ],
    },
    amenities: {
      en: ["Waterfront Jetty", "Infinity Pool", "Concierge", "EV Charging"],
      ar: ["رصيف بحري", "مسبح لا متناهٍ", "كونسيرج", "شحن كهربائي"],
    },
    specs: [
      {
        label: { en: "Residence Type", ar: "فئة العقار" },
        value: { en: "Canal Residence", ar: "مسكن على القناة المائية" },
      },
      {
        label: { en: "Handover", ar: "التسليم" },
        value: { en: "Q3 2026", ar: "الربع الثالث 2026" },
      },
      {
        label: { en: "View", ar: "الإطلالة" },
        value: { en: "Water Canal & Burj", ar: "القناة المائية وبرج خليفة" },
      },
      {
        label: { en: "Parking", ar: "المواقف" },
        value: { en: "2 Bays", ar: "موقفان" },
      },
    ],
  },
  {
    id: "9",
    code: "MNR-09",
    category: "mansion",
    title: {
      en: "District One Crystal Sanctuary",
      ar: "ملاذ الكريستال · دستركت ون",
    },
    location: {
      en: "MBR City · District One, Dubai",
      ar: "مدينة محمد بن راشد · دستركت ون",
    },
    enclave: {
      en: "District One",
      ar: "دستركت ون",
    },
    priceAed: 49500000,
    price: {
      en: "AED 49,500,000",
      ar: "49,500,000 د.إ",
    },
    estimatedYieldPct: 7.9,
    coordinates: { lat: 25.1585, lng: 55.2764 },
    beds: 6,
    baths: 8,
    areaSqFt: 12900,
    status: { en: "Exclusive", ar: "حصري" },
    tag: { en: "Crystal Lagoon", ar: "البحيرة الكريستالية" },
    tourUrl: "http://localhost:3002/realViewWeb/FAC-00005/PLA-00044",
    image: "/featured-properties/3d-room-interior-with-classic-design-furniture.jpg",
    gallery: [
      "/featured-properties/3d-room-interior-with-classic-design-furniture.jpg",
      "/featured-properties/5.jpg",
      "/featured-properties/ai-generated-modern-styled-entryway.jpg",
    ],
    description: {
      en: "Contemporary lagoon-front mansion enjoying private turquoise shoreline access just 7 minutes from Downtown Dubai, designed with calm limestone courtyards and bespoke bronze finishes.",
      ar: "قصر عصري على الواجهة المباشرة للبحيرة الكريستالية بشاطئ خاص على بُعد 7 دقائق من داون تاون دبي، بفناءات حجرية هادئة وتشطيبات برونزية مصقولة.",
    },
    highlights: {
      en: [
        "Direct private access to the 7km Crystal Lagoon",
        "Interior courtyard with water feature & skylight",
        "Private basement cinema & gym pavilion",
      ],
      ar: [
        "وصول شاطئي مباشر إلى البحيرة الكريستالية (7 كم)",
        "فناء داخلي بإضاءة سماوية ومسطح مائي",
        "سينما خاصة ونادٍ رياضي في الطابق السفلي",
      ],
    },
    amenities: {
      en: ["Lagoon Beach", "Private Pool", "Cinema", "Staff Suite"],
      ar: ["شاطئ البحيرة", "مسبح خاص", "سينما", "جناح طاقم"],
    },
    specs: [
      {
        label: { en: "Residence Type", ar: "فئة العقار" },
        value: { en: "Lagoon-Front Mansion", ar: "قصر على البحيرة" },
      },
      {
        label: { en: "Plot Area", ar: "مساحة الأرض" },
        value: { en: "15,200 sq.ft", ar: "15,200 قدم²" },
      },
      {
        label: { en: "Completion", ar: "سنة الإنجاز" },
        value: { en: "2025", ar: "2025" },
      },
      {
        label: { en: "Parking", ar: "المواقف" },
        value: { en: "5 Bays", ar: "5 مواقف" },
      },
    ],
  },
];

export const featuredProperties = properties.slice(0, 6);

export function getLocalizedText(field: LocalizedString, locale: Locale): string {
  return field[locale];
}
