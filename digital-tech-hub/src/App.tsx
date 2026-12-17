import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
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
import type {
  DivisionInfo,
  HubPath,
  NewsPost,
  OpportunityItem,
  ProjectItem,
  ServiceItem,
  SiteContentMap,
} from './types';

const VALID_PATHS = new Set<HubPath>([
  '/',
  '/about',
  '/services',
  '/projects',
  '/opportunities',
  '/contact',
]);

const THEME_KEY = 'miztahranking_theme';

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

export function App() {
  const [currentPath, setCurrentPath] = useState<HubPath>(readPath);
  const [prefillSubject, setPrefillSubject] = useState('');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const [division, setDivision] = useState<DivisionInfo | null>(null);
  const [siteContent, setSiteContent] = useState<SiteContentMap>({});
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [news, setNews] = useState<NewsPost[]>([]);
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
      const [divRes, contentRes, svcRes, prjRes, newsRes, oppRes] =
        await Promise.all([
          hubApi.getDivision(),
          hubApi.getSiteContent(),
          hubApi.getServices(),
          hubApi.getProjects(),
          hubApi.getNews(),
          hubApi.getOpportunities(),
        ]);
      setDivision(divRes);
      setSiteContent(contentRes.map);
      setServices(svcRes);
      setProjects(prjRes);
      setNews(newsRes);
      setOpportunities(oppRes);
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
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {currentPath === '/' && (
              <HomePage
                services={services}
                projects={projects}
                news={news}
                onNavigate={navigate}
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
