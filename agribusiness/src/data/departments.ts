export interface AgriDepartment {
  id: string;
  num: string;
  title: string;
  shortTitle: string;
  kicker: string;
  summary: string;
  image: string;
  imageAlt: string;
  items: string[];
  complianceNote?: string;
  iconKey:
    | 'poultry'
    | 'chemicals'
    | 'machinery'
    | 'produce'
    | 'farming'
    | 'processing'
    | 'services';
}

export const AGRI_DEPARTMENTS: AgriDepartment[] = [
  {
    id: 'poultry-livestock',
    num: '01',
    title: 'Poultry & Livestock',
    shortTitle: 'Poultry & Livestock',
    kicker: 'ANIMAL PRODUCTION & FEEDS',
    summary:
      'Integrated poultry and ruminant operations covering day-old chicks, eggs, commercial meat birds, livestock rearing and quality feeding systems.',
    image: '/images/agri-poultry.jpg',
    imageAlt: 'Commercial poultry housing with feeders and chicks at MiztahRanking AgriBusiness',
    items: [
      'Broiler and layer production',
      'Day-old chicks and poultry supplies',
      'Eggs and poultry products',
      'Cattle, goats, sheep and pigs',
      'Animal feeds and livestock equipment',
    ],
    iconKey: 'poultry',
  },
  {
    id: 'agro-chemicals',
    num: '02',
    title: 'Agro-Chemicals & Fertilizers',
    shortTitle: 'Agro-Chemicals',
    kicker: 'CROP NUTRITION & PROTECTION',
    summary:
      'Essential soil fertility and crop protection inputs paired with certified seeds and responsible agricultural handling standards.',
    image: '/images/agri-chemicals.jpg',
    imageAlt: 'Agricultural fertilizers and soil nutrition inputs ready for field deployment',
    items: [
      'Organic and inorganic fertilizers',
      'Herbicides and pesticides',
      'Fungicides and insecticides',
      'Soil conditioners & crop protection products',
      'Agricultural seeds and seedlings',
    ],
    complianceNote:
      'Products in regulated agro-chemical categories are listed and distributed only after necessary regulatory registration and compliance checks.',
    iconKey: 'chemicals',
  },
  {
    id: 'farm-machinery',
    num: '03',
    title: 'Farm Machinery, Implements & Tools',
    shortTitle: 'Machinery & Tools',
    kicker: 'MECHANIZATION & IRRIGATION',
    summary:
      'Modern agricultural mechanization hardware, irrigation pumps, field implements and protective farm gear built for productivity.',
    image: '/images/agri-machinery.jpg',
    imageAlt: 'Farm tractor harvesting maize across commercial agricultural land',
    items: [
      'Tractors and attachments',
      'Ploughs, harrows and cultivators',
      'Irrigation systems and water pumps',
      'Sprayers and everyday farm tools',
      'Harvesting, processing & protective equipment',
    ],
    iconKey: 'machinery',
  },
  {
    id: 'agricultural-produce',
    num: '04',
    title: 'Agricultural Products & Produce',
    shortTitle: 'Produce & Commodities',
    kicker: 'GRAINS · TUBERS · CASH CROPS',
    summary:
      'Direct-from-farm staple grains, Benue tubers, fresh produce, oil seeds and value-added commodities for households and bulk buyers.',
    image: '/images/agri-produce.jpg',
    imageAlt: 'Sorted grains and commercial agricultural commodities for wholesale supply',
    items: [
      'Grains, rice and maize',
      'Cassava, yam and other tubers',
      'Fresh fruits and vegetables',
      'Poultry and livestock products',
      'Oil seeds, cash crops & processed foods',
    ],
    iconKey: 'produce',
  },
  {
    id: 'crop-production',
    num: '05',
    title: 'Crop Production & Farming',
    shortTitle: 'Crop Farming',
    kicker: 'COMMERCIAL & CONTRACT FARMING',
    summary:
      'Scalable open-field and greenhouse cultivation backed by sustainable agronomy, farm establishment and structured outgrower models.',
    image: '/images/agri-crops.jpg',
    imageAlt: 'Controlled greenhouse crop cultivation rows for high-yield farming',
    items: [
      'Commercial & open-field crop cultivation',
      'Greenhouse farming systems',
      'Organic farming practices',
      'Farm establishment and management',
      'Contract farming opportunities',
    ],
    iconKey: 'farming',
  },
  {
    id: 'agro-processing',
    num: '06',
    title: 'Agro-Processing & Distribution',
    shortTitle: 'Processing & Logistics',
    kicker: 'VALUE ADDITION & WHOLESALE',
    summary:
      'Post-harvest preservation, grain milling, hygienic packaging and reliable farm-to-market distribution across Nigeria.',
    image: '/images/agri-processing.jpg',
    imageAlt: 'Grain storage silos and bulk agricultural distribution logistics facility',
    items: [
      'Food processing and packaging',
      'Grain milling and safe storage',
      'Agricultural product distribution',
      'Wholesale and institutional bulk supplies',
      'Farm-to-market storage & logistics',
    ],
    iconKey: 'processing',
  },
  {
    id: 'agricultural-services',
    num: '07',
    title: 'Agricultural Services & Support',
    shortTitle: 'Advisory & Support',
    kicker: 'CONSULTANCY · SOIL TESTING',
    summary:
      'Practical advisory, soil diagnostics, farmer training, mechanization support and procurement services for emerging and commercial farms.',
    image: '/images/agri-advisory.jpg',
    imageAlt: 'Soil core diagnostic sampling for agricultural advisory services',
    items: [
      'Farm consultancy & feasibility planning',
      'Agricultural training & capacity building',
      'Farm mechanisation services',
      'Soil testing and crop advisory',
      'Agricultural sourcing, procurement & setup',
    ],
    iconKey: 'services',
  },
];
