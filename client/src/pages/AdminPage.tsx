import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Building2,
  FileText,
  FolderKanban,
  Handshake,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Newspaper,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { StatusBadge } from '../components/Icons';
import { ThemeToggle, type ThemeMode } from '../components/ThemeToggle';
import { adminApi, getStoredToken, setStoredToken } from '../lib/api';
import type {
  AdminOverview,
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
  | 'content'
  | 'inquiries'
  | 'security';

const NAV_TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'businesses', label: 'Businesses', icon: Building2 },
  { id: 'services', label: 'Services', icon: Layers },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'news', label: 'News & Updates', icon: Newspaper },
  { id: 'opportunities', label: 'Opportunities', icon: Handshake },
  { id: 'content', label: 'Site Content', icon: FileText },
  { id: 'inquiries', label: 'Inquiries', icon: Mail },
  { id: 'security', label: 'Account Security', icon: KeyRound },
];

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

  const notify = (text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ text, type });
    window.setTimeout(() => setToast(null), 4000);
  };

  const loadAllAdminData = useCallback(async () => {
    const [ov, biz, svc, prj, nws, opp, cnt, inq] = await Promise.all([
      adminApi.overview(),
      adminApi.listBusinesses(),
      adminApi.listServices(),
      adminApi.listProjects(),
      adminApi.listNews(),
      adminApi.listOpportunities(),
      adminApi.listSiteContent(),
      adminApi.listInquiries(),
    ]);
    setOverview(ov);
    setBusinesses(biz);
    setServices(svc);
    setProjects(prj);
    setNews(nws);
    setOpportunities(opp);
    setSiteContent(cnt);
    setInquiries(inq);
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
        await loadAllAdminData();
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
      await loadAllAdminData();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setStoredToken(null);
    setAdmin(null);
  };

  const refreshAndSync = async (message: string) => {
    await loadAllAdminData();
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
            <span className="brand-mark">
              <Building2 size={24} />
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
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </label>
            {loginError && <div className="form-alert error">{loginError}</div>}
            <button className="btn-gold full-btn" type="submit" disabled={loggingIn}>
              {loggingIn ? 'Signing in...' : 'Sign in to Dashboard'}
            </button>
          </form>
          <div className="login-foot-actions">
            <button
              className="text-link"
              onClick={() => onExitAdmin('/')}
            >
              <ArrowLeft size={15} /> Return to public website
            </button>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="brand-mark">
            <Building2 size={22} />
          </span>
          <div>
            <b>MIZTAHRANKING</b>
            <small>ADMIN CMS</small>
          </div>
        </div>

        <nav className="admin-nav">
          {NAV_TABS.map((item) => {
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
          <button
            className="sidebar-btn"
            onClick={() => onExitAdmin('/')}
          >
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
            <small>ADMINISTRATOR WORKSPACE</small>
            <h2>{NAV_TABS.find((t) => t.id === tab)?.label}</h2>
          </div>
          <div className="admin-topbar-right">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <div className="admin-user-pill">
              <span>{admin.name}</span>
              <small>{admin.email}</small>
            </div>
          </div>
        </header>

        {toast && (
          <div className={`admin-toast ${toast.type}`}>{toast.text}</div>
        )}

        <div className="admin-content">
          {tab === 'overview' && overview && (
            <OverviewPanel overview={overview} onNavigateTab={setTab} />
          )}
          {tab === 'businesses' && (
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
              onRefresh={refreshAndSync}
              onError={(msg) => notify(msg, 'err')}
            />
          )}
          {tab === 'projects' && (
            <ProjectsPanel
              items={projects}
              onRefresh={refreshAndSync}
              onError={(msg) => notify(msg, 'err')}
            />
          )}
          {tab === 'news' && (
            <NewsPanel
              items={news}
              onRefresh={refreshAndSync}
              onError={(msg) => notify(msg, 'err')}
            />
          )}
          {tab === 'opportunities' && (
            <OpportunitiesPanel
              items={opportunities}
              onRefresh={refreshAndSync}
              onError={(msg) => notify(msg, 'err')}
            />
          )}
          {tab === 'content' && (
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
          {tab === 'security' && (
            <SecurityPanel
              onNotify={(msg, type) => notify(msg, type)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function OverviewPanel({
  overview,
  onNavigateTab,
}: {
  overview: AdminOverview;
  onNavigateTab: (t: AdminTab) => void;
}) {
  const stats: { label: string; value: number; tab: AdminTab }[] = [
    { label: 'Business Divisions', value: overview.counts.businesses, tab: 'businesses' },
    { label: 'Services Listed', value: overview.counts.services, tab: 'services' },
    { label: 'Projects Tracked', value: overview.counts.projects, tab: 'projects' },
    { label: 'Published News', value: overview.counts.publishedNews, tab: 'news' },
    { label: 'Opportunities', value: overview.counts.opportunities, tab: 'opportunities' },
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
    sector: '',
    tagline: '',
    description: '',
    status: 'PLANNED' as BusinessDivision['status'],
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
      sector: item.sector,
      tagline: item.tagline,
      description: item.description,
      status: item.status,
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
        <label>
          Sector *
          <input
            required
            value={form.sector}
            onChange={(e) => setForm({ ...form, sector: e.target.value })}
          />
        </label>
        <label>
          Tagline
          <input
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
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
              <option value="PLANNED">PLANNED</option>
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
              <option value="scissors">Salon / Scissors</option>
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
                </small>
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
  onRefresh,
  onError,
}: {
  items: ServiceItem[];
  businesses: BusinessDivision[];
  onRefresh: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const emptyForm = {
    title: '',
    category: '',
    description: '',
    status: 'AVAILABLE' as ServiceItem['status'],
    sortOrder: items.length + 1,
    divisionId: businesses[0]?.id || '',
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
      status: item.status,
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
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="PLANNED">PLANNED</option>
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
  onRefresh,
  onError,
}: {
  items: ProjectItem[];
  onRefresh: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const emptyForm = {
    title: '',
    sector: 'Digital Technology',
    location: 'Nigeria',
    year: String(new Date().getFullYear()),
    description: '',
    status: 'ONGOING' as ProjectItem['status'],
    featured: true,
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
      status: item.status,
      featured: item.featured,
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
        await adminApi.updateProject(editingId, form);
        reset();
        await onRefresh('Project updated.');
      } else {
        await adminApi.createProject(form);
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
              <option value="ONGOING">ONGOING</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="PLANNED">PLANNED</option>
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
                  {item.sector} · {item.location} · {item.year}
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
  onRefresh,
  onError,
}: {
  items: NewsPost[];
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
        await adminApi.updateNews(editingId, form);
        reset();
        await onRefresh('News post updated.');
      } else {
        await adminApi.createNews(form);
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
                  <StatusBadge status={item.published ? 'ACTIVE' : 'PLANNED'} />
                </div>
                <small>
                  {item.category} · {item.published ? 'Published' : 'Draft'} ·{' '}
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
  onRefresh,
  onError,
}: {
  items: OpportunityItem[];
  onRefresh: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const emptyForm = {
    title: '',
    category: 'Strategic Partnership',
    summary: '',
    details: '',
    status: 'OPEN' as OpportunityItem['status'],
    sortOrder: items.length + 1,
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
      status: item.status,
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
        await adminApi.updateOpportunity(editingId, form);
        reset();
        await onRefresh('Opportunity updated.');
      } else {
        await adminApi.createOpportunity(form);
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
              <option value="OPEN">OPEN</option>
              <option value="UPCOMING">UPCOMING</option>
              <option value="CLOSED">CLOSED</option>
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
                <small>{item.category}</small>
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
  const filtered =
    filter === 'ALL' ? items : items.filter((i) => i.status === filter);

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
          {filtered.map((inq) => (
            <div className="admin-list-row inquiry-row" key={inq.id}>
              <div>
                <div className="row-head">
                  <b>{inq.subject}</b>
                  <StatusBadge status={inq.status} />
                </div>
                <small>
                  From: {inq.name} ({inq.email})
                  {inq.phone ? ` · ${inq.phone}` : ''}
                  {inq.company ? ` · ${inq.company}` : ''} ·{' '}
                  {new Date(inq.createdAt).toLocaleString()}
                </small>
                <p>{inq.message}</p>
              </div>
              <div className="inquiry-controls">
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
          ))}
        </div>
      )}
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
        <input
          type="password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
        />
      </label>
      <label>
        New Password (min 8 characters) *
        <input
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
      </label>
      <label>
        Confirm New Password *
        <input
          type="password"
          required
          minLength={8}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
      </label>
      <button className="btn-gold" type="submit" disabled={saving}>
        {saving ? 'Updating...' : 'Update Password'}
      </button>
    </form>
  );
}
