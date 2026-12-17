import type {
  DivisionInfo,
  NewsPost,
  OpportunityItem,
  ProjectItem,
  ServiceItem,
  SiteContentMap,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
export const DIVISION_SLUG = 'digital-tech-hub';
export const PARENT_SITE_URL =
  import.meta.env.VITE_PARENT_SITE_URL || 'http://localhost:5173';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.message || `Request failed (${res.status})`);
  }
  return payload as T;
}

export const hubApi = {
  getDivision: () =>
    request<DivisionInfo>(`/api/businesses/${DIVISION_SLUG}`),
  getSiteContent: () =>
    request<{ map: SiteContentMap }>('/api/site-content'),
  getServices: () =>
    request<ServiceItem[]>(`/api/services?division=${DIVISION_SLUG}`),
  getProjects: () =>
    request<ProjectItem[]>(`/api/projects?division=${DIVISION_SLUG}`),
  getNews: () => request<NewsPost[]>(`/api/news?division=${DIVISION_SLUG}`),
  getOpportunities: () =>
    request<OpportunityItem[]>(`/api/opportunities?division=${DIVISION_SLUG}`),
  submitContact: (data: {
    name: string;
    email: string;
    phone?: string;
    company?: string;
    subject: string;
    message: string;
  }) =>
    request<{ message: string; id: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify({ ...data, divisionSlug: DIVISION_SLUG }),
    }),
};
