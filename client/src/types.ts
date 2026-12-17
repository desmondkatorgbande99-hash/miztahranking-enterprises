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
  status: 'ACTIVE' | 'IN_DEVELOPMENT';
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
  status: 'ACTIVE' | 'IN_DEVELOPMENT';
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
  status: 'COMPLETED' | 'ONGOING' | 'IN_DEVELOPMENT';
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
  status: 'OPEN' | 'OPEN_FOR_BOOKING' | 'CLOSED';
  sortOrder: number;
  divisionId: string | null;
  division?: DivisionRef | null;
  createdAt: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  subject: string;
  message: string;
  status: 'NEW' | 'IN_PROGRESS' | 'RESOLVED';
  divisionId: string | null;
  division?: DivisionRef | null;
  createdAt: string;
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
