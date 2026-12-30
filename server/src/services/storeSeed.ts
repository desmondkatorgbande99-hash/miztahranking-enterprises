import { prisma } from '../lib/prisma.js';

interface SeedProductInput {
  name: string;
  slug: string;
  category: 'PHONES' | 'LAPTOPS' | 'PHONE_ACCESSORIES' | 'ELECTRONIC_APPLIANCES';
  brand: string;
  modelNumber: string;
  condition: string;
  specsSummary: string;
  description: string;
  imageUrl: string;
  warranty: string;
  featured: boolean;
  sortOrder: number;
}

// Old combined product slugs replaced by clean standalone SKUs (deleted only if unpriced)
const LEGACY_COMBINED_SLUGS = [
  'apple-iphone-15-pro',
  'apple-iphone-13-14-pro',
  'samsung-galaxy-z-fold-flip',
  'google-pixel-8-pro',
  'xiaomi-redmi-note-pro-5g',
  'tecno-camon-phantom-series',
  'infinix-zero-note-series',
  'apple-macbook-air-m3',
  'hp-elitebook-840-spectre',
  'dell-xps-latitude-series',
  'lenovo-thinkpad-x1-carbon',
  'asus-rog-zephyrus-zenbook',
  'accessories-audio-smartwatches',
  'appliances-qled-smart-tv',
  'appliances-hp-laserjet-printer',
  'appliances-wifi-networking',
];

