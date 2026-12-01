export type ProductCategory = 'clippers' | 'dryers' | 'irons';

export interface ProductVariant {
  id: string;
  label: string;
  priceDelta: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  oldPrice?: number;
  stockStatus: 'متوفر في المخزون' | 'كمية محدودة';
  warrantyMonths: number;
  highlight: string;
  description: string;
  image?: string;
  isSvgIllustration?: boolean;
  popularityScore: number;
  variants: ProductVariant[];
  specs: ProductSpec[];
  boxContents: string[];
}

export const CATEGORIES: { id: 'all' | ProductCategory; label: string }[] = [
  { id: 'all', label: 'جميع الأجهزة' },
  { id: 'clippers', label: 'مكن الحلاقة' },
  { id: 'dryers', label: 'الاستشوارات' },
  { id: 'irons', label: 'مكاوي الشعر' },
];

export const HERO_IMAGE = '/src/assets/images/hero_salon_collection_1795821530080.jpg';

export const PRODUCTS: Product[] = [
  {
    id: 'kemei-1986-pro',
    sku: 'KM-1986-GD',
    name: 'كيمي برو 1986 — مكنة حلاقة وتدريج لاسلكية',
    brand: 'Kemei Professional',
    category: 'clippers',
    categoryLabel: 'مكن حلاقة',
    price: 1950,
    oldPrice: 2300,
    stockStatus: 'متوفر في المخزون',
    warrantyMonths: 24,
    highlight: 'محرك معدني 7,200 لفة/دقيقة · بطارية ليثيوم 2500mAh',
    description:
      'ماكينة حلاقة وتدريج احترافية بهيكل معدني كامل مقاوم للصدمات، مزودة بشفرات فولاذ ياباني عالية الكربون تمنحك تدريج فيد ناعم دون شد أو تسخين أثناء العمل المتواصل في الصالون.',
    image: '/src/assets/images/product_clipper_cordless_1795821530068.jpg',
    popularityScore: 98,
    variants: [
      { id: 'gold-matte', label: 'ذهبي مصقول × أسود', priceDelta: 0 },
      { id: 'gold-kit', label: 'ذهبي + طقم 4 أوشاش معدنية إضافية', priceDelta: 250 },
    ],
    specs: [
      { label: 'سرعة المحرك', value: '7,200 RPM (عزم عالي)' },
      { label: 'سعة البطارية', value: '2,500 mAh — تشغيل حتى 240 دقيقة' },
      { label: 'زمن الشحن', value: '3 ساعات (سلك + شاحن أصلي)' },
      { label: 'خامة الشفرة', value: 'ستانلس ستيل كربوني للتدريج' },
      { label: 'ذراع التحكم', value: 'ذراع تدريج معدني 4 مستويات' },
      { label: 'الوزن', value: '375 جم' },
    ],
    boxContents: [
      'ماكينة كيمي 1986 الأصلية',
      '4 أوشاش تدريج معدنية (1.5 / 3 / 4.5 / 6 مم)',
      'شاحن حائط أصلي + قاعدة شحن',
      'زيت تشحيم للشفرات وفرشاة تنظيف',
    ],
  },
  {
    id: 'vgr-947-zero',
    sku: 'VGR-947-TI',
    name: 'في جي آر زيرو — مكنة تحديد T-Blade احترافية',
    brand: 'VGR Precision',
    category: 'clippers',
    categoryLabel: 'مكن حلاقة',
    price: 1280,
    stockStatus: 'متوفر في المخزون',
    warrantyMonths: 24,
    highlight: 'شفرة زيرو 0.1 مم · هيكل تيتانيوم محفر لثبات اليد',
    description:
      'مصممة خصيصاً لتحديد اللحية والخطوط الدقيقة ورسم السوالف بدرجة زيرو حقيقية بدون التهاب البشرة. تعمل بشحن USB-C سريع وتتحمل ضغط العمل اليومي.',
    image: '/src/assets/images/product_trimmer_zero_1795821530036.jpg',
    popularityScore: 95,
    variants: [
      { id: 'gunmetal', label: 'تيتانيوم رمادي داكن', priceDelta: 0 },
      { id: 'gunmetal-blade', label: 'تيتانيوم + شفرة احتياطية أصلية', priceDelta: 320 },
    ],
    specs: [
      { label: 'دقة القص', value: '0.1 mm Zero-Gap T-Blade' },
      { label: 'سرعة المحرك', value: '6,800 RPM هادئ الاهتزاز' },
      { label: 'البطارية', value: '1,600 mAh — تشغيل 180 دقيقة' },
      { label: 'منفذ الشحن', value: 'USB Type-C شحن سريع' },
      { label: 'الشاشة', value: 'مؤشر LED لنسبة الشحن' },
      { label: 'الوزن', value: '215 جم' },
    ],
    boxContents: [
      'ماكينة التحديد VGR Zero',
      '3 أمشاط تحديد (1 / 2 / 3 مم)',
      'كابل شحن USB-C مضفر',
      'غطاء حماية للشفرة + زيت وفرشاة',
    ],
  },
  {
    id: 'babyliss-ionic-2200',
    sku: 'BL-ION-2200',
    name: 'بيبي ليس أيونيك برو — استشوار برشليس فائق السرعة',
    brand: 'BaByliss Atelier',
    category: 'dryers',
    categoryLabel: 'استشوارات',
    price: 3450,
    oldPrice: 3900,
    stockStatus: 'كمية محدودة',
    warrantyMonths: 24,
    highlight: 'محرك برشليس 110,000 لفة · تقنية الأيونات السالبة',
    description:
      'مجفف شعر رقمي فائق الخفة يعتمد على محرك Brushless بقوة دفع هواء مركّزة تجفف الشعر في نصف الوقت المعتاد، مع إطلاق 20 مليون أيون سالب لحماية اللمعان ومنع الهيشان.',
    image: '/src/assets/images/product_dryer_ionic_1795821530973.jpg',
    popularityScore: 99,
    variants: [
      { id: 'charcoal-copper', label: 'فحمي مطفي × نحاسي', priceDelta: 0 },
      { id: 'charcoal-diffuser', label: 'فحمي مطفي + دفيوزر كيرلي مغناطيسي', priceDelta: 350 },
    ],
    specs: [
      { label: 'القدرة الكهربائية', value: '2,200 Watt / محرك Brushless' },
      { label: 'سرعة التوربين', value: '110,000 RPM' },
      { label: 'إعدادات الحرارة', value: '4 درجات حرارة + زر هواء بارد فوري' },
      { label: 'مستوى الضوضاء', value: '68 dB (صوت منخفض)' },
      { label: 'تثبيت الملحقات', value: 'فوهة مغناطيسية دوارة 360°' },
      { label: 'طول السلك', value: '2.8 متر احترافي' },
    ],
    boxContents: [
      'استشوار بيبي ليس أيونيك برو',
      'فوهة تركيز هواء مغناطيسية عريضة',
      'فوهة تصفيف دقيقة للفرشاة',
      'فلتر هواء خلفي قابل للتنظيف',
    ],
  },
  {
    id: 'elchim-ac-2600',
    sku: 'EL-AC-2600',
    name: 'إلخيم ميلانو — استشوار صالونات بمحرك إيطالي AC',
    brand: 'Elchim Milano',
    category: 'dryers',
    categoryLabel: 'استشوارات',
    price: 2650,
    stockStatus: 'متوفر في المخزون',
    warrantyMonths: 24,
    highlight: 'قدرة 2,600 وات · مصمم للعمل الشاق 8 ساعات يومياً',
    description:
      'الاختيار الأول لصالونات التصفيف والكوافيرات بفضل محرك الـ AC الإيطالي طويل العمر الذي يتحمل التشغيل المتواصل وحرارة الفرد العالية مع تدفق هواء متوازن.',
    image: '/src/assets/images/product_dryer_salon_1795821531957.jpg',
    popularityScore: 91,
    variants: [
      { id: 'obsidian-chrome', label: 'أسود لامع × كروم', priceDelta: 0 },
      { id: 'obsidian-pro', label: 'أسود × كروم + فرشتين حراريتين', priceDelta: 400 },
    ],
    specs: [
      { label: 'القدرة الفعلية', value: '2,600 Watt AC Heavy-Duty' },
      { label: 'عمر المحرك الافتراضي', value: 'أكثر من 2,500 ساعة تشغيل' },
      { label: 'مستويات السرعة والحرارة', value: '2 سرعة × 3 درجات حرارة' },
      { label: 'الحماية الحرارية', value: 'حساس فصل تلقائي عند السخونة الزائدة' },
      { label: 'طول السلك', value: '3.0 متر مع حلقة تعليق' },
      { label: 'الوزن', value: '540 جم' },
    ],
    boxContents: [
      'استشوار إلخيم AC 2600',
      '2 فوهة تركيز هواء مقاومة للانصهار',
      'شهادة الضمان المعتمد عامين',
    ],
  },
  {
    id: 'enzo-titanium-480',
    sku: 'EZ-TI-480',
    name: 'إنزو تيتانيوم برو — مكواة شعر عريضة للكيراتين والفرد',
    brand: 'Enzo Pro Tools',
    category: 'irons',
    categoryLabel: 'مكاوي شعر',
    price: 2150,
    oldPrice: 2450,
    stockStatus: 'متوفر في المخزون',
    warrantyMonths: 24,
    highlight: 'حرارة تصل إلى 480°F · ألواح نانو تيتانيوم عائمة',
    description:
      'مكواة فرد احترافية بألواح نانو تيتانيوم عريضة توزع الحرارة بالتساوي من الجذور حتى الأطراف في تمريرة واحدة، مثالية لجلسات البروتين والكيراتين والفرد اليومي الآمن.',
    image: '/src/assets/images/product_iron_titanium_1795821530907.jpg',
    popularityScore: 96,
    variants: [
      { id: 'rose-bronze', label: 'أسود مطفي × روز برونز', priceDelta: 0 },
      { id: 'rose-glove', label: 'أسود × روز برونز + جوانتي حراري ومشط كربون', priceDelta: 180 },
    ],
    specs: [
      { label: 'نطاق الحرارة', value: '150°C – 250°C (حتى 480°F)' },
      { label: 'زمن التسخين', value: '15 ثانية (تقنية MCH المزدوجة)' },
      { label: 'خامة الألواح', value: 'نانو تيتانيوم عائم مقاس 42 × 100 مم' },
      { label: 'الأمان', value: 'إغلاق تلقائي بعد 60 دقيقة' },
      { label: 'الكابل', value: 'سلك دوار 360° طول 2.5 متر' },
      { label: 'الجهد الكهربائي', value: '110V – 240V عالمي' },
    ],
    boxContents: [
      'مكواة إنزو تيتانيوم برو',
      'حافظة حرارية لحفظ المكواة',
      'مشبكين تقسيم شعر للصالون',
    ],
  },
  {
    id: 'tourmaline-wave-32',
    sku: 'TW-CL-32',
    name: 'تورمالين ويف 32 — مكواة ويفي وتمويج سيراميك رقمية',
    brand: 'Babyliss & Salon Lab',
    category: 'irons',
    categoryLabel: 'مكاوي شعر',
    price: 1490,
    stockStatus: 'متوفر في المخزون',
    warrantyMonths: 24,
    highlight: 'أسطوانة سيراميك تورمالين 32 مم · تمويجات ثابتة بدون جفاف',
    description:
      'مكواة تمويج وكيرلي بأسطوانة مطلية بسيراميك التورمالين بقطر 32 مم تمنح تموجات واسعة وطبيعية تدوم طوال اليوم مع طرف علوي معزول للحماية من الحرارة.',
    isSvgIllustration: true,
    popularityScore: 88,
    variants: [
      { id: 'barrel-32', label: 'مقاس 32 مم (ويفي واسع)', priceDelta: 0 },
      { id: 'barrel-25', label: 'مقاس 25 مم (كيرلي محدد)', priceDelta: 0 },
    ],
    specs: [
      { label: 'قطر الأسطوانة', value: '32 mm / 25 mm سيراميك تورمالين' },
      { label: 'درجات الحرارة', value: '5 مستويات رقمية (140°C – 210°C)' },
      { label: 'زمن التسخين', value: '30 ثانية مع ثبات حراري' },
      { label: 'الحماية', value: 'طرف علوي بارد + حامل معدني مدمج' },
      { label: 'الكابل', value: 'دوار 360° مانع للالتفاف' },
      { label: 'القدرة', value: '65 Watt' },
    ],
    boxContents: [
      'مكواة التمويج تورمالين ويف',
      'قفاز عازل للحرارة',
      'دليل التشغيل وشهادة الضمان',
    ],
  },
];

export const GOVERNORATES = [
  'القاهرة',
  'الجيزة',
  'الإسكندرية',
  'الدقهلية',
  'الشرقية',
  'الغربية',
  'المنوفية',
  'القليوبية',
  'البحيرة',
  'بورسعيد',
  'الإسماعيلية',
  'السويس',
  'أسيوط',
  'سوهاج',
  'الأقصر',
  'أسوان',
];

export function formatPrice(amount: number): string {
  return `${amount.toLocaleString('en-US')} ج.م`;
}
