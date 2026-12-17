import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Layout } from './components/Layout';
import { MiztahAiWidget } from './components/MiztahAiWidget';
import type { ThemeMode } from './components/ThemeToggle';
import { agriApi } from './lib/api';
import { HomePage } from './pages/HomePage';
import {
  AboutPage,
  ContactPage,
  DepartmentsPage,
  OpportunitiesPage,
  ProjectsPage,
} from './pages/AgriPages';
import type {
  AgriPath,
  DivisionInfo,
  OpportunityItem,
  ProjectItem,
  ServiceItem,
  SiteContentMap,
} from './types';

const VALID_PATHS = new Set<AgriPath>([
  '/',
  '/about',
  '/departments',
  '/projects',
  '/opportunities',
  '/contact',
]);

const THEME_KEY = 'miztahranking_agri_theme';

function readPath(): AgriPath {
  const path = window.location.pathname as AgriPath;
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
  const [currentPath, setCurrentPath] = useState<AgriPath>(readPath);
  const [prefillSubject, setPrefillSubject] = useState('');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const [division, setDivision] = useState<DivisionInfo | null>(null);
  const [siteContent, setSiteContent] = useState<SiteContentMap>({});
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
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
      const [divRes, contentRes, svcRes, prjRes, oppRes] = await Promise.all([
        agriApi.getDivision(),
        agriApi.getSiteContent(),
        agriApi.getServices(),
        agriApi.getProjects(),
        agriApi.getOpportunities(),
      ]);
      setDivision(divRes);
      setSiteContent(contentRes.map);
      setServices(svcRes);
      setProjects(prjRes);
      setOpportunities(oppRes);
    } catch (err) {
      console.error('Failed to load AgriBusiness data:', err);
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

  const navigate = (path: AgriPath, subjectHint?: string) => {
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
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {currentPath === '/' && (
              <HomePage
                services={services}
                projects={projects}
                onNavigate={navigate}
              />
            )}
            {currentPath === '/about' && (
              <AboutPage division={division} onNavigate={navigate} />
            )}
            {currentPath === '/departments' && (
              <DepartmentsPage services={services} onNavigate={navigate} />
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
          assistantSlug="agribusiness"
          palette={{
            headerBg: '#082411',
            accent: '#E5A922',
            accentInk: '#082411',
            glow: 'rgba(229, 169, 34, 0.38)',
          }}
        />
      </Layout>
    </MotionConfig>
  );
}

export default App;