// Standalone single-model catalog: 1 SKU = 1 Product = 1 Dedicated Photo
const DEFAULT_TECH_PRODUCTS: SeedProductInput[] = [
  // ========================
  // SMARTPHONES (By Brand)
  // ========================
  {
    name: 'iPhone 16 Pro Max (256GB)',
    slug: 'apple-iphone-16-pro-max',
    category: 'PHONES',
    brand: 'Apple',
    modelNumber: 'A3296',
    condition: 'Brand New · Factory Unlocked',
    specsSummary: '6.9" Super Retina XDR · A18 Pro · 256GB Storage · 48MP Fusion Camera',
    description:
      'Grade-5 titanium flagship iPhone featuring ProMotion 120Hz OLED display, 5x optical telephoto zoom, and all-day battery endurance.',
    imageUrl: '/images/catalog/phone-apple.jpg',
    warranty: '12 Months Apple Hardware Warranty',
    featured: true,
    sortOrder: 1,
  },
  {
    name: 'iPhone 14 Pro (256GB Deep Purple)',
    slug: 'apple-iphone-14-pro-256',
    category: 'PHONES',
    brand: 'Apple',
    modelNumber: 'A2890',
    condition: 'Clean Grade-A · Verified Battery',
    specsSummary: '6.1" Dynamic Island OLED · A16 Bionic · 256GB · 48MP Triple Camera',
    description:
      'Precision stainless-steel iPhone 14 Pro inspected for Face ID, True Tone display, and strong battery health.',
    imageUrl: '/images/catalog/phone-iphone-14-pro.jpg',
    warranty: 'Store Verification & Replacement Guarantee',
    featured: false,
    sortOrder: 2,
  },
  {
    name: 'Samsung Galaxy S24 Ultra (512GB)',
    slug: 'samsung-galaxy-s24-ultra',
    category: 'PHONES',
    brand: 'Samsung',
    modelNumber: 'SM-S928B',
    condition: 'Brand New · Dual SIM / eSIM',
    specsSummary: '6.8" QHD+ AMOLED · 12GB RAM · 512GB · Built-in S Pen · 200MP Quad Camera',
    description:
      'Samsung’s Titanium flagship productivity smartphone with integrated S Pen, anti-reflective screen, and Galaxy AI suite.',
    imageUrl: '/images/catalog/phone-samsung.jpg',
    warranty: '12 Months Official Warranty',
    featured: true,
    sortOrder: 3,
  },
  {
    name: 'Samsung Galaxy Z Fold Series (5G)',
    slug: 'samsung-galaxy-z-fold-5g',
    category: 'PHONES',
    brand: 'Samsung',
    modelNumber: 'SM-F926B',
    condition: 'Clean Executive Spec',
    specsSummary: '7.6" Foldable Dynamic AMOLED 2X · 12GB RAM · 256GB · S Pen Support',
    description:
      'Book-style foldable smartphone engineered for split-screen multitasking, presentations, and mobile office workflows.',
    imageUrl: '/images/catalog/phone-samsung-fold.jpg',
    warranty: 'Verified Hinge & Display Guarantee',
    featured: false,
    sortOrder: 4,
  },
  {
    name: 'Google Pixel 9 Pro (256GB)',
    slug: 'google-pixel-9-pro',
    category: 'PHONES',
    brand: 'Google Pixel',
    modelNumber: 'GR83Y',
    condition: 'Brand New · Factory Unlocked',
    specsSummary: '6.3" Super Actua OLED · 16GB RAM · 256GB · Tensor G4 · 50MP Triple Camera',
    description:
      'Pure Android flagship engineered by Google with signature camera bar, telephoto zoom, and Gemini AI integration.',
    imageUrl: '/images/catalog/phone-pixel.jpg',
    warranty: 'Factory Unlocked & Hardware Verified',
    featured: true,
    sortOrder: 5,
  },
  {
    name: 'Redmi Note 15 5G (256GB)',
    slug: 'xiaomi-redmi-note-15-5g',
    category: 'PHONES',
    brand: 'Xiaomi / Redmi',
    modelNumber: 'Global 5G',
    condition: 'Brand New · Sealed Box',
    specsSummary: '6.67" 120Hz AMOLED · 8GB RAM · 256GB · 108MP AI Camera · Fast Charge',
    description:
      'High-value 5G smartphone featuring vibrant AMOLED eye-care screen, sharp 108MP camera array, and reliable all-day battery.',
    imageUrl: '/images/catalog/phone-xiaomi.jpg',
    warranty: '12 Months Distributor Warranty',
    featured: true,
    sortOrder: 6,
  },
  {
    name: 'Infinix Zero 40 5G (256GB)',
    slug: 'infinix-zero-40-5g',
    category: 'PHONES',
    brand: 'Infinix',
    modelNumber: 'X6861',
    condition: 'Brand New · Sealed Official Box',
    specsSummary: '6.78" 144Hz AMOLED · 12GB RAM · 256GB · 108MP OIS · 45W FastCharge',
    description:
      'Sleek cyber-metallic 5G smartphone tailored for creators, gaming, and rapid multitasking on Nigerian networks.',
    imageUrl: '/images/catalog/phone-infinix.jpg',
    warranty: '12 Months Carlcare Warranty',
    featured: false,
    sortOrder: 7,
  },

  // ========================
  // LAPTOPS (By Brand)
  // ========================
  {
    name: 'MacBook Pro 14" (M3 Pro)',
    slug: 'apple-macbook-pro-m3',
    category: 'LAPTOPS',
    brand: 'Apple',
    modelNumber: 'MRX33LL/A',
    condition: 'Brand New · Sealed Box',
    specsSummary: 'Apple M3 Pro · 18GB Unified RAM · 512GB SSD · 14.2" Liquid Retina XDR',
    description:
      'Studio-grade anodized aluminum workstation built for software engineers, video editors, and executive teams.',
    imageUrl: '/images/catalog/laptop-apple.jpg',
    warranty: '12 Months Apple Hardware Guarantee',
    featured: true,
    sortOrder: 8,
  },
  {
    name: 'MacBook Air 13" (M2 Starlight)',
    slug: 'apple-macbook-air-m2',
    category: 'LAPTOPS',
    brand: 'Apple',
    modelNumber: 'MLXY3LL/A',
    condition: 'Brand New · Sealed Box',
    specsSummary: 'Apple M2 Chip · 8GB RAM · 256GB SSD · 13.6" Liquid Retina · Fanless Silent',
    description:
      'Ultra-thin executive laptop delivering silent operation, MagSafe charging, and up to 18 hours of battery life.',
    imageUrl: '/images/catalog/laptop-macbook-air.jpg',
    warranty: '12 Months Official Warranty',
    featured: false,
    sortOrder: 9,
  },
  {
    name: 'HP EliteBook 840 G10',
    slug: 'hp-elitebook-840-g10',
    category: 'LAPTOPS',
    brand: 'HP',
    modelNumber: '840 G10',
    condition: 'Corporate Business Grade',
    specsSummary: 'Intel Core i7 13th Gen · 16GB DDR5 · 512GB NVMe SSD · 14" FHD · Backlit',
    description:
      'Durable aluminum business ultrabook engineered for Nigerian executives, universities, and corporate offices.',
    imageUrl: '/images/catalog/laptop-hp.jpg',
    warranty: 'HP Hardware Support + Store Guarantee',
    featured: true,
    sortOrder: 10,
  },
  {
    name: 'Dell XPS 15 (9530)',
    slug: 'dell-xps-15-9530',
    category: 'LAPTOPS',
    brand: 'Dell',
    modelNumber: 'XPS 9530',
    condition: 'Brand New · Creator Spec',
    specsSummary: 'Intel Core i7 · 16GB DDR5 · 1TB NVMe SSD · 15.6" InfinityEdge Display',
    description:
      'Precision-milled aluminum Dell laptop built for CAD, software development, data analysis, and heavy multitasking.',
    imageUrl: '/images/catalog/laptop-dell.jpg',
    warranty: 'Dell Service Tag Verified Warranty',
    featured: true,
    sortOrder: 11,
  },
  {
    name: 'Lenovo ThinkPad X1 Carbon',
    slug: 'lenovo-thinkpad-x1-carbon-gen11',
    category: 'LAPTOPS',
    brand: 'Lenovo',
    modelNumber: 'X1 Carbon',
    condition: 'Clean Enterprise Grade',
    specsSummary: 'Intel Core i7 · 16GB RAM · 512GB NVMe SSD · Carbon-Fiber Chassis · TrackPoint',
    description:
      'Featherweight carbon-fiber laptop trusted by software developers and business leaders for durability and keyboard feel.',
    imageUrl: '/images/catalog/laptop-lenovo.jpg',
    warranty: 'Verified Serial & Store Warranty',
    featured: true,
    sortOrder: 12,
  },
  {
    name: 'Lenovo ThinkBook 14s',
    slug: 'lenovo-thinkbook-14s',
    category: 'LAPTOPS',
    brand: 'Lenovo',
    modelNumber: 'ThinkBook 14s',
    condition: 'Clean Business Spec',
    specsSummary: 'Intel Core i7 Evo · 16GB RAM · 512GB SSD · 14" Anti-Glare FHD · Fingerprint',
    description:
      'Modern mineral-gray aluminum notebook balancing sleek portability with business-grade security features.',
    imageUrl: '/images/catalog/laptop-thinkbook.jpg',
    warranty: 'Verified Serial & Store Warranty',
    featured: false,
    sortOrder: 13,
  },
  {
    name: 'ASUS ROG Zephyrus G14',
    slug: 'asus-rog-zephyrus-g14',
    category: 'LAPTOPS',
    brand: 'Asus',
    modelNumber: 'GA403',
    condition: 'Brand New · Gaming & Creator',
    specsSummary: 'AMD Ryzen 9 · NVIDIA GeForce RTX · 16GB RAM · 1TB NVMe SSD · 14" High-Refresh',
    description:
      'Compact high-performance laptop built for 3D rendering, AI workloads, video editing, and competitive gaming.',
    imageUrl: '/images/catalog/laptop-asus.jpg',
    warranty: '12 Months Asus Hardware Support',
    featured: false,
    sortOrder: 14,
  },
  {
    name: 'ASUS Vivobook S 15 OLED',
    slug: 'asus-vivobook-s15-i9',
    category: 'LAPTOPS',
    brand: 'Asus',
    modelNumber: 'S5504',
    condition: 'Brand New · Sealed Box',
    specsSummary: 'Intel Core i9 Evo · 16GB RAM · 1TB SSD · 15.6" Full Display · Harman Audio',
    description:
      'Slim productivity powerhouse featuring full numeric keypad, Intel Evo responsiveness, and premium metal chassis.',
    imageUrl: '/images/catalog/laptop-asus-zenbook.jpg',
    warranty: '12 Months Official Warranty',
    featured: false,
    sortOrder: 15,
  },

  // ========================
  // PHONE ACCESSORIES (Standalone)
  // ========================
  {
    name: 'Apple AirPods Pro (2nd Generation)',
    slug: 'apple-airpods-pro-2',
    category: 'PHONE_ACCESSORIES',
    brand: 'Apple',
    modelNumber: 'MTJV3LL/A',
    condition: 'Original Authentic · Sealed',
    specsSummary: 'Active Noise Cancellation · Transparency Mode · USB-C MagSafe Case',
    description:
      'Authentic wireless earbuds with adaptive spatial audio, crystal-clear call microphones, and extended case battery life.',
    imageUrl: '/images/catalog/acc-earbuds.jpg',
    warranty: '100% Original Authenticity Guarantee',
    featured: true,
    sortOrder: 16,
  },
  {
    name: 'Apple AirPods Max (Over-Ear)',
    slug: 'apple-airpods-max',
    category: 'PHONE_ACCESSORIES',
    brand: 'Apple',
    modelNumber: 'MGYH3LL/A',
    condition: 'Original Authentic',
    specsSummary: 'Anodized Aluminum Cups · Active Noise Cancellation · Spatial Audio',
    description:
      'Reference-grade wireless over-ear headphones engineered for deep acoustic fidelity and studio comfort.',
    imageUrl: '/images/catalog/acc-audio-buds.jpg',
    warranty: '100% Original Authenticity Guarantee',
    featured: false,
    sortOrder: 17,
  },
  {
    name: 'Apple Watch Series 7',
    slug: 'apple-watch-series-7',
    category: 'PHONE_ACCESSORIES',
    brand: 'Apple',
    modelNumber: 'GPS 45mm / 41mm',
    condition: 'Clean Verified Unit',
    specsSummary: 'Always-On Retina Display · ECG & Heart Rate · Fast Charging · Water Resistant',
    description:
      'Executive smartwatch delivering real-time calls, fitness tracking, notifications, and all-day comfort.',
    imageUrl: '/images/catalog/acc-smartwatch.jpg',
    warranty: 'Store Hardware Verification Guarantee',
    featured: false,
    sortOrder: 18,
  },

  // ========================
  // ELECTRONIC APPLIANCES (Standalone)
  // ========================
  {
    name: 'Samsung QLED 8K 75" Smart TV',
    slug: 'samsung-qled-8k-75-tv',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'Samsung',
    modelNumber: 'QLED 75" Series',
    condition: 'Brand New · Surge Protected',
    specsSummary: '75" Ultra-HD QLED HDR · Smart OS (YouTube, Netflix) · Quantum Processor',
    description:
      'Flagship large-format smart television suited for executive boardrooms, lounges, hotels, and luxury residences.',
    imageUrl: '/images/catalog/elec-smart-tv.jpg',
    warranty: '12 Months Manufacturer Warranty',
    featured: true,
    sortOrder: 19,
  },
  {
    name: 'HP LaserJet M140w Wireless Printer',
    slug: 'hp-laserjet-m140w-printer',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'HP',
    modelNumber: 'M140w',
    condition: 'Brand New · Sealed',
    specsSummary: 'Print / Scan / Copy · Wi-Fi Direct Mobile Print · Compact Laser Engine',
    description:
      'Fast, compact monochrome wireless multifunction laser printer engineered for offices, schools, and business centers.',
    imageUrl: '/images/catalog/elec-printer.jpg',
    warranty: 'Official HP Hardware Warranty',
    featured: true,
    sortOrder: 20,
  },
  {
    name: 'ASUS TUF Gaming AX6500 Wi-Fi Router',
    slug: 'asus-tuf-gaming-router',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'Asus',
    modelNumber: 'TUF 6500',
    condition: 'Brand New · Dual-Band Wi-Fi',
    specsSummary: '6 High-Gain Antennas · Gigabit LAN Ports · Wide Office & Home Coverage',
    description:
      'Heavy-duty wireless router designed for seamless high-speed fiber, broadband, and Starlink office networking.',
    imageUrl: '/images/catalog/elec-printers-network.jpg',
    warranty: '12 Months Manufacturer Warranty',
    featured: false,
    sortOrder: 21,
  },
];

