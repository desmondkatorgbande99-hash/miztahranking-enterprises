import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CartDrawer } from './components/CartDrawer';
import { Layout } from './components/Layout';
import { MiztahAiWidget } from './components/MiztahAiWidget';
import type { ThemeMode } from './components/ThemeToggle';
import { hubApi } from './lib/api';
import { HomePage } from './pages/HomePage';
import {
  AboutPage,
  ContactPage,
  OpportunitiesPage,
  ProjectsPage,
  ServicesPage,
} from './pages/HubPages';
import { StorePage } from './pages/StorePage';
import type {
  CartItem,
  DivisionInfo,
  HubPath,
  NewsPost,
  OpportunityItem,
  ProductCategory,
  ProjectItem,
  ServiceItem,
  SiteContentMap,
  TechProduct,
} from './types';

const VALID_PATHS = new Set<HubPath>([
  '/',
  '/about',
  '/services',
  '/store',
  '/projects',
  '/opportunities',
  '/contact',
]);

const THEME_KEY = 'miztahranking_theme';
const CART_KEY = 'miztahranking_hub_cart';

function readPath(): HubPath {
  const path = window.location.pathname as HubPath;
  return VALID_PATHS.has(path) ? path : '/';
}

function getInitialTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const [currentPath, setCurrentPath] = useState<HubPath>(readPath);
  const [prefillSubject, setPrefillSubject] = useState('');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const [storeCategory, setStoreCategory] = useState<'ALL' | ProductCategory>('ALL');
  const [storeBrand, setStoreBrand] = useState<string>('ALL');
  const [cart, setCart] = useState<CartItem[]>(readStoredCart);
  const [cartOpen, setCartOpen] = useState(false);

  const [division, setDivision] = useState<DivisionInfo | null>(null);
  const [siteContent, setSiteContent] = useState<SiteContentMap>({});
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [products, setProducts] = useState<TechProduct[]>([]);
  const [paystackEnabled, setPaystackEnabled] = useState(false);
  const [news, setNews] = useState<NewsPost[]>([]);
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const loadData = useCallback(async () => {
    try {
      const [divRes, contentRes, svcRes, prjRes, newsRes, oppRes, storeRes] =
        await Promise.all([
          hubApi.getDivision(),
          hubApi.getSiteContent(),
          hubApi.getServices(),
          hubApi.getProjects(),
          hubApi.getNews(),
          hubApi.getOpportunities(),
          hubApi.getStoreProducts().catch(() => ({ paystackEnabled: false, items: [] })),
        ]);
      setDivision(divRes);
      setSiteContent(contentRes.map);
      setServices(svcRes);
      setProjects(prjRes);
      setNews(newsRes);
      setOpportunities(oppRes);
      setProducts(storeRes.items);
      setPaystackEnabled(storeRes.paystackEnabled);
    } catch (err) {
      console.error('Failed to load Digital Tech Hub data:', err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const onPop = () => setCurrentPath(readPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (path: HubPath, subjectHint?: string) => {
    if (subjectHint !== undefined) {
      setPrefillSubject(subjectHint);
    } else if (path !== '/contact') {
      setPrefillSubject('');
    }
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openStoreCategory = (category: ProductCategory, brand?: string) => {
    setStoreCategory(category);
    setStoreBrand(brand || 'ALL');
    navigate('/store');
  };

  const addToCart = (product: TechProduct) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) =>
          c.product.id === product.id
            ? { product, quantity: c.quantity + 1 }
            : c,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.product.id === productId
            ? { ...c, quantity: c.quantity + delta }
            : c,
        )
        .filter((c) => c.quantity > 0),
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((c) => c.product.id !== productId));
  };

  const cartCount = cart.reduce((acc, c) => acc + c.quantity, 0);

  return (
    <MotionConfig reducedMotion="user">
      <Layout
        currentPath={currentPath}
        theme={theme}
        cartCount={cartCount}
        onToggleTheme={toggleTheme}
        onOpenCart={() => setCartOpen(true)}
        onNavigate={navigate}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {currentPath === '/' && (
              <HomePage
                services={services}
                projects={projects}
                products={products}
                news={news}
                onNavigate={navigate}
                onOpenStoreCategory={openStoreCategory}
              />
            )}
            {currentPath === '/about' && (
              <AboutPage
                division={division}
                siteContent={siteContent}
                onNavigate={navigate}
              />
            )}
            {currentPath === '/services' && (
              <ServicesPage services={services} onNavigate={navigate} />
            )}
            {currentPath === '/store' && (
              <StorePage
                products={products}
                initialCategory={storeCategory}
                initialBrand={storeBrand}
                onAddToCart={addToCart}
                onOpenCart={() => setCartOpen(true)}
                onNavigate={navigate}
              />
            )}
            {currentPath === '/projects' && (
              <ProjectsPage projects={projects} onNavigate={navigate} />
            )}
            {currentPath === '/opportunities' && (
              <OpportunitiesPage
                opportunities={opportunities}
                onNavigate={navigate}
              />
            )}
            {currentPath === '/contact' && (
              <ContactPage
                siteContent={siteContent}
                prefillSubject={prefillSubject}
              />
            )}
          </motion.div>
        </AnimatePresence>

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cart}
          paystackEnabled={paystackEnabled}
          onUpdateQty={updateCartQty}
          onRemove={removeFromCart}
          onClearCart={() => setCart([])}
        />

        <MiztahAiWidget
          assistantSlug="digital-tech-hub"
          palette={{
            headerBg: '#0B1426',
            accent: '#3DF5A6',
            accentInk: '#0B1426',
            glow: 'rgba(61, 245, 166, 0.38)',
          }}
        />
      </Layout>
    </MotionConfig>
  );
}

export default App;
