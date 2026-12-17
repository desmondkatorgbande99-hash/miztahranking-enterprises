import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Layout } from './components/Layout';
import { MiztahAiWidget } from './components/MiztahAiWidget';
import type { ThemeMode } from './components/ThemeToggle';
import { loungeApi } from './lib/api';
import { HomePage } from './pages/HomePage';
import {
  AboutPage,
  ContactPage,
  ExperiencesPage,
  OpportunitiesPage,
  ServicesPage,
} from './pages/LoungePages';
import type {
  DivisionInfo,
  LoungePath,
  OpportunityItem,
  ServiceItem,
  SiteContentMap,
} from './types';

const VALID_PATHS = new Set<LoungePath>([
  '/',
  '/about',
  '/services',
  '/experiences',
  '/opportunities',
  '/contact',
]);

const THEME_KEY = 'miztahranking_lounge_theme';

function readPath(): LoungePath {
  const path = window.location.pathname as LoungePath;
  return VALID_PATHS.has(path) ? path : '/';
}

function getInitialTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function App() {
  const [currentPath, setCurrentPath] = useState<LoungePath>(readPath);
  const [prefillSubject, setPrefillSubject] = useState('');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const [division, setDivision] = useState<DivisionInfo | null>(null);
  const [siteContent, setSiteContent] = useState<SiteContentMap>({});
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const loadData = useCallback(async () => {
    try {
      const [divRes, contentRes, svcRes, oppRes] = await Promise.all([
        loungeApi.getDivision(),
        loungeApi.getSiteContent(),
        loungeApi.getServices(),
        loungeApi.getOpportunities(),
      ]);
      setDivision(divRes);
      setSiteContent(contentRes.map);
      setServices(svcRes);
      setOpportunities(oppRes);
    } catch (err) {
      console.error('Failed to load Hair & Beauty Lounge data:', err);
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

  const navigate = (path: LoungePath, subjectHint?: string) => {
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

  return (
    <MotionConfig reducedMotion="user">
      <Layout
        currentPath={currentPath}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {currentPath === '/' && (
              <HomePage services={services} onNavigate={navigate} />
            )}
            {currentPath === '/about' && (
              <AboutPage division={division} onNavigate={navigate} />
            )}
            {currentPath === '/services' && (
              <ServicesPage services={services} onNavigate={navigate} />
            )}
            {currentPath === '/experiences' && (
              <ExperiencesPage onNavigate={navigate} />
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
        <MiztahAiWidget
          assistantSlug="hair-beauty-lounge"
          palette={{
            headerBg: '#0D0B09',
            accent: '#D8A648',
            accentInk: '#0D0B09',
            glow: 'rgba(216, 166, 72, 0.38)',
          }}
        />
      </Layout>
    </MotionConfig>
  );
}

export default App;
