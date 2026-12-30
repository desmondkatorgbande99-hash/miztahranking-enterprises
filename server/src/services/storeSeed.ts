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

const DEFAULT_TECH_PRODUCTS: SeedProductInput[] = [
  // PHONES — Apple
  {
    name: 'iPhone 16 Pro Max',
    slug: 'apple-iphone-16-pro-max',
    category: 'PHONES',
    brand: 'Apple',
    modelNumber: 'A3296',
    condition: 'Brand New · Factory Unlocked',
    specsSummary: '256GB / 512GB / 1TB · 6.9" Super Retina XDR · A18 Pro · 48MP Fusion Camera',
    description:
      'Grade-5 titanium flagship iPhone featuring ProMotion 120Hz OLED display, 5x optical telephoto zoom, and all-day battery life for executives and creators.',
    imageUrl: '/images/catalog/phone-apple.jpg',
    warranty: '12 Months Apple Warranty + MiztahRanking Verification',
    featured: true,
    sortOrder: 1,
  },
  {
    name: 'iPhone 15 Pro',
    slug: 'apple-iphone-15-pro',
    category: 'PHONES',
    brand: 'Apple',
    modelNumber: 'A2848',
    condition: 'Brand New & UK Used Available',
    specsSummary: '128GB / 256GB / 512GB · A17 Pro · USB-C · Titanium Chassis',
    description:
      'Lightweight brushed titanium Pro iPhone with customizable Action button, USB-C fast data transfer, and pro-grade 4K60 Log video capture.',
    imageUrl: '/images/catalog/phone-apple.jpg',
    warranty: 'Verified Clean IMEI & Store Warranty',
    featured: false,
    sortOrder: 2,
  },
  {
    name: 'iPhone 13 Pro / 14 Pro',
    slug: 'apple-iphone-13-14-pro',
    category: 'PHONES',
    brand: 'Apple',
    modelNumber: 'Pro Series',
    condition: 'Direct UK Clean Grade-A',
    specsSummary: '128GB / 256GB · 120Hz ProMotion OLED · Triple Pro Camera · Face ID',
    description:
      'Carefully inspected Pro-series iPhones with strong battery health, crisp stainless-steel frames, and full Face ID verification.',
    imageUrl: '/images/catalog/phone-apple.jpg',
    warranty: 'Store Verification & Replacement Guarantee',
    featured: false,
    sortOrder: 3,
  },

  // PHONES — Samsung
  {
    name: 'Samsung Galaxy S24 Ultra',
    slug: 'samsung-galaxy-s24-ultra',
    category: 'PHONES',
    brand: 'Samsung',
    modelNumber: 'SM-S928B',
    condition: 'Brand New · Dual SIM / eSIM',
    specsSummary: '256GB / 512GB · 12GB RAM · Built-in S Pen · 200MP Quad Camera · Titanium',
    description:
      'Samsung’s premier Titanium productivity powerhouse with integrated S Pen, anti-reflective QHD+ AMOLED display, and Galaxy AI suite.',
    imageUrl: '/images/catalog/phone-samsung.jpg',
    warranty: '12 Months Samsung Care Verification',
    featured: true,
    sortOrder: 4,
  },
  {
    name: 'Samsung Galaxy Z Fold & Z Flip Series',
    slug: 'samsung-galaxy-z-fold-flip',
    category: 'PHONES',
    brand: 'Samsung',
    modelNumber: 'Z Series 5G',
    condition: 'Brand New & Clean Grade-A',
    specsSummary: '256GB / 512GB · Foldable Dynamic AMOLED 2X · Multi-Window Productivity',
    description:
      'Executive foldable smartphones built for split-screen multitasking, pocket portability, and FlexCam photography.',
    imageUrl: '/images/catalog/phone-samsung-fold.jpg',
    warranty: 'Verified Hinge & Display Guarantee',
    featured: false,
    sortOrder: 5,
  },

  // PHONES — Google Pixel
  {
    name: 'Google Pixel 9 Pro',
    slug: 'google-pixel-9-pro',
    category: 'PHONES',
    brand: 'Google Pixel',
    modelNumber: 'GR83Y',
    condition: 'Brand New · Factory Unlocked',
    specsSummary: '128GB / 256GB · 16GB RAM · Tensor G4 · 50MP + 48MP Telephoto · Gemini Ready',
    description:
      'Pure Android flagship engineered by Google with class-leading computational photography, bright Super Actua OLED screen, and 7 years of OS updates.',
    imageUrl: '/images/catalog/phone-pixel.jpg',
    warranty: 'Factory Unlocked & Hardware Tested',
    featured: true,
    sortOrder: 6,
  },
  {
    name: 'Google Pixel 8 / 8 Pro',
    slug: 'google-pixel-8-pro',
    category: 'PHONES',
    brand: 'Google Pixel',
    modelNumber: 'GC3VE',
    condition: 'Brand New & Direct Clean Used',
    specsSummary: '128GB / 256GB · Tensor G3 · Pro Camera Controls · 5G',
    description:
      'Precision camera bar flagship prized by content creators, developers, and photographers for true-to-life color science.',
    imageUrl: '/images/catalog/phone-pixel.jpg',
    warranty: 'Store Verification Warranty',
    featured: false,
    sortOrder: 7,
  },

  // PHONES — Xiaomi / Redmi
  {
    name: 'Redmi Note 14 Pro / Note 15 5G',
    slug: 'xiaomi-redmi-note-pro-5g',
    category: 'PHONES',
    brand: 'Xiaomi / Redmi',
    modelNumber: 'Global ROM',
    condition: 'Brand New · Sealed Box',
    specsSummary: '256GB / 512GB · 8GB/12GB RAM · 120Hz AMOLED · 108MP/200MP OIS · Turbo Charge',
    description:
      'High-value 5G smartphone featuring curved AMOLED eye-care display, optical-stabilized multi-lens camera, and ultra-fast turbo charging.',
    imageUrl: '/images/catalog/phone-xiaomi.jpg',
    warranty: '12 Months Official Distributor Warranty',
    featured: true,
    sortOrder: 8,
  },

  // PHONES — Tecno
  {
    name: 'Tecno Camon 30 Pro & Phantom Series',
    slug: 'tecno-camon-phantom-series',
    category: 'PHONES',
    brand: 'Tecno',
    modelNumber: 'CL8 / Phantom',
    condition: 'Brand New · Official Nigeria Stock',
    specsSummary: '256GB / 512GB · 12GB RAM · Sony IMX Camera · 70W Ultra Charge',
    description:
      'Tailored for Nigerian networks and creators with vivid AMOLED screens, Sony portrait sensors, and rapid 70W flash charging.',
    imageUrl: '/images/catalog/phone-infinix.jpg',
    warranty: '12+1 Months Carlcare Official Warranty',
    featured: false,
    sortOrder: 9,
  },

  // PHONES — Infinix
  {
    name: 'Infinix Zero 40 5G & Note 40 Pro',
    slug: 'infinix-zero-note-series',
    category: 'PHONES',
    brand: 'Infinix',
    modelNumber: 'X6861 / X6851',
    condition: 'Brand New · Sealed Official Box',
    specsSummary: '256GB · Up to 24GB Extended RAM · 144Hz AMOLED · All-Round FastCharge 2.0',
    description:
      'Performance-driven smartphone built for heavy multitasking, wireless MagCharge support, and smooth high-refresh-rate entertainment.',
    imageUrl: '/images/catalog/phone-infinix.jpg',
    warranty: '12 Months Carlcare Official Warranty',
    featured: false,
    sortOrder: 10,
  },

  // LAPTOPS — Apple MacBook
  {
    name: 'MacBook Pro M3 Pro (14" & 16")',
    slug: 'apple-macbook-pro-m3',
    category: 'LAPTOPS',
    brand: 'Apple',
    modelNumber: 'MRX33 / M3 Series',
    condition: 'Brand New & Clean Corporate Spec',
    specsSummary: 'Apple M3 / M3 Pro · 18GB Unified RAM · 512GB / 1TB SSD · Liquid Retina XDR',
    description:
      'Studio-grade workstation delivering extraordinary battery endurance, whisper-quiet thermal efficiency, and XDR color accuracy for developers and filmmakers.',
    imageUrl: '/images/catalog/laptop-apple.jpg',
    warranty: '12 Months Apple Hardware Guarantee',
    featured: true,
    sortOrder: 11,
  },
  {
    name: 'MacBook Air M2 / M3 (13" & 15")',
    slug: 'apple-macbook-air-m3',
    category: 'LAPTOPS',
    brand: 'Apple',
    modelNumber: 'MRXN3 / Air Series',
    condition: 'Brand New · Sealed Box',
    specsSummary: 'Apple Silicon M2/M3 · 8GB / 16GB RAM · 256GB / 512GB SSD · Fanless Aluminum',
    description:
      'Ultra-thin executive notebook combining silent fanless performance with up to 18 hours of mobile productivity.',
    imageUrl: '/images/catalog/laptop-apple.jpg',
    warranty: '12 Months Official Warranty',
    featured: false,
    sortOrder: 12,
  },

  // LAPTOPS — HP
  {
    name: 'HP EliteBook 840 G10 & Spectre x360',
    slug: 'hp-elitebook-840-spectre',
    category: 'LAPTOPS',
    brand: 'HP',
    modelNumber: 'EliteBook 840 Series',
    condition: 'Brand New & Clean Direct UK Business Spec',
    specsSummary: 'Intel Core i7 13th Gen · 16GB DDR5 · 512GB NVMe SSD · Backlit Keyboard · Bang & Olufsen',
    description:
      'Corporate-grade aluminum ultrabook engineered for Nigerian executives, universities, and organizations needing MIL-STD durability and security.',
    imageUrl: '/images/catalog/laptop-hp.jpg',
    warranty: 'HP Hardware Support + Store Guarantee',
    featured: true,
    sortOrder: 13,
  },

  // LAPTOPS — Dell
  {
    name: 'Dell XPS 15 & Latitude 7440 Series',
    slug: 'dell-xps-latitude-series',
    category: 'LAPTOPS',
    brand: 'Dell',
    modelNumber: 'XPS / Latitude 7000',
    condition: 'Brand New & Direct Clean Business Spec',
    specsSummary: 'Intel Core i7 / Ultra 7 · 16GB/32GB RAM · 512GB/1TB SSD · InfinityEdge Display',
    description:
      'Precision-milled aluminum Dell notebooks built for engineering teams, CAD workflows, financial modeling, and enterprise deployments.',
    imageUrl: '/images/catalog/laptop-dell.jpg',
    warranty: 'Dell Service Tag Verified Warranty',
    featured: true,
    sortOrder: 14,
  },

  // LAPTOPS — Lenovo
  {
    name: 'Lenovo ThinkPad X1 Carbon & ThinkBook',
    slug: 'lenovo-thinkpad-x1-carbon',
    category: 'LAPTOPS',
    brand: 'Lenovo',
    modelNumber: 'X1 Carbon Gen 11',
    condition: 'Brand New & Clean Enterprise Grade',
    specsSummary: 'Intel Core i7 Evo · 16GB RAM · 512GB NVMe · Carbon-Fiber Chassis · Legendary Keyboard',
    description:
      'Featherweight carbon-fiber flagship built for software engineers and field executives who prioritize durability, port selection, and typing comfort.',
    imageUrl: '/images/catalog/laptop-lenovo.jpg',
    warranty: 'Verified Serial & Store Warranty',
    featured: true,
    sortOrder: 15,
  },

  // LAPTOPS — Asus
  {
    name: 'ASUS ROG Zephyrus G14 & ZenBook OLED',
    slug: 'asus-rog-zephyrus-zenbook',
    category: 'LAPTOPS',
    brand: 'Asus',
    modelNumber: 'GA403 / UX3405',
    condition: 'Brand New · Creator & Gaming Spec',
    specsSummary: 'AMD Ryzen 9 / Core Ultra · NVIDIA GeForce RTX Graphics · 16GB/32GB RAM · 1TB SSD',
    description:
      'High-refresh OLED powerhouse built for 3D rendering, AI workloads, video editing, architecture software, and AAA gaming.',
    imageUrl: '/images/catalog/laptop-asus.jpg',
    warranty: '12 Months Asus Hardware Support',
    featured: false,
    sortOrder: 16,
  },

  // PHONE ACCESSORIES
  {
    name: 'Wireless Earbuds, Over-Ear Studio Audio & Smartwatches',
    slug: 'accessories-audio-smartwatches',
    category: 'PHONE_ACCESSORIES',
    brand: 'Apple / Oraimo / JBL',
    modelNumber: 'Audio & Wearables',
    condition: 'Original Authentic Accessories',
    specsSummary: 'Active Noise Cancellation · MagSafe & USB-C Cases · AMOLED Fitness Smartwatches',
    description:
      'Genuine AirPods Pro/Max, Oraimo FreePods, JBL wireless audio, original 20W–100W GaN fast chargers, power banks, and protective tempered glass.',
    imageUrl: '/images/catalog/acc-audio-buds.jpg',
    warranty: '100% Original Authenticity Guarantee',
    featured: true,
    sortOrder: 17,
  },

  // ELECTRONIC APPLIANCES
  {
    name: '4K & 8K QLED Smart TVs & Home Audio',
    slug: 'appliances-qled-smart-tv',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'Samsung / LG / Hisense',
    modelNumber: '43" – 85" Series',
    condition: 'Brand New · Surge Protected',
    specsSummary: '4K UHD / QLED HDR · Smart OS (YouTube, Netflix) · Dolby Digital Soundbars',
    description:
      'Crystal-clear large-format smart televisions and acoustic soundbar systems suited for boardrooms, hotels, lounges, and modern homes.',
    imageUrl: '/images/catalog/elec-smart-tv.jpg',
    warranty: '12 Months Manufacturer Warranty',
    featured: true,
    sortOrder: 18,
  },
  {
    name: 'HP LaserJet Wireless Office Printers & Scanners',
    slug: 'appliances-hp-laserjet-printer',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'HP',
    modelNumber: 'M140w / Pro Series',
    condition: 'Brand New · Sealed',
    specsSummary: 'Print / Scan / Copy · Wi-Fi Direct Mobile Print · High-Yield Toner Efficiency',
    description:
      'Reliable compact monochrome and color laser multifunction printers for corporate offices, schools, and institutional print desks.',
    imageUrl: '/images/catalog/elec-printer.jpg',
    warranty: 'Official Manufacturer Support',
    featured: false,
    sortOrder: 19,
  },
  {
    name: 'High-Speed Wi-Fi Routers, Mesh & Starlink Networking',
    slug: 'appliances-wifi-networking',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'ASUS / Starlink / TP-Link',
    modelNumber: 'Dual-Band & Wi-Fi 6',
    condition: 'Brand New · Full Setup Option',
    specsSummary: 'High-Gain Multi-Antenna Coverage · Gigabit LAN · Business & Home Fiber/Starlink Ready',
    description:
      'Enterprise routers, mesh Wi-Fi nodes, and solar UPS power backup accessories to keep offices and remote teams connected uninterruptedly.',
    imageUrl: '/images/catalog/elec-printers-network.jpg',
    warranty: '12 Months Hardware Warranty',
    featured: false,
    sortOrder: 20,
  },
];

let storeSeeded = false;
let storeSeedPromise: Promise<void> | null = null;

export async function ensureStoreCatalog(force = false): Promise<void> {
  if (storeSeeded && !force) return;
  if (storeSeedPromise && !force) return storeSeedPromise;

  storeSeedPromise = (async () => {
    const existingCount = await prisma.techProduct.count();
    if (existingCount > 0 && !force) {
      storeSeeded = true;
      return;
    }

    const techHub = await prisma.businessDivision.findUnique({
      where: { slug: 'digital-tech-hub' },
      select: { id: true },
    });

    for (const item of DEFAULT_TECH_PRODUCTS) {
      await prisma.techProduct.upsert({
        where: { slug: item.slug },
        update: techHub?.id ? { divisionId: techHub.id } : {},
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
    storeSeeded = true;
  })().finally(() => {
    storeSeedPromise = null;
  });

  return storeSeedPromise;
}
