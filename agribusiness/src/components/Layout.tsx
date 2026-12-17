import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Building2,
  Menu,
  Sprout,
  X,
} from 'lucide-react';
import { PARENT_SITE_URL } from '../lib/api';
import type { AgriPath } from '../types';
import { ThemeToggle, type ThemeMode } from './ThemeToggle';

const NAV_ITEMS: { label: string; path: AgriPath }[] = [
  { label: 'Home', path: '/' },
  { label: 'About AgriBusiness', path: '/about' },
  { label: '7 Value-Chain Sectors', path: '/departments' },
  { label: 'Operations & Projects', path: '/projects' },
  { label: 'Partnerships', path: '/opportunities' },
  { label: 'Supply & Contact', path: '/contact' },
];

export function Layout({
  currentPath,
  theme,
  onToggleTheme,
  onNavigate,
  children,
}: {
  currentPath: AgriPath;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (path: AgriPath, prefillSubject?: string) => void;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (path: AgriPath, prefillSubject?: string) => {
    setMenuOpen(false);
    onNavigate(path, prefillSubject);
  };

  return (
    <div className="agri-shell">
      <div className="topline">
        <div className="container topline-inner">
          <span className="topline-badge">
            <Sprout size={13} /> A Division of MiztahRanking Enterprises Limited ·
            Where Agriculture Meets Opportunity
          </span>
          <a
            className="parent-link"
            href={PARENT_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit Parent Company <ArrowUpRight size={13} />
          </a>
        </div>
      </div>

      <header className="header">
        <div className="container nav-wrap">
          <button
            className="brand"
            onClick={() => handleNav('/')}
            aria-label="MiztahRanking AgriBusiness Home"
          >
            <img
              src="/images/agri-logo.jpg"
              alt="MiztahRanking AgriBusiness"
              className="brand-logo-img"
            />
            <span className="brand-copy">
              <b>MIZTAHRANKING</b>
              <small>AGRIBUSINESS</small>
            </span>
          </button>

          <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.path}
                className={currentPath === item.path ? 'active' : ''}
                onClick={() => handleNav(item.path)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              className="nav-cta"
              onClick={() => handleNav('/contact', 'AgriBusiness Supply & Partnership')}
            >
              Partner / Supply <ArrowRight size={15} />
            </button>
            <button
              className="mobile-toggle"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="footer">
        <div className="container">
          <div className="footer-main">
            <div className="footer-brand">
              <img
                src="/images/agri-logo.jpg"
                alt="MiztahRanking AgriBusiness Logo"
                className="footer-logo-banner"
              />
              <p>
                <em>Where Agriculture Meets Opportunity.</em> An integrated
                agricultural value-chain ecosystem spanning farming, livestock,
                inputs, machinery, produce, processing and advisory — a division
                of <strong>MiztahRanking Enterprises Limited</strong>.
              </p>
            </div>

            <div className="footer-nav">
              <b>VALUE CHAIN</b>
              <button onClick={() => handleNav('/about')}>
                About AgriBusiness
              </button>
              <button onClick={() => handleNav('/departments')}>
                7 Sectors &amp; Departments
              </button>
              <button onClick={() => handleNav('/projects')}>
                Operations &amp; Projects
              </button>
              <button onClick={() => handleNav('/opportunities')}>
                Contract Farming &amp; Supply
              </button>
            </div>

            <div className="footer-nav">
              <b>ECOSYSTEM</b>
              <a
                href={PARENT_SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-ext-link"
              >
                <Building2 size={13} /> MiztahRanking Enterprises
              </a>
              <a href="mailto:miztahrankingagribusiness@gmail.com">
                miztahrankingagribusiness@gmail.com
              </a>
              <a href="tel:+2348165291943">+2348165291943</a>
              <span>Benue State, Nigeria</span>
            </div>

            <div className="footer-connect">
              <b>BULK &amp; PARTNERSHIPS</b>
              <p>
                Connect with our agribusiness desk for bulk produce, farm
                inputs, mechanization or outgrower collaborations.
              </p>
              <button
                className="btn-harvest"
                onClick={() =>
                  handleNav('/contact', 'AgriBusiness Bulk / Partner Enquiry')
                }
              >
                Send Enquiry <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} MiztahRanking AgriBusiness · A
              Division of MiztahRanking Enterprises Limited.
            </span>
            <div className="footer-bottom-right">
              <span>Where Agriculture Meets Opportunity.</span>
              <button
                type="button"
                className="back-to-top-btn"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Back to top"
                title="Back to top"
              >
                <span>Back to top</span>
                <ArrowUp size={14} />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function PageHero({
  kicker,
  title,
  subtitle,
}: {
  kicker: string;
  title: ReactNode;
  subtitle?: string;
}) {
  return (
    <section className="page-hero">
      <div className="page-hero-glow" aria-hidden="true" />
      <div className="container page-hero-inner">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="section-kicker harvest-kicker">{kicker}</div>
          <h1>{title}</h1>
          {subtitle && <p className="page-hero-sub">{subtitle}</p>}
        </motion.div>
      </div>
    </section>
  );
}
