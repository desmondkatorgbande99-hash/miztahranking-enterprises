import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Layout } from './components/Layout';
import { MiztahAiWidget } from './components/MiztahAiWidget';
import type { ThemeMode } from './components/ThemeToggle';
import { AdminPage } from './pages/AdminPage';
import { HomePage } from './pages/HomePage';
import {
  AboutPage,
  BusinessesPage,
  ContactPage,
  NewsPage,
  OpportunitiesPage,
  ProjectsPage,
  ServicesPage,
} from './pages/PublicPages';
import { publicApi } from './lib/api';
import type {
  BusinessDivision,
  NewsPost,
  OpportunityItem,
  PagePath,
  ProjectItem,
  ServiceItem,
  SiteContentMap,
} from './types';

const VALID_PATHS = new Set<PagePath>([
  '/',
  '/about',
  '/businesses',
  '/services',
  '/projects',
  '/news',
  '/opportunities',
  '/contact',
  '/admin',
]);

function readPathFromLocation(): PagePath {
  const path = window.location.pathname as PagePath;
  return VALID_PATHS.has(path) ? path : '/';
}

const THEME_KEY = 'miztahranking_theme';

function getInitialTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function App() {
  const [currentPath, setCurrentPath] = useState<PagePath>(readPathFromLocation);
  const [prefillSubject, setPrefillSubject] = useState<string>('');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const [siteContent, setSiteContent] = useState<SiteContentMap>({});
  const [businesses, setBusinesses] = useState<BusinessDivision[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [news, setNews] = useState<NewsPost[]>([]);
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);

  const loadPublicData = useCallback(async () => {
    try {
      const [contentRes, bizRes, svcRes, prjRes, newsRes, oppRes] =
        await Promise.all([
          publicApi.getSiteContent(),
          publicApi.getBusinesses(),
          publicApi.getServices(),
          publicApi.getProjects(),
          publicApi.getNews(),
          publicApi.getOpportunities(),
        ]);
      setSiteContent(contentRes.map);
      setBusinesses(bizRes);
      setServices(svcRes);
      setProjects(prjRes);
      setNews(newsRes);
      setOpportunities(oppRes);
    } catch (err) {
      console.error('Failed to load public content:', err);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    const onPopState = () => setCurrentPath(readPathFromLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (path: PagePath, subjectHint?: string) => {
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
      {currentPath === '/admin' ? (
        <AdminPage
          theme={theme}
          onToggleTheme={toggleTheme}
          onExitAdmin={(target = '/') => navigate(target)}
          onDataChanged={loadPublicData}
        />
      ) : (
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
                  siteContent={siteContent}
                  businesses={businesses}
                  projects={projects}
                  news={news}
                  onNavigate={navigate}
                />
              )}
              {currentPath === '/about' && (
                <AboutPage siteContent={siteContent} onNavigate={navigate} />
              )}
              {currentPath === '/businesses' && (
                <BusinessesPage businesses={businesses} onNavigate={navigate} />
              )}
              {currentPath === '/services' && (
                <ServicesPage
                  services={services}
                  businesses={businesses}
                  onNavigate={navigate}
                />
              )}
              {currentPath === '/projects' && (
                <ProjectsPage projects={projects} onNavigate={navigate} />
              )}
              {currentPath === '/news' && <NewsPage news={news} />}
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
            assistantSlug="corporate"
            palette={{
              headerBg: '#0B1426',
              accent: '#3DF5A6',
              accentInk: '#0B1426',
              glow: 'rgba(61, 245, 166, 0.36)',
            }}
          />
        </Layout>
      )}
    </MotionConfig>
  );
}

export default App;