const TECH_HUB_DEVICE_SERVICES = [
  {
    title: 'Smartphones Sales & Brand Supply',
    category: 'Devices & Electronics',
    description:
      'Original factory-unlocked and verified clean smartphones grouped by leading brands including Apple iPhone, Samsung Galaxy, Google Pixel, Xiaomi Redmi, Tecno and Infinix.',
    sortOrder: 4,
  },
  {
    title: 'Laptops & Executive Computing Sales',
    category: 'Devices & Electronics',
    description:
      'Brand-new and enterprise-grade laptops from Apple MacBook, HP, Dell, Lenovo and Asus for software engineers, students, universities and corporate offices.',
    sortOrder: 5,
  },
  {
    title: 'Phone Accessories & Audio Gear',
    category: 'Devices & Electronics',
    description:
      'Authentic AirPods, wireless earbuds, studio headphones, smartwatches, fast chargers, power banks and protective device accessories with authenticity verification.',
    sortOrder: 6,
  },
  {
    title: 'Electronic Appliances & Office Hardware',
    category: 'Devices & Electronics',
    description:
      'Smart QLED televisions, HP LaserJet wireless multifunction printers, scanners and high-gain Wi-Fi/Starlink networking hardware for modern homes and offices.',
    sortOrder: 7,
  },
];

