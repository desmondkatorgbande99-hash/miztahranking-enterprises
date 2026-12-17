export type HubPath =
  | '/'
  | '/about'
  | '/services'
  | '/projects'
  | '/opportunities'
  | '/contact';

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
