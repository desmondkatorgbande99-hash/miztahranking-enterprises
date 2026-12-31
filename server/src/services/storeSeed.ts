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

// 48 standalone single-model products: 1 SKU = 1 Product = 1 Unique Verified Photo
const DEFAULT_TECH_PRODUCTS: SeedProductInput[] = [
  // ========================
  // SMARTPHONES (13 Models)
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
    name: 'iPhone 12 Pro (128GB)',
    slug: 'apple-iphone-12-pro-128',
    category: 'PHONES',
    brand: 'Apple',
    modelNumber: 'A2407',
    condition: 'Clean Direct UK Used',
    specsSummary: '6.1" OLED Display · A14 Bionic · 128GB · LiDAR Triple Camera · 5G',
    description:
      'Stainless-steel Pro iPhone supporting MagSafe charging, 5G connectivity, and Night Mode portrait photography.',
    imageUrl: '/images/catalog/phone-iphone-12.jpg',
    warranty: 'Store Verification Warranty',
    featured: false,
    sortOrder: 3,
  },
  {
    name: 'iPhone 11 (128GB Red)',
    slug: 'apple-iphone-11-128',
    category: 'PHONES',
    brand: 'Apple',
    modelNumber: 'A2221',
    condition: 'Clean Grade-A Used',
    specsSummary: '6.1" Liquid Retina · A13 Bionic · 128GB · Dual Ultra-Wide Camera',
    description:
      'Popular everyday iPhone delivering smooth iOS performance, reliable battery life, and Face ID security.',
    imageUrl: '/images/catalog/phone-iphone-11.jpg',
    warranty: 'Store Verification Warranty',
    featured: false,
    sortOrder: 4,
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
      'Samsung Titanium flagship productivity smartphone with integrated S Pen, anti-reflective screen, and Galaxy AI suite.',
    imageUrl: '/images/catalog/phone-samsung.jpg',
    warranty: '12 Months Official Warranty',
    featured: true,
    sortOrder: 5,
  },
  {
    name: 'Samsung Galaxy S22 (256GB)',
    slug: 'samsung-galaxy-s22-256',
    category: 'PHONES',
    brand: 'Samsung',
    modelNumber: 'SM-S901B',
    condition: 'Clean Grade-A Used',
    specsSummary: '6.1" Dynamic AMOLED 120Hz · 8GB RAM · 256GB · 50MP Triple Camera · 5G',
    description:
      'Compact sleek Galaxy flagship built with Armor Aluminum frame and nightography camera performance.',
    imageUrl: '/images/catalog/phone-samsung-s22.jpg',
    warranty: 'Store Verification Warranty',
    featured: false,
    sortOrder: 6,
  },
  {
    name: 'Samsung Galaxy Z Fold (5G)',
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
    sortOrder: 7,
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
    sortOrder: 8,
  },
  {
    name: 'Google Pixel 7 Pro (128GB)',
    slug: 'google-pixel-7-pro-128',
    category: 'PHONES',
    brand: 'Google Pixel',
    modelNumber: 'GP4BC',
    condition: 'Clean Factory Unlocked',
    specsSummary: '6.7" QHD+ 120Hz OLED · 12GB RAM · 128GB · Tensor G2 · 5x Telephoto',
    description:
      'Clean Google Android experience prized by photographers and developers for accurate skin tones and fast updates.',
    imageUrl: '/images/catalog/phone-pixel-7.jpg',
    warranty: 'Factory Unlocked Warranty',
    featured: false,
    sortOrder: 9,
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
    sortOrder: 10,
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
    sortOrder: 11,
  },
  {
    name: 'Motorola Edge 30 Ultra (5G)',
    slug: 'motorola-edge-30-ultra',
    category: 'PHONES',
    brand: 'Motorola',
    modelNumber: 'XT2241-2',
    condition: 'Clean Flagship Spec',
    specsSummary: '6.67" 144Hz pOLED · Snapdragon 8+ Gen 1 · 200MP Main Camera · 5G',
    description:
      'Near-stock Android flagship combining blazing refresh rate, sleek curved edge display, and fast charging.',
    imageUrl: '/images/catalog/phone-motorola.jpg',
    warranty: 'Store Verification Warranty',
    featured: false,
    sortOrder: 12,
  },
  {
    name: 'Sony Xperia 1 (CinemaWide 4K)',
    slug: 'sony-xperia-1-cinema',
    category: 'PHONES',
    brand: 'Sony',
    modelNumber: 'SOV40 / J8110',
    condition: 'Clean Verified Unit',
    specsSummary: '6.5" 4K HDR OLED 21:9 · Triple Camera · Dolby Atmos · Side Fingerprint',
    description:
      'Creator-focused Xperia smartphone engineered with Sony Alpha camera tuning and cinema-aspect 4K OLED screen.',
    imageUrl: '/images/catalog/phone-sony.jpg',
    warranty: 'Store Verification Warranty',
    featured: false,
    sortOrder: 13,
  },

  // ========================
  // LAPTOPS (11 Models)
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
    sortOrder: 14,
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
    sortOrder: 15,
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
    sortOrder: 16,
  },
  {
    name: 'HP Pavilion 15',
    slug: 'hp-pavilion-15',
    category: 'LAPTOPS',
    brand: 'HP',
    modelNumber: 'Pavilion 15',
    condition: 'Brand New & Clean Spec',
    specsSummary: '15.6" FHD IPS · Intel Core i5/i7 · 16GB RAM · 512GB SSD · B&O Audio',
    description:
      'Sleek modern HP laptop ideal for students, remote workers, accountants, and everyday business productivity.',
    imageUrl: '/images/catalog/laptop-hp-pavilion.jpg',
    warranty: 'Store Hardware Warranty',
    featured: false,
    sortOrder: 17,
  },
  {
    name: 'HP ProBook 640 Business',
    slug: 'hp-probook-640',
    category: 'LAPTOPS',
    brand: 'HP',
    modelNumber: 'ProBook 640',
    condition: 'Clean Corporate Grade',
    specsSummary: '14" Anti-Glare Display · Intel Core i5 · 8GB/16GB RAM · 256GB/512GB SSD',
    description:
      'Dependable business workhorse built for office fleets, training hubs, schools, and daily administration.',
    imageUrl: '/images/catalog/laptop-hp-probook.jpg',
    warranty: 'Store Hardware Warranty',
    featured: false,
    sortOrder: 18,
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
    sortOrder: 19,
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
    sortOrder: 20,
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
    sortOrder: 21,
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
    sortOrder: 22,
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
    sortOrder: 23,
  },
  {
    name: 'Microsoft Surface Pro',
    slug: 'microsoft-surface-pro',
    category: 'LAPTOPS',
    brand: 'Microsoft',
    modelNumber: 'Surface Pro',
    condition: 'Clean Business Spec',
    specsSummary: 'PixelSense Touch Display · Detachable Type Cover · Intel Core i5/i7 · SSD',
    description:
      'Ultra-versatile 2-in-1 executive Windows tablet-laptop engineered for presentations, sketching, and travel.',
    imageUrl: '/images/catalog/laptop-surface-pro.jpg',
    warranty: 'Store Hardware Verification Warranty',
    featured: false,
    sortOrder: 24,
  },

  // ========================
  // PHONE ACCESSORIES (10 Standalone Items)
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
    sortOrder: 25,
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
    sortOrder: 26,
  },
  {
    name: 'Apple Watch Series 7',
    slug: 'apple-watch-series-7',
    category: 'PHONE_ACCESSORIES',
    brand: 'Apple',
    modelNumber: 'GPS 45mm',
    condition: 'Clean Verified Unit',
    specsSummary: 'Always-On Retina Display · ECG & Heart Rate · Fast Charging · Water Resistant',
    description:
      'Executive smartwatch delivering real-time calls, fitness tracking, notifications, and all-day comfort.',
    imageUrl: '/images/catalog/acc-smartwatch.jpg',
    warranty: 'Store Hardware Verification Guarantee',
    featured: false,
    sortOrder: 27,
  },
  {
    name: 'Samsung Galaxy Buds2 Pro',
    slug: 'samsung-galaxy-buds2-pro',
    category: 'PHONE_ACCESSORIES',
    brand: 'Samsung',
    modelNumber: 'SM-R510',
    condition: 'Original Authentic · Sealed',
    specsSummary: '24-bit Hi-Fi Audio · Active Noise Cancellation · IPX7 Sweat Resistant',
    description:
      'Ergonomic true wireless earbuds offering seamless Galaxy pairing, rich bass, and pocket-sized charging case.',
    imageUrl: '/images/catalog/acc-galaxy-buds.jpg',
    warranty: '12 Months Authenticity Warranty',
    featured: true,
    sortOrder: 28,
  },
  {
    name: 'Sony WI-XB400 Wireless Headset',
    slug: 'sony-wi-xb400-wireless-headset',
    category: 'PHONE_ACCESSORIES',
    brand: 'Sony',
    modelNumber: 'WI-XB400',
    condition: 'Original Authentic · Boxed',
    specsSummary: 'Extra Bass Bluetooth · 15Hr Battery · Magnetic Earbuds · Inline Call Mic',
    description:
      'Lightweight wireless neckband headset designed for clear phone calls, music, commuting, and long workdays.',
    imageUrl: '/images/catalog/acc-headphones.jpg',
    warranty: '6 Months Store Warranty',
    featured: false,
    sortOrder: 29,
  },
  {
    name: 'Wired In-Ear Earpieces (With Mic)',
    slug: 'wired-in-ear-earpieces',
    category: 'PHONE_ACCESSORIES',
    brand: 'Universal Audio',
    modelNumber: '3.5mm / Type-C',
    condition: 'Brand New · Sealed',
    specsSummary: 'Built-in Call Microphone · Stereo Sound Drivers · Tangle-Free Cable',
    description:
      'Dependable plug-and-play wired earpieces ideal for phone calls, online meetings, students, and daily travel.',
    imageUrl: '/images/catalog/acc-wired-earpiece.jpg',
    warranty: 'Store Verification Warranty',
    featured: false,
    sortOrder: 30,
  },
  {
    name: 'Multi-Port USB Fast Wall Charger',
    slug: 'multi-port-usb-wall-charger',
    category: 'PHONE_ACCESSORIES',
    brand: 'Universal Power',
    modelNumber: 'Multi-USB PD',
    condition: 'Brand New · Safety Certified',
    specsSummary: 'Multi-Port Charging Hub · Overheat & Surge Guard · Universal Voltage',
    description:
      'Compact multi-device wall charger adapter engineered to power smartphones, earbuds, and tablets simultaneously.',
    imageUrl: '/images/catalog/acc-wall-charger.jpg',
    warranty: '6 Months Store Warranty',
    featured: false,
    sortOrder: 31,
  },
  {
    name: 'Portable Fast Power Bank',
    slug: 'portable-fast-power-bank',
    category: 'PHONE_ACCESSORIES',
    brand: 'Portable Power',
    modelNumber: 'USB Fast Bank',
    condition: 'Brand New · Sealed',
    specsSummary: 'Compact Travel Backup Battery · Fast Smartphone Recharge · Pocket Size',
    description:
      'Reliable emergency and travel power bank keeping your smartphone powered through long workdays and trips.',
    imageUrl: '/images/catalog/acc-powerbank.jpg',
    warranty: '6 Months Replacement Warranty',
    featured: false,
    sortOrder: 32,
  },
  {
    name: 'USB-C Fast Charging & Data Cable',
    slug: 'usbc-fast-charging-cable',
    category: 'PHONE_ACCESSORIES',
    brand: 'Universal Power',
    modelNumber: 'USB-C Fast Sync',
    condition: 'Brand New',
    specsSummary: 'High-Speed Power Delivery · Rapid File Transfer · Durable Connector',
    description:
      'Sturdy USB-C cable engineered for fast safe charging with power banks, wall bricks, laptops, and Android/iPhone 15+.',
    imageUrl: '/images/catalog/acc-charging-cable.jpg',
    warranty: '6 Months Store Warranty',
    featured: false,
    sortOrder: 33,
  },
  {
    name: 'Samsung PRO Plus MicroSD Memory Card',
    slug: 'samsung-pro-plus-microsd',
    category: 'PHONE_ACCESSORIES',
    brand: 'Samsung',
    modelNumber: 'PRO Plus U3',
    condition: 'Original Authentic · Sealed',
    specsSummary: 'High-Speed 4K Video Read/Write · Shock & Water Proof · SD Adapter',
    description:
      'Expand smartphone, camera, drone, or tablet storage reliably with authentic Samsung PRO Plus flash memory.',
    imageUrl: '/images/catalog/acc-memory-card.jpg',
    warranty: 'Authenticity Guarantee',
    featured: false,
    sortOrder: 34,
  },

  // ========================
  // ELECTRONIC APPLIANCES (14 Standalone Items)
  // ========================
  {
    name: 'Samsung QLED 8K 75" Smart TV',
    slug: 'samsung-qled-8k-75-tv',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'Samsung',
    modelNumber: 'QLED 75"',
    condition: 'Brand New · Surge Protected',
    specsSummary: '75" Ultra-HD QLED HDR · Smart OS (YouTube, Netflix) · Quantum Processor 8K',
    description:
      'Flagship large-format smart television suited for executive boardrooms, lounges, hotels, and luxury residences.',
    imageUrl: '/images/catalog/elec-smart-tv.jpg',
    warranty: '12 Months Manufacturer Warranty',
    featured: true,
    sortOrder: 35,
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
    sortOrder: 36,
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
    sortOrder: 37,
  },
  {
    name: 'Starlink Satellite Internet Dish Kit',
    slug: 'starlink-internet-dish-kit',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'Starlink',
    modelNumber: 'Standard Kit',
    condition: 'Brand New · Complete Kit',
    specsSummary: 'High-Speed Satellite Broadband · Dual-Band Wi-Fi Router · Full Mount',
    description:
      'Nationwide high-speed satellite internet hardware enabling reliable remote work, corporate offices, and rural access.',
    imageUrl: '/images/catalog/elec-starlink.jpg',
    warranty: 'Original Sealed Hardware Kit',
    featured: true,
    sortOrder: 38,
  },
  {
    name: 'Dell UltraSharp IPS Computer Monitor',
    slug: 'dell-ultrasharp-monitor',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'Dell',
    modelNumber: 'UltraSharp Series',
    condition: 'Clean Corporate Spec',
    specsSummary: 'Full HD / QHD IPS Panel · DisplayPort & HDMI · Ergonomic Pivot Stand',
    description:
      'Color-accurate workstation display engineered for software engineers, designers, traders, and multi-monitor desks.',
    imageUrl: '/images/catalog/elec-monitor.jpg',
    warranty: 'Store Hardware Warranty',
    featured: false,
    sortOrder: 39,
  },
  {
    name: 'Apple iMac 24" All-in-One Desktop',
    slug: 'apple-imac-24-desktop',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'Apple',
    modelNumber: '24" Retina AIO',
    condition: 'Clean Executive Spec',
    specsSummary: '24" Crisp Retina Display · Unified All-in-One PC · Studio Speakers & Cam',
    description:
      'Sleek desk-defining desktop workstation suited for reception desks, creative studios, and executive suites.',
    imageUrl: '/images/catalog/elec-desktop.jpg',
    warranty: 'Store Hardware Verification',
    featured: false,
    sortOrder: 40,
  },
  {
    name: 'InFocus IN34 Business Projector',
    slug: 'infocus-in34-projector',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'InFocus',
    modelNumber: 'IN34',
    condition: 'Clean Presentation Spec',
    specsSummary: 'Bright Conference Lens · Portable Carry Design · Crisp Text Projection',
    description:
      'Dependable multimedia projector designed for lecture halls, boardrooms, churches, seminars, and movie nights.',
    imageUrl: '/images/catalog/elec-projector.jpg',
    warranty: 'Store Hardware Warranty',
    featured: false,
    sortOrder: 41,
  },
  {
    name: 'APC Back-UPS ES525 Surge & Battery Backup',
    slug: 'apc-back-ups-es525',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'APC',
    modelNumber: 'ES525',
    condition: 'Brand New / Tested Clean',
    specsSummary: 'Battery Backup Outlets · Surge Protection · Instant Power Switchover',
    description:
      'Essential power protection safeguarding computers, POS desks, Wi-Fi routers, and office printers against outages.',
    imageUrl: '/images/catalog/elec-ups.jpg',
    warranty: '6 Months Store Warranty',
    featured: false,
    sortOrder: 42,
  },
  {
    name: 'Flatbed Document & Photo Scanner',
    slug: 'flatbed-document-scanner',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'Office Hardware',
    modelNumber: 'USB High-Res',
    condition: 'Brand New / Clean Office Spec',
    specsSummary: 'High-DPI Color Document Scanning · Fast PDF Archiving · Compact Lid',
    description:
      'Precision desktop scanner tailored for legal offices, schools, clinics, and corporate record digitization.',
    imageUrl: '/images/catalog/elec-scanner.jpg',
    warranty: 'Store Hardware Warranty',
    featured: false,
    sortOrder: 43,
  },
  {
    name: 'Logitech MK240 Wireless Keyboard & Mouse',
    slug: 'logitech-mk240-combo',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'Logitech',
    modelNumber: 'MK240',
    condition: 'Original Authentic · Boxed',
    specsSummary: '2.4GHz Plug-and-Play Receiver · Compact Splash-Proof Keys · Wireless Mouse',
    description:
      'Clean clutter-free desktop combo delivering quiet typing, reliable wireless range, and long battery life.',
    imageUrl: '/images/catalog/elec-keyboard-mouse.jpg',
    warranty: '6 Months Store Warranty',
    featured: false,
    sortOrder: 44,
  },
  {
    name: 'Sony PlayStation 5 (PS5) Console',
    slug: 'sony-playstation-5-console',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'Sony',
    modelNumber: 'PS5 + DualSense',
    condition: 'Brand New · Sealed Box',
    specsSummary: '4K 120Hz Gaming · Ultra-Fast NVMe SSD · DualSense Wireless Controller',
    description:
      'Next-generation gaming console delivering crisp HDR graphics, instant loading, and immersive haptic control.',
    imageUrl: '/images/catalog/elec-ps5.jpg',
    warranty: '12 Months Hardware Warranty',
    featured: true,
    sortOrder: 45,
  },
  {
    name: 'Nintendo Switch Console (Docked + Joy-Con)',
    slug: 'nintendo-switch-console',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'Nintendo',
    modelNumber: 'HAC-001',
    condition: 'Brand New · Complete Set',
    specsSummary: 'Handheld & TV Docked Modes · Detachable Joy-Con Controllers · Family Fun',
    description:
      'Versatile gaming console transitioning smoothly between big-screen living room play and portable travel mode.',
    imageUrl: '/images/catalog/elec-switch.jpg',
    warranty: '12 Months Hardware Warranty',
    featured: false,
    sortOrder: 46,
  },
  {
    name: 'Digital Microwave Oven (Kitchen Appliance)',
    slug: 'digital-microwave-oven',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'Home Appliances',
    modelNumber: '20L Digital',
    condition: 'Brand New · Boxed',
    specsSummary: 'LED Timer · Quick Reheat & Defrost · Multiple Heat Levels',
    description:
      'Compact energy-efficient microwave oven suited for modern residential kitchens, offices, and executive lounges.',
    imageUrl: '/images/catalog/elec-microwave.jpg',
    warranty: '12 Months Warranty',
    featured: false,
    sortOrder: 47,
  },
  {
    name: 'Wall-Mounted Split Inverter Air Conditioner',
    slug: 'split-inverter-air-conditioner',
    category: 'ELECTRONIC_APPLIANCES',
    brand: 'Cooling Systems',
    modelNumber: 'Split AC 1.5HP',
    condition: 'Brand New · Low Voltage',
    specsSummary: 'Fast Cooling · Energy-Saving Inverter · Outdoor Condenser Included',
    description:
      'High-efficiency split cooling system engineered for tropical climates, offices, server rooms, and homes.',
    imageUrl: '/images/catalog/elec-ac.jpg',
    warranty: '12 Months Compressor Warranty',
    featured: false,
    sortOrder: 48,
  },
];

