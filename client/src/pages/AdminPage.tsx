import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  AudioWaveform,
  Bot,
  Building2,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  Handshake,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageCircle,
  Newspaper,
  Pencil,
  Plus,
  Reply,
  Send,
  ShoppingBag,
  Trash2,
  Users,
} from 'lucide-react';
import { AiControlCentrePanel } from '../components/AiControlCentrePanel';
import { TechStoreAdminPanel } from '../components/TechStoreAdminPanel';
import { StatusBadge } from '../components/Icons';
import { ThemeToggle, type ThemeMode } from '../components/ThemeToggle';
import { adminApi, getStoredToken, setStoredToken } from '../lib/api';
import type {
  AdminOverview,
  AdminRole,
  AdminUser,
  BusinessDivision,
  ContactInquiry,
  NewsPost,
  OpportunityItem,
  PagePath,
  ProjectItem,
  ServiceItem,
  SiteContentEntry,
} from '../types';

type AdminTab =
  | 'overview'
  | 'businesses'
  | 'services'
  | 'projects'
  | 'news'
  | 'opportunities'
  | 'tech-store'
  | 'content'
  | 'inquiries'
  | 'miztah-ai'
  | 'users'
  | 'security';

const NAV_TABS: {
  id: AdminTab;
  label: string;
  icon: typeof LayoutDashboard;
  superOnly?: boolean;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'businesses', label: 'Businesses', icon: Building2, superOnly: true },
  { id: 'services', label: 'Services', icon: Layers },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'news', label: 'News & Updates', icon: Newspaper },
  { id: 'opportunities', label: 'Opportunities', icon: Handshake },
  { id: 'tech-store', label: 'Tech Store & Prices', icon: ShoppingBag },
  { id: 'content', label: 'Site Content', icon: FileText, superOnly: true },
  { id: 'inquiries', label: 'Inquiries', icon: Mail },
  { id: 'miztah-ai', label: 'Concierge Control', icon: AudioWaveform },
  { id: 'users', label: 'Admin Users', icon: Users, superOnly: true },
  { id: 'security', label: 'Account Security', icon: KeyRound },
];

