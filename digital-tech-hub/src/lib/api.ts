import type {
  DivisionInfo,
  NewsPost,
  OpportunityItem,
  ProjectItem,
  ServiceItem,
  SiteContentMap,
  TechProduct,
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
  getStoreProducts: (params?: { category?: string; brand?: string; q?: string }) => {
    const sp = new URLSearchParams();
    if (params?.category && params.category !== 'ALL') {
      sp.set('category', params.category);
    }
    if (params?.brand && params.brand !== 'ALL') {
      sp.set('brand', params.brand);
    }
    if (params?.q?.trim()) {
      sp.set('q', params.q.trim());
    }
    const qs = sp.toString();
    return request<{ paystackEnabled: boolean; items: TechProduct[] }>(
      `/api/store/products${qs ? `?${qs}` : ''}`,
    );
  },
  submitStoreOrder: (data: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    deliveryAddress?: string;
    notes?: string;
    paymentMode: 'ORDER_INQUIRY' | 'PAYSTACK';
    callbackUrl?: string;
    items: Array<{ productId: string; quantity: number }>;
  }) =>
    request<{
      order: {
        id: string;
        orderReference: string;
        totalAmountNgn: number;
        orderType: string;
        paymentStatus: string;
      };
      authorizationUrl: string | null;
      paystackEnabled: boolean;
      message: string;
    }>('/api/store/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  verifyStoreOrder: (reference: string) =>
    request<{
      id: string;
      orderReference: string;
      totalAmountNgn: number;
      paymentStatus: string;
      orderStatus: string;
    }>(`/api/store/orders/verify/${encodeURIComponent(reference)}`),
  submitContact: (data: {
    name: string;
    email: string;
    phone?: string;
    company?: string;
    subject: string;
    message: string;
  }) =>
    request<{ message: string; id: string; referenceCode: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify({ ...data, divisionSlug: DIVISION_SLUG }),
    }),
};
