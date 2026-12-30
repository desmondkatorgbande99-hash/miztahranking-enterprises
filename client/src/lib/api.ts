import type {
  AdminOverview,
  AdminRole,
  AdminUser,
  BusinessDivision,
  ContactInquiry,
  InquiryReply,
  InquiryStatusLookup,
  NewsPost,
  OpportunityItem,
  ProjectItem,
  ServiceItem,
  SiteContentEntry,
  SiteContentMap,
  StoreOrderRecord,
  TechProduct,
} from '../types';

const TOKEN_KEY = 'miztahranking_admin_token';
const rawApiBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE =
  rawApiBase && !/^https?:\/\//i.test(rawApiBase)
    ? `https://${rawApiBase}`
    : rawApiBase;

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

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...rest,
      headers: finalHeaders,
    });
  } catch {
    const target = API_BASE || 'relative /api (VITE_API_URL not set)';
    throw new Error(
      `Cannot reach backend (${target}). Check that VITE_API_URL is set in Vercel (and redeployed), Render is awake, and Render CLIENT_URL includes ${window.location.origin}.`,
    );
  }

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
    divisionSlug?: string;
    divisionId?: string;
  }) =>
    request<{ message: string; id: string; referenceCode: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  checkContactStatus: (data: { referenceCode: string; email: string }) =>
    request<InquiryStatusLookup>('/api/contact/status', {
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
  createBusiness: (
    data: Omit<BusinessDivision, 'id' | 'services'> & { slug?: string },
  ) =>
    request<BusinessDivision>('/api/admin/businesses', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),
  updateBusiness: (
    id: string,
    data: Omit<BusinessDivision, 'id' | 'services'> & { slug?: string },
  ) =>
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
  createProject: (data: Omit<ProjectItem, 'id' | 'createdAt' | 'division'>) =>
    request<ProjectItem>('/api/admin/projects', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),
  updateProject: (
    id: string,
    data: Omit<ProjectItem, 'id' | 'createdAt' | 'division'>,
  ) =>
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
    data: Pick<
      NewsPost,
      'title' | 'slug' | 'category' | 'excerpt' | 'body' | 'published' | 'divisionId'
    >,
  ) =>
    request<NewsPost>('/api/admin/news', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),
  updateNews: (
    id: string,
    data: Pick<
      NewsPost,
      'title' | 'slug' | 'category' | 'excerpt' | 'body' | 'published' | 'divisionId'
    >,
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
  createOpportunity: (
    data: Omit<OpportunityItem, 'id' | 'createdAt' | 'division'>,
  ) =>
    request<OpportunityItem>('/api/admin/opportunities', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),
  updateOpportunity: (
    id: string,
    data: Omit<OpportunityItem, 'id' | 'createdAt' | 'division'>,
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
  replyToInquiry: (
    id: string,
    data: {
      subject?: string;
      body: string;
      status?: ContactInquiry['status'];
    },
  ) =>
    request<{
      reply: InquiryReply;
      inquiry: ContactInquiry | null;
      mailResult: { sent: boolean; status: string; provider: string; error?: string };
    }>(`/api/admin/inquiries/${id}/reply`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),
  deleteInquiry: (id: string) =>
    request<void>(`/api/admin/inquiries/${id}`, {
      method: 'DELETE',
      auth: true,
    }),

  // Admin Users
  listUsers: () => request<AdminUser[]>('/api/admin/users', { auth: true }),
  createUser: (data: {
    name: string;
    email: string;
    password: string;
    role: AdminRole;
    divisionId?: string | null;
  }) =>
    request<AdminUser>('/api/admin/users', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),
  updateUser: (
    id: string,
    data: {
      name: string;
      role: AdminRole;
      divisionId?: string | null;
      password?: string;
    },
  ) =>
    request<AdminUser>(`/api/admin/users/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),
  deleteUser: (id: string) =>
    request<void>(`/api/admin/users/${id}`, {
      method: 'DELETE',
      auth: true,
    }),

  // MiztahAI Control Centre & Executive Copilot
  getAiOverview: () =>
    request<{
      engine: {
        provider: string;
        model: string;
        hasLiveKey: boolean;
        hasGemini: boolean;
        hasOpenai: boolean;
      };
      email?: {
        configured: boolean;
        provider: string;
        senderEmail: string;
      };
      counts: {
        activeAssistants: number;
        totalAssistants: number;
        totalConversations: number;
        totalHandovers: number;
        unansweredCount: number;
        knowledgeCount: number;
      };
      assistants: Array<{
        id: string;
        slug: string;
        name: string;
        subtitle: string;
        enabled: boolean;
        voiceEnabled: boolean;
        autoReplyEnabled: boolean;
        autoReplyDirectives: string;
        greeting: string;
        systemPrompt: string;
        suggestedPrompts: string[];
        divisionId: string | null;
        division?: { id: string; name: string; slug: string | null } | null;
      }>;
    }>('/api/admin/ai/overview', { auth: true }),

  updateAiAssistant: (
    slug: string,
    data: {
      name?: string;
      subtitle?: string;
      enabled?: boolean;
      voiceEnabled?: boolean;
      autoReplyEnabled?: boolean;
      autoReplyDirectives?: string;
      greeting?: string;
      systemPrompt?: string;
      suggestedPrompts?: string[];
    },
  ) =>
    request<unknown>(`/api/admin/ai/assistants/${slug}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),

  listAiKnowledge: () =>
    request<
      Array<{
        id: string;
        title: string;
        category: string;
        content: string;
        keywords: string;
        active: boolean;
        assistantSlug: string;
        divisionId: string | null;
        division?: { name: string } | null;
      }>
    >('/api/admin/ai/knowledge', { auth: true }),

  createAiKnowledge: (data: {
    title: string;
    category: 'FAQ' | 'POLICY' | 'CATALOG' | 'SAFETY';
    content: string;
    keywords?: string;
    assistantSlug: string;
  }) =>
    request<unknown>('/api/admin/ai/knowledge', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),

  deleteAiKnowledge: (id: string) =>
    request<void>(`/api/admin/ai/knowledge/${id}`, {
      method: 'DELETE',
      auth: true,
    }),

  listAiConversations: () =>
    request<
      Array<{
        id: string;
        assistantSlug: string;
        visitorName: string;
        visitorEmail: string;
        channel: string;
        handedOver: boolean;
        createdAt: string;
        division?: { name: string } | null;
        messages: Array<{
          id: string;
          role: string;
          content: string;
          viaVoice: boolean;
          unanswered: boolean;
          createdAt: string;
        }>;
      }>
    >('/api/admin/ai/conversations', { auth: true }),

  askAiCopilot: (data: {
    prompt?: string;
    audioBase64?: string;
    mimeType?: string;
  }) =>
    request<{ reply: string; transcript?: string; provider: string }>(
      '/api/admin/ai/copilot',
      {
        method: 'POST',
        auth: true,
        body: JSON.stringify(data),
      },
    ),

  synthesizeAiSpeech: (text: string) =>
    request<{ audioBase64: string | null; mimeType: string; provider: string }>(
      '/api/admin/ai/tts',
      {
        method: 'POST',
        auth: true,
        body: JSON.stringify({ text }),
      },
    ),

  sendTestEmail: (to?: string) =>
    request<{
      recipient: string;
      senderEmail: string;
      sent: boolean;
      provider: string;
      error?: string;
    }>('/api/admin/ai/test-email', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(to ? { to } : {}),
    }),

  // Digital Tech Hub Hardware & Electronics Storefront
  listStoreProducts: () =>
    request<TechProduct[]>('/api/admin/store/products', { auth: true }),

  createStoreProduct: (data: {
    name: string;
    category: TechProduct['category'];
    brand: string;
    modelNumber?: string;
    condition?: string;
    specsSummary?: string;
    description: string;
    imageUrl?: string;
    priceNgn?: number | null;
    showPrice?: boolean;
    stockStatus?: TechProduct['stockStatus'];
    warranty?: string;
    featured?: boolean;
    active?: boolean;
    sortOrder?: number;
  }) =>
    request<TechProduct>('/api/admin/store/products', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),

  updateStoreProduct: (
    id: string,
    data: Partial<{
      name: string;
      category: TechProduct['category'];
      brand: string;
      modelNumber: string;
      condition: string;
      specsSummary: string;
      description: string;
      imageUrl: string;
      priceNgn: number | null;
      showPrice: boolean;
      stockStatus: TechProduct['stockStatus'];
      warranty: string;
      featured: boolean;
      active: boolean;
      sortOrder: number;
    }>,
  ) =>
    request<TechProduct>(`/api/admin/store/products/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),

  updateStoreProductPrice: (
    id: string,
    data: {
      priceNgn: number | null;
      showPrice: boolean;
      stockStatus?: TechProduct['stockStatus'];
    },
  ) =>
    request<TechProduct>(`/api/admin/store/products/${id}/price`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(data),
    }),

  deleteStoreProduct: (id: string) =>
    request<void>(`/api/admin/store/products/${id}`, {
      method: 'DELETE',
      auth: true,
    }),

  listStoreOrders: () =>
    request<StoreOrderRecord[]>('/api/admin/store/orders', { auth: true }),

  updateStoreOrderStatus: (
    id: string,
    orderStatus: StoreOrderRecord['orderStatus'],
  ) =>
    request<StoreOrderRecord>(`/api/admin/store/orders/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ orderStatus }),
    }),
};