function PasswordInput({
  value,
  onChange,
  placeholder,
  required,
  minLength,
  autoComplete,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  autoComplete?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-field">
      <input
        type={visible ? 'text' : 'password'}
        required={required}
        minLength={minLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
      <button
        type="button"
        className="password-eye-btn"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

export function AdminPage({
  theme,
  onToggleTheme,
  onExitAdmin,
  onDataChanged,
}: {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onExitAdmin: (path?: PagePath) => void;
  onDataChanged: () => void;
}) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [businesses, setBusinesses] = useState<BusinessDivision[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [news, setNews] = useState<NewsPost[]>([]);
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContentEntry[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);

  const notify = (text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ text, type });
    window.setTimeout(() => setToast(null), 4000);
  };

  const loadAllAdminData = useCallback(async (userRole: AdminRole) => {
    const isSuper = userRole === 'SUPER_ADMIN';
    const [ov, biz, svc, prj, nws, opp, inq, cnt, usr] = await Promise.all([
      adminApi.overview(),
      adminApi.listBusinesses(),
      adminApi.listServices(),
      adminApi.listProjects(),
      adminApi.listNews(),
      adminApi.listOpportunities(),
      adminApi.listInquiries(),
      isSuper ? adminApi.listSiteContent() : Promise.resolve([]),
      isSuper ? adminApi.listUsers() : Promise.resolve([]),
    ]);
    setOverview(ov);
    setBusinesses(biz);
    setServices(svc);
    setProjects(prj);
    setNews(nws);
    setOpportunities(opp);
    setInquiries(inq);
    setSiteContent(cnt);
    setUsers(usr);
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    adminApi
      .me()
      .then(async (user) => {
        setAdmin(user);
        await loadAllAdminData(user.role);
      })
      .catch(() => {
        setStoredToken(null);
      })
      .finally(() => setCheckingAuth(false));
  }, [loadAllAdminData]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    try {
      const res = await adminApi.login(email, password);
      setStoredToken(res.token);
      setAdmin(res.admin);
      setPassword('');
      await loadAllAdminData(res.admin.role);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setStoredToken(null);
    setAdmin(null);
    setTab('overview');
  };

  const refreshAndSync = async (message: string) => {
    if (admin) {
      await loadAllAdminData(admin.role);
    }
    onDataChanged();
    notify(message, 'ok');
  };

  if (checkingAuth) {
    return (
      <div className="admin-login-shell">
        <div className="admin-login-card">
          <p>Verifying administrator session...</p>
        </div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="admin-login-shell">
        <div className="admin-login-card">
          <div className="admin-login-brand">
            <span className="brand-mark brand-logo-wrap">
              <img
                src="/images/parent-logo.jpg"
                alt="MiztahRanking Enterprises Limited"
                className="brand-logo-img"
              />
            </span>
            <div>
              <small>MIZTAHRANKING ENTERPRISES LIMITED</small>
              <h1>Admin Portal</h1>
            </div>
          </div>
          <p className="admin-login-sub">
            Sign in with your administrator credentials to manage divisions,
            services, projects, news, opportunities and client enquiries.
          </p>
          <form onSubmit={handleLogin} className="admin-form">
            <label>
              Administrator Email
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@miztahranking.com"
              />
            </label>
            <label>
              Password
              <PasswordInput
                required
                value={password}
                onChange={setPassword}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
            </label>
            {loginError && <div className="form-alert error">{loginError}</div>}
            <button
              className="btn-gold full-btn"
              type="submit"
              disabled={loggingIn}
            >
              {loggingIn ? 'Signing in...' : 'Sign in to Dashboard'}
            </button>
          </form>
          <div className="login-foot-actions">
            <button className="text-link" onClick={() => onExitAdmin('/')}>
              <ArrowLeft size={15} /> Return to public website
            </button>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
        </div>
      </div>
    );
  }

  const isSuperAdmin = admin.role === 'SUPER_ADMIN';
  const visibleTabs = NAV_TABS.filter((t) => isSuperAdmin || !t.superOnly);

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="brand-mark brand-logo-wrap">
            <img
              src="/images/parent-logo.jpg"
              alt="MiztahRanking Enterprises Limited"
              className="brand-logo-img"
            />
          </span>
          <div>
            <b>MIZTAHRANKING</b>
            <small>
              {isSuperAdmin
                ? 'CENTRAL CMS'
                : admin.division?.name.replace('MiztahRanking ', '') ||
                  'DIVISION CMS'}
            </small>
          </div>
        </div>

        <nav className="admin-nav">
          {visibleTabs.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={tab === item.id ? 'active' : ''}
                onClick={() => setTab(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {item.id === 'inquiries' &&
                  (overview?.counts.newInquiries || 0) > 0 && (
                    <em className="nav-count">
                      {overview?.counts.newInquiries}
                    </em>
                  )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-foot">
          <button className="sidebar-btn" onClick={() => onExitAdmin('/')}>
            <ArrowLeft size={15} /> View Public Site
          </button>
          <button className="sidebar-btn danger" onClick={handleLogout}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <small>
              {isSuperAdmin
                ? 'CENTRAL ENTERPRISE WORKSPACE'
                : `DIVISION SCOPE · ${admin.division?.name || 'UNASSIGNED'}`}
            </small>
            <h2>{visibleTabs.find((t) => t.id === tab)?.label}</h2>
          </div>
          <div className="admin-topbar-right">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <div className="admin-user-pill">
              <span>{admin.name}</span>
              <small>
                {admin.email} ·{' '}
                {isSuperAdmin ? 'Super Admin' : 'Division Manager'}
              </small>
            </div>
          </div>
        </header>

        {toast && (
          <div className={`admin-toast ${toast.type}`}>{toast.text}</div>
        )}

        <div className="admin-content">
          {tab === 'overview' && overview && (
            <OverviewPanel
              overview={overview}
              isSuperAdmin={isSuperAdmin}
              onNavigateTab={setTab}
            />
          )}
          {tab === 'businesses' && isSuperAdmin && (
            <BusinessesPanel
              items={businesses}
              onRefresh={refreshAndSync}
              onError={(msg) => notify(msg, 'err')}
            />
          )}
          {tab === 'services' && (
            <ServicesPanel
              items={services}
              businesses={businesses}
              isSuperAdmin={isSuperAdmin}
              defaultDivisionId={admin.divisionId}
              onRefresh={refreshAndSync}
              onError={(msg) => notify(msg, 'err')}
            />
          )}
          {tab === 'projects' && (
            <ProjectsPanel
              items={projects}
              businesses={businesses}
              isSuperAdmin={isSuperAdmin}
              defaultDivisionId={admin.divisionId}
              onRefresh={refreshAndSync}
              onError={(msg) => notify(msg, 'err')}
            />
          )}
          {tab === 'news' && (
            <NewsPanel
              items={news}
              businesses={businesses}
              isSuperAdmin={isSuperAdmin}
              defaultDivisionId={admin.divisionId}
              onRefresh={refreshAndSync}
              onError={(msg) => notify(msg, 'err')}
            />
          )}
          {tab === 'opportunities' && (
            <OpportunitiesPanel
              items={opportunities}
              businesses={businesses}
              isSuperAdmin={isSuperAdmin}
              defaultDivisionId={admin.divisionId}
              onRefresh={refreshAndSync}
              onError={(msg) => notify(msg, 'err')}
            />
          )}
          {tab === 'tech-store' && (
            <TechStoreAdminPanel
              businesses={businesses}
              onNotify={(msg, type) => notify(msg, type)}
            />
          )}
          {tab === 'content' && isSuperAdmin && (
            <SiteContentPanel
              items={siteContent}
              onRefresh={refreshAndSync}
              onError={(msg) => notify(msg, 'err')}
            />
          )}
          {tab === 'inquiries' && (
            <InquiriesPanel
              items={inquiries}
              onRefresh={refreshAndSync}
              onError={(msg) => notify(msg, 'err')}
            />
          )}
          {tab === 'miztah-ai' && (
            <AiControlCentrePanel
              isSuperAdmin={isSuperAdmin}
              onNotify={(msg, type) => notify(msg, type)}
            />
          )}
          {tab === 'users' && isSuperAdmin && (
            <UsersPanel
              items={users}
              businesses={businesses}
              currentAdminId={admin.id}
              onRefresh={refreshAndSync}
              onError={(msg) => notify(msg, 'err')}
            />
          )}
          {tab === 'security' && (
            <SecurityPanel onNotify={(msg, type) => notify(msg, type)} />
          )}
        </div>
      </div>
    </div>
  );
}

function OverviewPanel({
  overview,
  isSuperAdmin,
  onNavigateTab,
}: {
  overview: AdminOverview;
  isSuperAdmin: boolean;
  onNavigateTab: (t: AdminTab) => void;
}) {
  const stats: { label: string; value: number; tab: AdminTab }[] = [
    ...(isSuperAdmin
      ? [
          {
            label: 'Business Divisions',
            value: overview.counts.businesses,
            tab: 'businesses' as AdminTab,
          },
        ]
      : []),
    { label: 'Services Listed', value: overview.counts.services, tab: 'services' },
    { label: 'Projects Tracked', value: overview.counts.projects, tab: 'projects' },
    { label: 'Published News', value: overview.counts.publishedNews, tab: 'news' },
    {
      label: 'Opportunities',
      value: overview.counts.opportunities,
      tab: 'opportunities',
    },
    { label: 'New Inquiries', value: overview.counts.newInquiries, tab: 'inquiries' },
  ];

  return (
    <div className="admin-stack">
      <div className="stat-grid">
        {stats.map((s) => (
          <button
            key={s.label}
            className="stat-card"
            onClick={() => onNavigateTab(s.tab)}
          >
            <small>{s.label}</small>
            <strong>{s.value}</strong>
          </button>
        ))}
      </div>

      <div className="admin-card">
        <div className="admin-card-head">
          <h3>Recent Client Enquiries</h3>
          <button className="text-link" onClick={() => onNavigateTab('inquiries')}>
            Manage all ({overview.counts.inquiries})
          </button>
        </div>
        {overview.recentInquiries.length === 0 ? (
          <p className="muted-copy">No enquiries received yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>From</th>
                  <th>Subject</th>
                  <th>Division</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {overview.recentInquiries.map((inq) => (
                  <tr key={inq.id}>
                    <td>
                      <b>{inq.name}</b>
                      <small>{inq.email}</small>
                    </td>
                    <td>{inq.subject}</td>
                    <td>{inq.division?.name || 'Corporate'}</td>
                    <td>
                      <StatusBadge status={inq.status} />
                    </td>
                    <td>{new Date(inq.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function BusinessesPanel({
  items,
  onRefresh,
  onError,
}: {
  items: BusinessDivision[];
  onRefresh: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const emptyForm = {
    name: '',
    slug: '',
    sector: '',
    tagline: '',
    description: '',
    websiteUrl: '',
    status: 'ACTIVE' as BusinessDivision['status'],
    iconKey: 'building' as BusinessDivision['iconKey'],
    sortOrder: items.length + 1,
  };
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const startEdit = (item: BusinessDivision) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      slug: item.slug || '',
      sector: item.sector,
      tagline: item.tagline,
      description: item.description,
      websiteUrl: item.websiteUrl || '',
      status: 'ACTIVE' as BusinessDivision['status'],
      iconKey: item.iconKey,
      sortOrder: item.sortOrder,
    });
  };

  const reset = () => {
    setEditingId(null);
    setForm({ ...emptyForm, sortOrder: items.length + 1 });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await adminApi.updateBusiness(editingId, form);
        reset();
        await onRefresh('Business division updated.');
      } else {
        await adminApi.createBusiness(form);
        reset();
        await onRefresh('Business division added.');
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to save division');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await adminApi.deleteBusiness(id);
      if (editingId === id) reset();
      await onRefresh('Business division deleted.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="admin-two-col">
      <form className="admin-card admin-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit Business Division' : 'Add Business Division'}</h3>
        <label>
          Division Name *
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <div className="form-row-2">
          <label>
            URL Slug (optional)
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="digital-tech-hub"
            />
          </label>
          <label>
            Sector *
            <input
              required
              value={form.sector}
              onChange={(e) => setForm({ ...form, sector: e.target.value })}
            />
          </label>
        </div>
        <label>
          Tagline
          <input
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
          />
        </label>
        <label>
          Sub-Website URL (optional)
          <input
            type="url"
            value={form.websiteUrl}
            onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
            placeholder="https://miztahranking-digital.vercel.app"
          />
        </label>
        <div className="form-row-2">
          <label>
            Status
            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as BusinessDivision['status'],
                })
              }
            >
              <option value="ACTIVE">ACTIVE</option>
            </select>
          </label>
          <label>
            Icon
            <select
              value={form.iconKey}
              onChange={(e) =>
                setForm({
                  ...form,
                  iconKey: e.target.value as BusinessDivision['iconKey'],
                })
              }
            >
              <option value="code">Tech / Code</option>
              <option value="scissors">Hair &amp; Beauty Lounge / Scissors</option>
              <option value="sprout">Agro / Sprout</option>
              <option value="building">Enterprise Building</option>
              <option value="briefcase">Briefcase</option>
              <option value="globe">Globe</option>
            </select>
          </label>
        </div>
        <label>
          Display Order
          <input
            type="number"
            min={0}
            value={form.sortOrder}
            onChange={(e) =>
              setForm({ ...form, sortOrder: Number(e.target.value) })
            }
          />
        </label>
        <label>
          Description *
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        <div className="form-actions-row">
          <button className="btn-gold" type="submit" disabled={saving}>
            <Plus size={15} /> {editingId ? 'Update Division' : 'Add Division'}
          </button>
          {editingId && (
            <button type="button" className="btn-muted" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="admin-card">
        <h3>Existing Divisions ({items.length})</h3>
        <div className="admin-list">
          {items.map((item) => (
            <div className="admin-list-row" key={item.id}>
              <div>
                <div className="row-head">
                  <b>{item.name}</b>
                  <StatusBadge status={item.status} />
                </div>
                <small>
                  #{item.sortOrder} · {item.sector}
                  {item.slug ? ` · slug: ${item.slug}` : ''}
                </small>
                {item.websiteUrl && (
                  <small>Website: {item.websiteUrl}</small>
                )}
                <p>{item.description}</p>
              </div>
              <div className="row-actions">
                <button onClick={() => startEdit(item)} title="Edit">
                  <Pencil size={15} />
                </button>
                <button
                  className="danger"
                  onClick={() => handleDelete(item.id, item.name)}
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ServicesPanel({
  items,
  businesses,
  isSuperAdmin,
  defaultDivisionId,
  onRefresh,
  onError,
}: {
  items: ServiceItem[];
  businesses: BusinessDivision[];
  isSuperAdmin: boolean;
  defaultDivisionId: string | null;
  onRefresh: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const emptyForm = {
    title: '',
    category: '',
    description: '',
    status: 'ACTIVE' as ServiceItem['status'],
    sortOrder: items.length + 1,
    divisionId: defaultDivisionId || businesses[0]?.id || '',
  };
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const startEdit = (item: ServiceItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      category: item.category,
      description: item.description,
      status: 'ACTIVE' as ServiceItem['status'],
      sortOrder: item.sortOrder,
      divisionId: item.divisionId || '',
    });
  };

  const reset = () => {
    setEditingId(null);
    setForm({ ...emptyForm, sortOrder: items.length + 1 });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, divisionId: form.divisionId || null };
      if (editingId) {
        await adminApi.updateService(editingId, payload);
        reset();
        await onRefresh('Service updated.');
      } else {
        await adminApi.createService(payload);
        reset();
        await onRefresh('Service added.');
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to save service');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await adminApi.deleteService(id);
      if (editingId === id) reset();
      await onRefresh('Service deleted.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="admin-two-col">
      <form className="admin-card admin-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit Service' : 'Add Service'}</h3>
        <label>
          Service Title *
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </label>
        <label>
          Category *
          <input
            required
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          />
        </label>
        {isSuperAdmin && (
          <label>
            Business Division
            <select
              value={form.divisionId}
              onChange={(e) => setForm({ ...form, divisionId: e.target.value })}
            >
              <option value="">Unassigned / General</option>
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="form-row-2">
          <label>
            Status
            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as ServiceItem['status'],
                })
              }
            >
              <option value="ACTIVE">ACTIVE</option>
            </select>
          </label>
          <label>
            Sort Order
            <input
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) =>
                setForm({ ...form, sortOrder: Number(e.target.value) })
              }
            />
          </label>
        </div>
        <label>
          Description *
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        <div className="form-actions-row">
          <button className="btn-gold" type="submit" disabled={saving}>
            <Plus size={15} /> {editingId ? 'Update Service' : 'Add Service'}
          </button>
          {editingId && (
            <button type="button" className="btn-muted" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="admin-card">
        <h3>Services ({items.length})</h3>
        <div className="admin-list">
          {items.map((item) => (
            <div className="admin-list-row" key={item.id}>
              <div>
                <div className="row-head">
                  <b>{item.title}</b>
                  <StatusBadge status={item.status} />
                </div>
                <small>
                  {item.division?.name || 'General'} · {item.category}
                </small>
                <p>{item.description}</p>
              </div>
              <div className="row-actions">
                <button onClick={() => startEdit(item)} title="Edit">
                  <Pencil size={15} />
                </button>
                <button
                  className="danger"
                  onClick={() => handleDelete(item.id, item.title)}
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProjectsPanel({
  items,
  businesses,
  isSuperAdmin,
  defaultDivisionId,
  onRefresh,
  onError,
}: {
  items: ProjectItem[];
  businesses: BusinessDivision[];
  isSuperAdmin: boolean;
  defaultDivisionId: string | null;
  onRefresh: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const emptyForm = {
    title: '',
    sector: 'Digital Technology',
    location: 'Benue State, Nigeria',
    year: String(new Date().getFullYear()),
    description: '',
    status: 'ACTIVE' as ProjectItem['status'],
    featured: true,
    divisionId: defaultDivisionId || '',
  };
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const startEdit = (item: ProjectItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      sector: item.sector,
      location: item.location,
      year: item.year,
      description: item.description,
      status: 'ACTIVE' as ProjectItem['status'],
      featured: item.featured,
      divisionId: item.divisionId || '',
    });
  };

  const reset = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, divisionId: form.divisionId || null };
      if (editingId) {
        await adminApi.updateProject(editingId, payload);
        reset();
        await onRefresh('Project updated.');
      } else {
        await adminApi.createProject(payload);
        reset();
        await onRefresh('Project created.');
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to save project');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete project "${title}"?`)) return;
    try {
      await adminApi.deleteProject(id);
      if (editingId === id) reset();
      await onRefresh('Project deleted.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="admin-two-col">
      <form className="admin-card admin-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit Project' : 'Add Project'}</h3>
        <label>
          Project Title *
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </label>
        {isSuperAdmin && (
          <label>
            Business Division
            <select
              value={form.divisionId}
              onChange={(e) => setForm({ ...form, divisionId: e.target.value })}
            >
              <option value="">Corporate / All Divisions</option>
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="form-row-2">
          <label>
            Sector *
            <input
              required
              value={form.sector}
              onChange={(e) => setForm({ ...form, sector: e.target.value })}
            />
          </label>
          <label>
            Year *
            <input
              required
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
            />
          </label>
        </div>
        <div className="form-row-2">
          <label>
            Location *
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </label>
          <label>
            Status
            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as ProjectItem['status'],
                })
              }
            >
              <option value="ACTIVE">ACTIVE</option>
            </select>
          </label>
        </div>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
          />
          <span>Feature on homepage</span>
        </label>
        <label>
          Description *
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        <div className="form-actions-row">
          <button className="btn-gold" type="submit" disabled={saving}>
            <Plus size={15} /> {editingId ? 'Update Project' : 'Add Project'}
          </button>
          {editingId && (
            <button type="button" className="btn-muted" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="admin-card">
        <h3>Projects ({items.length})</h3>
        <div className="admin-list">
          {items.map((item) => (
            <div className="admin-list-row" key={item.id}>
              <div>
                <div className="row-head">
                  <b>{item.title}</b>
                  <StatusBadge status={item.status} />
                </div>
                <small>
                  {item.division?.name || 'Corporate'} · {item.sector} ·{' '}
                  {item.location} · {item.year}
                  {item.featured ? ' · Featured' : ''}
                </small>
                <p>{item.description}</p>
              </div>
              <div className="row-actions">
                <button onClick={() => startEdit(item)} title="Edit">
                  <Pencil size={15} />
                </button>
                <button
                  className="danger"
                  onClick={() => handleDelete(item.id, item.title)}
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function NewsPanel({
  items,
  businesses,
  isSuperAdmin,
  defaultDivisionId,
  onRefresh,
  onError,
}: {
  items: NewsPost[];
  businesses: BusinessDivision[];
  isSuperAdmin: boolean;
  defaultDivisionId: string | null;
  onRefresh: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const emptyForm = {
    title: '',
    slug: '',
    category: 'Corporate',
    excerpt: '',
    body: '',
    published: true,
    divisionId: defaultDivisionId || '',
  };
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const startEdit = (item: NewsPost) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      slug: item.slug,
      category: item.category,
      excerpt: item.excerpt,
      body: item.body,
      published: item.published,
      divisionId: item.divisionId || '',
    });
  };

  const reset = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, divisionId: form.divisionId || null };
      if (editingId) {
        await adminApi.updateNews(editingId, payload);
        reset();
        await onRefresh('News post updated.');
      } else {
        await adminApi.createNews(payload);
        reset();
        await onRefresh('News post created.');
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to save news post');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await adminApi.deleteNews(id);
      if (editingId === id) reset();
      await onRefresh('News post deleted.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="admin-two-col">
      <form className="admin-card admin-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit News / Update' : 'Create News / Update'}</h3>
        <label>
          Headline *
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </label>
        {isSuperAdmin && (
          <label>
            Business Division
            <select
              value={form.divisionId}
              onChange={(e) => setForm({ ...form, divisionId: e.target.value })}
            >
              <option value="">Corporate-Wide</option>
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="form-row-2">
          <label>
            Category *
            <input
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </label>
          <label>
            URL Slug (optional)
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="auto-generated-from-title"
            />
          </label>
        </div>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => setForm({ ...form, published: e.target.checked })}
          />
          <span>Published (visible on public website)</span>
        </label>
        <label>
          Summary Excerpt *
          <textarea
            required
            rows={2}
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          />
        </label>
        <label>
          Full Article Body *
          <textarea
            required
            rows={6}
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
          />
        </label>
        <div className="form-actions-row">
          <button className="btn-gold" type="submit" disabled={saving}>
            <Plus size={15} /> {editingId ? 'Update Post' : 'Publish / Save'}
          </button>
          {editingId && (
            <button type="button" className="btn-muted" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="admin-card">
        <h3>News & Updates ({items.length})</h3>
        <div className="admin-list">
          {items.map((item) => (
            <div className="admin-list-row" key={item.id}>
              <div>
                <div className="row-head">
                  <b>{item.title}</b>
                  <StatusBadge status={item.published ? 'ACTIVE' : 'NEW'} />
                </div>
                <small>
                  {item.division?.name || 'Corporate'} · {item.category} ·{' '}
                  {item.published ? 'Published' : 'Draft'} ·{' '}
                  {new Date(item.createdAt).toLocaleDateString()}
                </small>
                <p>{item.excerpt}</p>
              </div>
              <div className="row-actions">
                <button onClick={() => startEdit(item)} title="Edit">
                  <Pencil size={15} />
                </button>
                <button
                  className="danger"
                  onClick={() => handleDelete(item.id, item.title)}
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OpportunitiesPanel({
  items,
  businesses,
  isSuperAdmin,
  defaultDivisionId,
  onRefresh,
  onError,
}: {
  items: OpportunityItem[];
  businesses: BusinessDivision[];
  isSuperAdmin: boolean;
  defaultDivisionId: string | null;
  onRefresh: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const emptyForm = {
    title: '',
    category: 'Strategic Partnership',
    summary: '',
    details: '',
    status: 'ACTIVE' as OpportunityItem['status'],
    sortOrder: items.length + 1,
    divisionId: defaultDivisionId || '',
  };
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const startEdit = (item: OpportunityItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      category: item.category,
      summary: item.summary,
      details: item.details,
      status: 'ACTIVE' as OpportunityItem['status'],
      sortOrder: item.sortOrder,
      divisionId: item.divisionId || '',
    });
  };

  const reset = () => {
    setEditingId(null);
    setForm({ ...emptyForm, sortOrder: items.length + 1 });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, divisionId: form.divisionId || null };
      if (editingId) {
        await adminApi.updateOpportunity(editingId, payload);
        reset();
        await onRefresh('Opportunity updated.');
      } else {
        await adminApi.createOpportunity(payload);
        reset();
        await onRefresh('Opportunity created.');
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to save opportunity');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await adminApi.deleteOpportunity(id);
      if (editingId === id) reset();
      await onRefresh('Opportunity deleted.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="admin-two-col">
      <form className="admin-card admin-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit Opportunity' : 'Add Opportunity'}</h3>
        <label>
          Title *
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </label>
        {isSuperAdmin && (
          <label>
            Business Division
            <select
              value={form.divisionId}
              onChange={(e) => setForm({ ...form, divisionId: e.target.value })}
            >
              <option value="">Corporate / All Divisions</option>
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="form-row-2">
          <label>
            Category *
            <input
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </label>
          <label>
            Status
            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as OpportunityItem['status'],
                })
              }
            >
              <option value="ACTIVE">ACTIVE</option>
            </select>
          </label>
        </div>
        <label>
          Sort Order
          <input
            type="number"
            min={0}
            value={form.sortOrder}
            onChange={(e) =>
              setForm({ ...form, sortOrder: Number(e.target.value) })
            }
          />
        </label>
        <label>
          Summary *
          <textarea
            required
            rows={3}
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
          />
        </label>
        <label>
          Full Details *
          <textarea
            required
            rows={4}
            value={form.details}
            onChange={(e) => setForm({ ...form, details: e.target.value })}
          />
        </label>
        <div className="form-actions-row">
          <button className="btn-gold" type="submit" disabled={saving}>
            <Plus size={15} /> {editingId ? 'Update' : 'Add Opportunity'}
          </button>
          {editingId && (
            <button type="button" className="btn-muted" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="admin-card">
        <h3>Opportunities ({items.length})</h3>
        <div className="admin-list">
          {items.map((item) => (
            <div className="admin-list-row" key={item.id}>
              <div>
                <div className="row-head">
                  <b>{item.title}</b>
                  <StatusBadge status={item.status} />
                </div>
                <small>
                  {item.division?.name || 'Corporate'} · {item.category}
                </small>
                <p>{item.summary}</p>
              </div>
              <div className="row-actions">
                <button onClick={() => startEdit(item)} title="Edit">
                  <Pencil size={15} />
                </button>
                <button
                  className="danger"
                  onClick={() => handleDelete(item.id, item.title)}
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SiteContentPanel({
  items,
  onRefresh,
  onError,
}: {
  items: SiteContentEntry[];
  onRefresh: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const [drafts, setDrafts] = useState<
    Record<string, { title: string; body: string }>
  >({});
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => {
    const map: Record<string, { title: string; body: string }> = {};
    for (const item of items) {
      map[item.key] = { title: item.title, body: item.body };
    }
    setDrafts(map);
  }, [items]);

  const handleSave = async (key: string) => {
    const draft = drafts[key];
    if (!draft) return;
    setSavingKey(key);
    try {
      await adminApi.updateSiteContent(key, draft);
      await onRefresh(`Updated "${draft.title}".`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="admin-stack">
      <div className="admin-card">
        <h3>Editable Corporate Copy & Contact Info</h3>
        <p className="muted-copy">
          Changes saved here immediately update the live public website without
          modifying code.
        </p>
        <div className="content-grid">
          {items.map((item) => {
            const draft = drafts[item.key] || {
              title: item.title,
              body: item.body,
            };
            return (
              <div className="content-box" key={item.key}>
                <div className="content-box-head">
                  <b>{draft.title}</b>
                  <code>{item.key}</code>
                </div>
                <textarea
                  rows={3}
                  value={draft.body}
                  onChange={(e) =>
                    setDrafts({
                      ...drafts,
                      [item.key]: { ...draft, body: e.target.value },
                    })
                  }
                />
                <button
                  className="btn-gold"
                  type="button"
                  disabled={savingKey === item.key}
                  onClick={() => handleSave(item.key)}
                >
                  {savingKey === item.key ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function InquiriesPanel({
  items,
  onRefresh,
  onError,
}: {
  items: ContactInquiry[];
  onRefresh: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const [filter, setFilter] = useState<string>('ALL');
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replyStatus, setReplyStatus] =
    useState<ContactInquiry['status']>('RESOLVED');
  const [sendingReply, setSendingReply] = useState(false);

  const filtered =
    filter === 'ALL' ? items : items.filter((i) => i.status === filter);

  const toWhatsAppUrl = (phone: string, inq: ContactInquiry) => {
    const digits = phone.replace(/[^\d]/g, '');
    if (!digits) return '';
    const normalized = digits.startsWith('0') ? `234${digits.slice(1)}` : digits;
    const text = encodeURIComponent(
      `Hello ${inq.name}, thank you for contacting ${inq.division?.name || 'MiztahRanking Enterprises Limited'} (Ref: ${inq.referenceCode || inq.id.slice(0, 8)}). Regarding "${inq.subject}": `,
    );
    return `https://wa.me/${normalized}?text=${text}`;
  };

  const openReplyComposer = (inq: ContactInquiry) => {
    if (activeReplyId === inq.id) {
      setActiveReplyId(null);
      return;
    }
    const ref = inq.referenceCode || inq.id.slice(0, 8).toUpperCase();
    setActiveReplyId(inq.id);
    setReplySubject(`Re: ${inq.subject} [${ref}]`);
    setReplyBody(inq.aiDraftReply || `Dear ${inq.name},\n\nThank you for reaching out to ${inq.division?.name || 'MiztahRanking Enterprises Limited'}.\n\n`);
    setReplyStatus('RESOLVED');
  };

  const submitReply = async (e: FormEvent, inquiryId: string) => {
    e.preventDefault();
    setSendingReply(true);
    try {
      const res = await adminApi.replyToInquiry(inquiryId, {
        subject: replySubject,
        body: replyBody,
        status: replyStatus,
      });
      setActiveReplyId(null);
      setReplyBody('');
      await onRefresh(
        res.mailResult.sent
          ? `Reply emailed to customer (${res.mailResult.provider}) and saved.`
          : 'Reply saved in portal & status tracker (configure BREVO_API_KEY or SMTP on Render for automatic email delivery).',
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to send reply');
    } finally {
      setSendingReply(false);
    }
  };

  const changeStatus = async (
    id: string,
    status: ContactInquiry['status'],
  ) => {
    try {
      await adminApi.updateInquiryStatus(id, status);
      await onRefresh('Inquiry status updated.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this enquiry record?')) return;
    try {
      await adminApi.deleteInquiry(id);
      await onRefresh('Inquiry deleted.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="admin-card">
      <div className="admin-card-head">
        <h3>Client Enquiries ({items.length})</h3>
        <div className="filter-bar compact">
          {['ALL', 'NEW', 'IN_PROGRESS', 'RESOLVED'].map((st) => (
            <button
              key={st}
              className={filter === st ? 'filter-pill active' : 'filter-pill'}
              onClick={() => setFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="muted-copy">No inquiries in this view.</p>
      ) : (
        <div className="admin-list">
          {filtered.map((inq) => {
            const waUrl = inq.phone ? toWhatsAppUrl(inq.phone, inq) : '';
            const refCode = inq.referenceCode || inq.id.slice(0, 8).toUpperCase();
            return (
              <div className="admin-list-row inquiry-card-full" key={inq.id}>
                <div className="inquiry-card-top">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="row-head inquiry-meta-badges">
                      <span className="status-badge badge-gold">{refCode}</span>
                      <b>{inq.subject}</b>
                      <StatusBadge status={inq.status} />
                      {inq.aiHandled && (
                        <span className="status-badge badge-success">
                          <Bot size={12} style={{ marginRight: 4 }} />
                          AI Auto-Replied
                        </span>
                      )}
                    </div>
                    <small>
                      {inq.division?.name || 'Corporate'} · From: {inq.name} (
                      {inq.email})
                      {inq.phone ? ` · ${inq.phone}` : ''}
                      {inq.company ? ` · ${inq.company}` : ''} ·{' '}
                      {new Date(inq.createdAt).toLocaleString()}
                    </small>
                    <p>{inq.message}</p>
                    {inq.aiNote && (
                      <div className="inquiry-ai-note">
                        <b>MiztahAI Triage:</b> {inq.aiNote}
                      </div>
                    )}
                  </div>

                  <div className="inquiry-controls">
                    <button
                      type="button"
                      className="btn-gold"
                      style={{ padding: '7px 12px', fontSize: 12 }}
                      onClick={() => openReplyComposer(inq)}
                    >
                      <Reply size={14} />{' '}
                      {activeReplyId === inq.id ? 'Close' : 'Reply'}
                    </button>
                    <a
                      className="filter-pill"
                      href={`mailto:${inq.email}?subject=${encodeURIComponent(`Re: ${inq.subject} [${refCode}]`)}`}
                      title="Open in Email App"
                    >
                      <Mail size={14} /> Email
                    </a>
                    {waUrl && (
                      <a
                        className="filter-pill"
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Reply on WhatsApp"
                      >
                        <MessageCircle size={14} /> WhatsApp
                      </a>
                    )}
                    <select
                      value={inq.status}
                      onChange={(e) =>
                        changeStatus(
                          inq.id,
                          e.target.value as ContactInquiry['status'],
                        )
                      }
                    >
                      <option value="NEW">NEW</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                    </select>
                    <button
                      className="danger"
                      onClick={() => handleDelete(inq.id)}
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {inq.replies && inq.replies.length > 0 && (
                  <div className="inquiry-replies-thread">
                    {inq.replies.map((r) => (
                      <div className="inquiry-reply-bubble" key={r.id}>
                        <div className="row-head">
                          <b>
                            {r.senderType === 'AI_AUTO' ? 'MiztahAI Auto-Responder' : r.senderName}
                          </b>
                          <span className="status-badge badge-muted">
                            Email: {r.deliveryStatus || 'SENT'}
                          </span>
                          <small>{new Date(r.createdAt).toLocaleString()}</small>
                        </div>
                        <p>{r.body}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activeReplyId === inq.id && (
                  <form
                    className="admin-form inquiry-reply-form"
                    onSubmit={(e) => void submitReply(e, inq.id)}
                  >
                    <div className="admin-card-head" style={{ marginBottom: 6 }}>
                      <b>Official Reply to {inq.email}</b>
                      {inq.aiDraftReply && (
                        <button
                          type="button"
                          className="filter-pill"
                          onClick={() => setReplyBody(inq.aiDraftReply || '')}
                        >
                          Use AI Draft
                        </button>
                      )}
                    </div>
                    <div className="form-grid-2">
                      <label>
                        Email Subject
                        <input
                          value={replySubject}
                          onChange={(e) => setReplySubject(e.target.value)}
                          required
                        />
                      </label>
                      <label>
                        Set Inquiry Status After Reply
                        <select
                          value={replyStatus}
                          onChange={(e) =>
                            setReplyStatus(e.target.value as ContactInquiry['status'])
                          }
                        >
                          <option value="IN_PROGRESS">IN_PROGRESS</option>
                          <option value="RESOLVED">RESOLVED</option>
                          <option value="NEW">NEW</option>
                        </select>
                      </label>
                    </div>
                    <label>
                      Reply Message *
                      <textarea
                        rows={4}
                        required
                        value={replyBody}
                        onChange={(e) => setReplyBody(e.target.value)}
                        placeholder="Write your response to the client..."
                      />
                    </label>
                    <div className="form-actions-row">
                      <button
                        className="btn-gold"
                        type="submit"
                        disabled={sendingReply}
                      >
                        <Send size={14} />{' '}
                        {sendingReply ? 'Sending...' : 'Send Official Reply'}
                      </button>
                      <button
                        type="button"
                        className="filter-pill"
                        onClick={() => setActiveReplyId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function UsersPanel({
  items,
  businesses,
  currentAdminId,
  onRefresh,
  onError,
}: {
  items: AdminUser[];
  businesses: BusinessDivision[];
  currentAdminId: string;
  onRefresh: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const emptyForm = {
    name: '',
    email: '',
    password: '',
    role: 'DIVISION_MANAGER' as AdminRole,
    divisionId: businesses[0]?.id || '',
  };
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const startEdit = (user: AdminUser) => {
    setEditingId(user.id);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      divisionId: user.divisionId || businesses[0]?.id || '',
    });
  };

  const reset = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await adminApi.updateUser(editingId, {
          name: form.name,
          role: form.role,
          divisionId:
            form.role === 'DIVISION_MANAGER' ? form.divisionId || null : null,
          ...(form.password ? { password: form.password } : {}),
        });
        reset();
        await onRefresh('Administrator account updated.');
      } else {
        await adminApi.createUser({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
          divisionId:
            form.role === 'DIVISION_MANAGER' ? form.divisionId || null : null,
        });
        reset();
        await onRefresh('Administrator account created.');
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to save user');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Remove administrator "${name}"?`)) return;
    try {
      await adminApi.deleteUser(id);
      if (editingId === id) reset();
      await onRefresh('Administrator removed.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="admin-two-col">
      <form className="admin-card admin-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit Administrator' : 'Add Division Manager / Admin'}</h3>
        <label>
          Full Name *
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        {!editingId && (
          <label>
            Email Address *
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
        )}
        <label>
          {editingId ? 'Reset Password (leave blank to keep current)' : 'Initial Password *'}
          <PasswordInput
            required={!editingId}
            minLength={8}
            value={form.password}
            onChange={(val) => setForm({ ...form, password: val })}
            placeholder="Min 8 characters"
            autoComplete="new-password"
          />
        </label>
        <label>
          Access Role
          <select
            value={form.role}
            onChange={(e) =>
              setForm({ ...form, role: e.target.value as AdminRole })
            }
          >
            <option value="DIVISION_MANAGER">DIVISION_MANAGER</option>
            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
          </select>
        </label>
        {form.role === 'DIVISION_MANAGER' && (
          <label>
            Assigned Business Division *
            <select
              required
              value={form.divisionId}
              onChange={(e) => setForm({ ...form, divisionId: e.target.value })}
            >
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="form-actions-row">
          <button className="btn-gold" type="submit" disabled={saving}>
            <Plus size={15} /> {editingId ? 'Update Account' : 'Create Account'}
          </button>
          {editingId && (
            <button type="button" className="btn-muted" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="admin-card">
        <h3>Administrators & Managers ({items.length})</h3>
        <div className="admin-list">
          {items.map((u) => (
            <div className="admin-list-row" key={u.id}>
              <div>
                <div className="row-head">
                  <b>{u.name}</b>
                  <StatusBadge status="ACTIVE" />
                </div>
                <small>
                  {u.email} · {u.role}
                  {u.division ? ` · ${u.division.name}` : ' · All Divisions'}
                </small>
              </div>
              <div className="row-actions">
                <button onClick={() => startEdit(u)} title="Edit">
                  <Pencil size={15} />
                </button>
                {u.id !== currentAdminId && (
                  <button
                    className="danger"
                    onClick={() => handleDelete(u.id, u.name)}
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SecurityPanel({
  onNotify,
}: {
  onNotify: (msg: string, type: 'ok' | 'err') => void;
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      onNotify('New passwords do not match.', 'err');
      return;
    }
    setSaving(true);
    try {
      const res = await adminApi.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onNotify(res.message, 'ok');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Unable to update password',
        'err',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="admin-card admin-form narrow-card" onSubmit={handleSubmit}>
      <h3>Change Administrator Password</h3>
      <p className="muted-copy">
        Replace the temporary setup password with a strong private password.
      </p>
      <label>
        Current Password *
        <PasswordInput
          required
          value={currentPassword}
          onChange={setCurrentPassword}
          autoComplete="current-password"
        />
      </label>
      <label>
        New Password (min 8 characters) *
        <PasswordInput
          required
          minLength={8}
          value={newPassword}
          onChange={setNewPassword}
          autoComplete="new-password"
        />
      </label>
      <label>
        Confirm New Password *
        <PasswordInput
          required
          minLength={8}
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
        />
      </label>
      <button className="btn-gold" type="submit" disabled={saving}>
        {saving ? 'Updating...' : 'Update Password'}
      </button>
    </form>
  );
}
