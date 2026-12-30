export type HubPath =
  | '/'
  | '/about'
  | '/services'
  | '/store'
  | '/projects'
  | '/opportunities'
  | '/contact';

export type ProductCategory =
  | 'PHONES'
  | 'LAPTOPS'
  | 'PHONE_ACCESSORIES'
  | 'ELECTRONIC_APPLIANCES';

export interface TechProduct {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  brand: string;
  modelNumber: string;
  condition: string;
  specsSummary: string;
  description: string;
  imageUrl: string;
  priceNgn: number | null;
  showPrice: boolean;
  stockStatus: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'PRE_ORDER' | string;
  warranty: string;
  featured: boolean;
  sortOrder: number;
}

export interface CartItem {
  product: TechProduct;
  quantity: number;
}

export interface DivisionInfo {
  id: string;
  slug: string | null;
  name: string;
  sector: string;
  tagline: string;
  description: string;
  websiteUrl: string;
  status: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  category: string;
  description: string;
  status: 'ACTIVE' | 'IN_DEVELOPMENT';
  sortOrder: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  sector: string;
  location: string;
  year: string;
  description: string;
  status: 'COMPLETED' | 'ONGOING' | 'IN_DEVELOPMENT';
  featured: boolean;
}

export interface NewsPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  body: string;
  createdAt: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  details: string;
  status: 'OPEN' | 'OPEN_FOR_BOOKING' | 'CLOSED';
}

export type SiteContentMap = Record<string, { title: string; body: string }>;