const TECH_HUB_DEVICE_SERVICES = [
  {
    title: 'Smartphones Sales & Brand Supply',
    category: 'Devices & Electronics',
    description:
      'Original factory-unlocked and verified clean smartphones grouped by leading brands including Apple iPhone, Samsung Galaxy, Google Pixel, Xiaomi Redmi, Infinix, Motorola and Sony.',
    sortOrder: 4,
  },
  {
    title: 'Laptops & Executive Computing Sales',
    category: 'Devices & Electronics',
    description:
      'Brand-new and enterprise-grade laptops from Apple MacBook, HP, Dell, Lenovo, Asus and Microsoft Surface for engineers, students, universities and corporate offices.',
    sortOrder: 5,
  },
  {
    title: 'Phone Accessories & Audio Gear',
    category: 'Devices & Electronics',
    description:
      'Authentic wireless earbuds, over-ear headsets, wired earpieces, smartwatches, fast wall chargers, power banks, USB-C cables and high-speed microSD memory cards.',
    sortOrder: 6,
  },
  {
    title: 'Electronic Appliances & Office Hardware',
    category: 'Devices & Electronics',
    description:
      'Smart QLED TVs, Starlink kits, Wi-Fi routers, monitors, desktops, projectors, HP LaserJet printers, scanners, UPS backups, gaming consoles, microwaves and split AC systems.',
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
    select: { id: true, title: true },
  });
  const byTitle = new Map(existing.map((s) => [s.title.toLowerCase(), s.id]));

  for (const svc of TECH_HUB_DEVICE_SERVICES) {
    const foundId = byTitle.get(svc.title.toLowerCase());
    if (foundId) {
      await prisma.service.update({
        where: { id: foundId },
        data: { description: svc.description, sortOrder: svc.sortOrder, status: 'ACTIVE' },
      });
    } else {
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

    // Ensure AI knowledge base explicitly documents device categories & ordering workflow
    const existingStoreDoc = await prisma.aiKnowledgeDoc.findFirst({
      where: {
        assistantSlug: 'digital-tech-hub',
        title: 'Digital Tech Hub Devices & Electronics Ordering Guide',
      },
      select: { id: true },
    });
    const storeDocContent =
      'MiztahRanking Digital Tech Hub sells 48+ standalone verified devices & electronics grouped by brand across 4 departments: (1) Smartphones — Apple iPhone (16 Pro Max, 14 Pro, 12 Pro, 11), Samsung (S24 Ultra, S22, Z Fold), Google Pixel (9 Pro, 7 Pro), Xiaomi Redmi Note 15 5G, Infinix Zero 40 5G, Motorola Edge 30 Ultra, and Sony Xperia 1; (2) Laptops — Apple MacBook Pro 14" M3 Pro & Air 13" M2, HP (EliteBook 840 G10, Pavilion 15, ProBook 640), Dell XPS 15, Lenovo (ThinkPad X1 Carbon, ThinkBook 14s), ASUS (ROG Zephyrus G14, Vivobook S 15), and Microsoft Surface Pro; (3) Phone Accessories — AirPods Pro 2, AirPods Max, Apple Watch Series 7, Samsung Galaxy Buds2 Pro, Sony WI-XB400 Headset, wired earpieces, multi-port USB fast wall chargers, portable power banks, USB-C fast cables, and Samsung PRO Plus MicroSD cards; (4) Electronic Appliances — Samsung QLED 8K 75" Smart TV, HP LaserJet M140w Printer, ASUS TUF Gaming Router, Starlink Dish Kit, Dell UltraSharp Monitor, Apple iMac 24", InFocus Projector, APC Back-UPS ES525, flatbed scanner, Logitech MK240 wireless combo, PS5, Nintendo Switch, microwave oven, and split inverter AC. HOW TO ENQUIRE / ORDER: Visitors open Devices & Store (/store), browse by category/brand, view exact specs, and either (a) Add to Cart & submit Order/Price Request (Paystack online payment enables automatically once confirmed prices are published), (b) tap Order on WhatsApp (+2348165291943), or (c) submit a direct Enquiry via Contact or MiztahAI Talk to Team (miztahrankingdigitaltechhub@gmail.com).';

    if (existingStoreDoc) {
      await prisma.aiKnowledgeDoc.update({
        where: { id: existingStoreDoc.id },
        data: { content: storeDocContent, active: true },
      });
    } else {
      await prisma.aiKnowledgeDoc.create({
        data: {
          title: 'Digital Tech Hub Devices & Electronics Ordering Guide',
          category: 'CATALOG',
          assistantSlug: 'digital-tech-hub',
          keywords:
            'phones smartphones iphone samsung pixel redmi infinix laptops macbook hp dell lenovo asus accessories airpods charger powerbank electronics tv printer starlink ps5 order enquiry specs features',
          content: storeDocContent,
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
