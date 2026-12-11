import type {
  AdminOverview,
  AdminUser,
  BusinessDivision,
  ContactInquiry,
  NewsPost,
  OpportunityItem,
  ProjectItem,
  ServiceItem,
  SiteContentEntry,
  SiteContentMap,
} from '../types';

const TOKEN_KEY = 'miztahranking_admin_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth = false, headers, ...rest } = options;
  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string> | undefined),
  };

  if (auth) {
    const token = getStoredToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(path, {
    ...rest,
    headers: finalHeaders,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.message || `Request failed (${res.status})`);
  }
  return payload as T;
}

export const publicApi = {
  getSiteContent: () =>
    request<{ map: SiteContentMap; items: SiteContentEntry[] }>('/api/site-content'),
  getBusinesses: () => request<BusinessDivision[]>('/api/businesses'),
  getServices: () => request<ServiceItem[]>('/api/services'),
  getProjects: () => request<ProjectItem[]>('/api/projects'),
  getNews: () => request<NewsPost[]>('/api/news'),
  getOpportunities: () => request<OpportunityItem[]>('/api/opportunities'),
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
      body: JSON.stringify(data),
    }),
};

export const adminApi = {
  login: (email: string, password: string) =>
    request<{ token: string; admin: AdminUser }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<AdminUser>('/api/admin/me', { auth: true }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ message: string }>('/api/admin/change-password', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  overview: () => request<AdminOverview>('/api/admin/overview', { auth: true }),

  // Businesses
  listBusinesses: () =>
    request<BusinessDivision[]>('/api/admin/businesses', { auth: true }),
  createBusiness: (data: Omit<BusinessDivision, 'id' | 'services'>) =>
    request<BusinessDivision>('/api/admin/businesses', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),
  updateBusiness: (id: string, data: Omit<BusinessDivision, 'id' | 'services'>) =>
    request<BusinessDivision>(`/api/admin/businesses/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),
  deleteBusiness: (id: string) =>
    request<void>(`/api/admin/businesses/${id}`, {
      method: 'DELETE',
      auth: true,
    }),

  // Services
  listServices: () => request<ServiceItem[]>('/api/admin/services', { auth: true }),
  createService: (data: Omit<ServiceItem, 'id' | 'division'>) =>
    request<ServiceItem>('/api/admin/services', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),
  updateService: (id: string, data: Omit<ServiceItem, 'id' | 'division'>) =>
    request<ServiceItem>(`/api/admin/services/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),
  deleteService: (id: string) =>
    request<void>(`/api/admin/services/${id}`, {
      method: 'DELETE',
      auth: true,
    }),

  // Projects
  listProjects: () => request<ProjectItem[]>('/api/admin/projects', { auth: true }),
  createProject: (data: Omit<ProjectItem, 'id' | 'createdAt'>) =>
    request<ProjectItem>('/api/admin/projects', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),
  updateProject: (id: string, data: Omit<ProjectItem, 'id' | 'createdAt'>) =>
    request<ProjectItem>(`/api/admin/projects/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),
  deleteProject: (id: string) =>
    request<void>(`/api/admin/projects/${id}`, {
      method: 'DELETE',
      auth: true,
    }),

  // News
  listNews: () => request<NewsPost[]>('/api/admin/news', { auth: true }),
  createNews: (
    data: Pick<NewsPost, 'title' | 'slug' | 'category' | 'excerpt' | 'body' | 'published'>,
  ) =>
    request<NewsPost>('/api/admin/news', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),
  updateNews: (
    id: string,
    data: Pick<NewsPost, 'title' | 'slug' | 'category' | 'excerpt' | 'body' | 'published'>,
  ) =>
    request<NewsPost>(`/api/admin/news/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),
  deleteNews: (id: string) =>
    request<void>(`/api/admin/news/${id}`, {
      method: 'DELETE',
      auth: true,
    }),

  // Opportunities
  listOpportunities: () =>
    request<OpportunityItem[]>('/api/admin/opportunities', { auth: true }),
  createOpportunity: (data: Omit<OpportunityItem, 'id' | 'createdAt'>) =>
    request<OpportunityItem>('/api/admin/opportunities', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),
  updateOpportunity: (
    id: string,
    data: Omit<OpportunityItem, 'id' | 'createdAt'>,
  ) =>
    request<OpportunityItem>(`/api/admin/opportunities/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),
  deleteOpportunity: (id: string) =>
    request<void>(`/api/admin/opportunities/${id}`, {
      method: 'DELETE',
      auth: true,
    }),

  // Site content
  listSiteContent: () =>
    request<SiteContentEntry[]>('/api/admin/site-content', { auth: true }),
  updateSiteContent: (key: string, data: { title: string; body: string }) =>
    request<SiteContentEntry>(`/api/admin/site-content/${key}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),

  // Inquiries
  listInquiries: () =>
    request<ContactInquiry[]>('/api/admin/inquiries', { auth: true }),
  updateInquiryStatus: (id: string, status: ContactInquiry['status']) =>
    request<ContactInquiry>(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status }),
    }),
  deleteInquiry: (id: string) =>
    request<void>(`/api/admin/inquiries/${id}`, {
      method: 'DELETE',
      auth: true,
    }),
};
