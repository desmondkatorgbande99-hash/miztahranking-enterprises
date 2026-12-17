import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  Building2,
  Globe2,
  Menu,
  X,
} from 'lucide-react';
import { ThemeToggle, type ThemeMode } from './ThemeToggle';
import type { PagePath } from '../types';

const NAV_ITEMS: { label: string; path: PagePath }[] = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Our Businesses', path: '/businesses' },
  { label: 'Our Services', path: '/services' },
  { label: 'Projects', path: '/projects' },
  { label: 'News & Updates', path: '/news' },
  { label: 'Opportunities', path: '/opportunities' },
  { label: 'Contact', path: '/contact' },
];

export function Layout({
  currentPath,
  theme,
  onToggleTheme,
  onNavigate,
  children,
}: {
  currentPath: PagePath;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (path: PagePath, prefillSubject?: string) => void;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (path: PagePath) => {
    setMenuOpen(false);
    onNavigate(path);
  };

  return (
    <div className="site-shell">
      <div className="topline">
        <div className="container topline-inner">
          <span>
            <Globe2 size={13} /> Building Businesses, Creating Opportunities
          </span>
          <span className="top-right">
            A Nigerian-owned diversified enterprise
          </span>
        </div>
      </div>

      <header className="header">
        <div className="container nav-wrap">
          <button
            className="brand"
            onClick={() => handleNav('/')}
            aria-label="MiztahRanking Enterprises Limited home"
          >
            <span className="brand-mark brand-logo-wrap">
              <img
                src="/images/parent-logo.jpg"
                alt="MiztahRanking Enterprises Limited"
                className="brand-logo-img"
              />
            </span>
            <span className="brand-copy">
              <b>MIZTAHRANKING</b>
              <small>ENTERPRISES LIMITED</small>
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
            <button className="nav-cta" onClick={() => handleNav('/contact')}>
              Get in touch <ArrowRight size={15} />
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
              <div className="brand footer-logo">
                <span className="brand-mark brand-logo-wrap">
                  <img
                    src="/images/parent-logo.jpg"
                    alt="MiztahRanking Enterprises Limited"
                    className="brand-logo-img"
                  />
                </span>
                <span className="brand-copy">
                  <b>MIZTAHRANKING</b>
                  <small>ENTERPRISES LIMITED</small>
                </span>
              </div>
              <p>
                Building Businesses, Creating Opportunities. A structured Nigerian
                enterprise developing value across technology, services and
                agribusiness.
              </p>
            </div>

            <div className="footer-nav">
              <b>ENTERPRISE</b>
              <button onClick={() => handleNav('/about')}>About Us</button>
              <button onClick={() => handleNav('/businesses')}>
                Our Businesses
              </button>
              <button onClick={() => handleNav('/services')}>Our Services</button>
              <button onClick={() => handleNav('/projects')}>Projects</button>
            </div>

            <div className="footer-nav">
              <b>ENGAGEMENT</b>
              <button onClick={() => handleNav('/news')}>News & Updates</button>
              <button onClick={() => handleNav('/opportunities')}>
                Opportunities
              </button>
              <button onClick={() => handleNav('/contact')}>Contact Us</button>
            </div>

            <div className="footer-connect">
              <b>LET'S CONNECT</b>
              <p>
                Interested in working with MiztahRanking Enterprises Limited or
                exploring strategic partnerships?
              </p>
              <a
                className="footer-email-link"
                href="mailto:miztahrankingenterprisesltd@gmail.com"
              >
                miztahrankingenterprisesltd@gmail.com
              </a>
              <button
                className="footer-contact"
                onClick={() => handleNav('/contact')}
              >
                Contact our team <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} MiztahRanking Enterprises Limited.
              All rights reserved.
            </span>
            <div className="footer-bottom-right">
              <span>Weaving opportunity into enterprise.</span>
              <button
                type="button"
                className="back-to-top-btn"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Back to top"
                title="Back to top"
              >
                <span>Back to top</span>
                <ArrowUp size={15} />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function InnerPage({
  kicker,
  title,
  subtitle,
  children,
}: {
  kicker: string;
  title: ReactNode;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="section-kicker gold-kicker">{kicker}</div>
            <h1>{title}</h1>
            {subtitle && <p className="page-hero-sub">{subtitle}</p>}
          </motion.div>
        </div>
      </section>
      <section className="page-content">
        <div className="container page-content-inner">{children}</div>
      </section>
    </>
  );
}
