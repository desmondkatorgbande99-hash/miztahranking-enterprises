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
  status: 'AVAILABLE' | 'PLANNED';
  sortOrder: number;
  divisionId: string | null;
  division?: {
    id: string;
    name: string;
    sector?: string;
    status?: string;
  } | null;
}

export interface BusinessDivision {
  id: string;
  name: string;
  sector: string;
  tagline: string;
  description: string;
  status: 'ACTIVE' | 'PLANNED';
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
  status: 'COMPLETED' | 'ONGOING' | 'PLANNED';
  featured: boolean;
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
  createdAt: string;
  updatedAt: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  details: string;
  status: 'OPEN' | 'UPCOMING' | 'CLOSED';
  sortOrder: number;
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
  createdAt: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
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
