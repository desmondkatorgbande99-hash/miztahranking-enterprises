export type PagePath =
  | '/'
  | '/about'
  | '/businesses'
  | '/services'
  | '/projects'
  | '/news'
  | '/opportunities'
  | '/contact'
  | '/admin';

export type AdminRole = 'SUPER_ADMIN' | 'DIVISION_MANAGER';

export interface DivisionRef {
  id: string;
  name: string;
  slug?: string | null;
  sector?: string;
  status?: string;
}

export interface SiteContentEntry {
  id: string;
  key: string;
  title: string;
  body: string;
  updatedAt: string;
}

export type SiteContentMap = Record<string, { title: string; body: string }>;

export interface ServiceItem {
  id: string;
  title: string;
  category: string;
  description: string;
  status: 'ACTIVE';
  sortOrder: number;
  divisionId: string | null;
  division?: DivisionRef | null;
}

export interface BusinessDivision {
  id: string;
  slug?: string | null;
  name: string;
  sector: string;
  tagline: string;
  description: string;
  websiteUrl: string;
  status: 'ACTIVE';
  iconKey: 'code' | 'scissors' | 'sprout' | 'building' | 'briefcase' | 'globe';
  sortOrder: number;
  services?: ServiceItem[];
}

export interface ProjectItem {
  id: string;
  title: string;
  sector: string;
  location: string;
  year: string;
  description: string;
  status: 'ACTIVE';
  featured: boolean;
  divisionId: string | null;
  division?: DivisionRef | null;
  createdAt: string;
}

export interface NewsPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  body: string;
  published: boolean;
  divisionId: string | null;
  division?: DivisionRef | null;
  createdAt: string;
  updatedAt: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  details: string;
  status: 'ACTIVE';
  sortOrder: number;
  divisionId: string | null;
  division?: DivisionRef | null;
  createdAt: string;
}

export interface InquiryReply {
  id: string;
  inquiryId?: string;
  senderType: 'ADMIN' | 'AI_AUTO' | string;
  senderName: string;
  subject: string;
  body: string;
  deliveryStatus?: string;
  deliveryError?: string;
  createdAt: string;
}

export interface ContactInquiry {
  id: string;
  referenceCode?: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  subject: string;
  message: string;
  status: 'NEW' | 'IN_PROGRESS' | 'RESOLVED';
  aiHandled?: boolean;
  aiNote?: string;
  aiDraftReply?: string;
  divisionId: string | null;
  division?: DivisionRef | null;
  replies?: InquiryReply[];
  createdAt: string;
}

export interface InquiryStatusLookup {
  referenceCode: string;
  name: string;
  subject: string;
  status: 'NEW' | 'IN_PROGRESS' | 'RESOLVED';
  aiHandled: boolean;
  createdAt: string;
  division?: { name: string; slug: string | null } | null;
  replies: InquiryReply[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  divisionId: string | null;
  division?: DivisionRef | null;
  createdAt?: string;
}

export interface AdminOverview {
  counts: {
    businesses: number;
    services: number;
    projects: number;
    news: number;
    publishedNews: number;
    opportunities: number;
    inquiries: number;
    newInquiries: number;
  };
  recentInquiries: ContactInquiry[];
}


export type TechProductCategory =
  | 'PHONES'
  | 'LAPTOPS'
  | 'PHONE_ACCESSORIES'
  | 'ELECTRONIC_APPLIANCES';

export interface TechProduct {
  id: string;
  name: string;
  slug: string;
  category: TechProductCategory;
  brand: string;
  modelNumber: string;
  condition: string;
  specsSummary: string;
  description: string;
  imageUrl: string;
  priceNgn: number | null;
  showPrice: boolean;
  stockStatus: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'PRE_ORDER';
  warranty: string;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  divisionId: string | null;
  createdAt: string;
}

export interface StoreOrderRecord {
  id: string;
  orderReference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  notes: string;
  itemsJson: string;
  totalAmountNgn: number;
  orderType: string;
  paymentStatus: string;
  paystackRef: string;
  orderStatus: 'NEW' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
}