let storeSeeded = false;
let storeSeedPromise: Promise<void> | null = null;

export async function ensureTechHubServices(): Promise<void> {
  const techHub = await prisma.businessDivision.findUnique({
    where: { slug: 'digital-tech-hub' },
    select: { id: true },
  });
  if (!techHub) return;

  const existing = await prisma.service.findMany({
    where: { divisionId: techHub.id },
    select: { title: true },
  });
  const titles = new Set(existing.map((s) => s.title.toLowerCase()));

  for (const svc of TECH_HUB_DEVICE_SERVICES) {
    if (!titles.has(svc.title.toLowerCase())) {
      await prisma.service.create({
        data: {
          title: svc.title,
          category: svc.category,
          description: svc.description,
          status: 'ACTIVE',
          sortOrder: svc.sortOrder,
          divisionId: techHub.id,
        },
      });
    }
  }
}

export async function ensureStoreCatalog(force = false): Promise<void> {
  if (storeSeeded && !force) return;
  if (storeSeedPromise && !force) return storeSeedPromise;

  storeSeedPromise = (async () => {
    const techHub = await prisma.businessDivision.findUnique({
      where: { slug: 'digital-tech-hub' },
      select: { id: true },
    });

    // Clean up old combined entries ONLY if they still have no confirmed price entered by Admin
    await prisma.techProduct.deleteMany({
      where: {
        slug: { in: LEGACY_COMBINED_SLUGS },
        priceNgn: null,
      },
    });

    for (const item of DEFAULT_TECH_PRODUCTS) {
      await prisma.techProduct.upsert({
        where: { slug: item.slug },
        update: {
          name: item.name,
          category: item.category,
          brand: item.brand,
          modelNumber: item.modelNumber,
          condition: item.condition,
          specsSummary: item.specsSummary,
          description: item.description,
          imageUrl: item.imageUrl,
          warranty: item.warranty,
          sortOrder: item.sortOrder,
          ...(techHub?.id ? { divisionId: techHub.id } : {}),
        },
        create: {
          ...item,
          priceNgn: null,
          showPrice: false,
          stockStatus: 'IN_STOCK',
          active: true,
          divisionId: techHub?.id ?? null,
        },
      });
    }

    await ensureTechHubServices();
    storeSeeded = true;
  })().finally(() => {
    storeSeedPromise = null;
  });

  return storeSeedPromise;
}
