import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Building2,
  Cpu,
  Menu,
  ShoppingCart,
  X,
} from 'lucide-react';
import { PARENT_SITE_URL } from '../lib/api';
import type { HubPath } from '../types';
import { ThemeToggle, type ThemeMode } from './ThemeToggle';

const NAV_ITEMS: { label: string; path: HubPath }[] = [
  { label: 'Home', path: '/' },
  { label: 'About Hub', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Devices & Store', path: '/store' },
  { label: 'Projects & Portfolio', path: '/projects' },
  { label: 'Opportunities', path: '/opportunities' },
  { label: 'Contact', path: '/contact' },
];

export function Layout({
  currentPath,
  theme,
  cartCount,
  onToggleTheme,
  onOpenCart,
  onNavigate,
  children,
}: {
  currentPath: HubPath;
  theme: ThemeMode;
  cartCount: number;
  onToggleTheme: () => void;
  onOpenCart: () => void;
  onNavigate: (path: HubPath, prefillSubject?: string) => void;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (path: HubPath, prefillSubject?: string) => {
    setMenuOpen(false);
    onNavigate(path, prefillSubject);
  };

  return (
    <div className="hub-shell">
      <div className="topline">
        <div className="container topline-inner">
          <span className="topline-badge">
            <Cpu size={13} /> A Division of MiztahRanking Enterprises Limited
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
            aria-label="MiztahRanking Digital Tech Hub Home"
          >
            <img
              src="/images/tech-hub-logo.jpg"
              alt="MiztahRanking Digital Tech Hub"
              className="brand-logo-img"
            />
            <span className="brand-copy">
              <b>MIZTAHRANKING</b>
              <small>DIGITAL TECH HUB</small>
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
              type="button"
              className="cart-nav-btn"
              onClick={onOpenCart}
              aria-label="Open device cart"
              title="Open cart"
            >
              <ShoppingCart size={16} />
              <span>Cart</span>
              {cartCount > 0 && <b className="cart-badge">{cartCount}</b>}
            </button>
            <button className="nav-cta" onClick={() => handleNav('/store')}>
              Shop Devices <ArrowRight size={15} />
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
                src="/images/tech-hub-logo.jpg"
                alt="MiztahRanking Digital Tech Hub Logo"
                className="footer-logo-banner"
              />
              <p>
                Technology, software engineering, web platforms, corporate
                printing, and verified smartphones, laptops &amp; electronics —
                a flagship division of{' '}
                <strong>MiztahRanking Enterprises Limited</strong>.
              </p>
            </div>

            <div className="footer-nav">
              <b>TECH HUB</b>
              <button onClick={() => handleNav('/about')}>About Hub</button>
              <button onClick={() => handleNav('/services')}>Services</button>
              <button onClick={() => handleNav('/store')}>
                Phones, Laptops &amp; Store
              </button>
              <button onClick={() => handleNav('/projects')}>
                Projects &amp; Portfolio
              </button>
              <button onClick={() => handleNav('/opportunities')}>
                Careers &amp; Opportunities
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
              <a href="mailto:miztahrankingdigitaltechhub@gmail.com">
                miztahrankingdigitaltechhub@gmail.com
              </a>
              <a href="tel:+2348165291943">+2348165291943</a>
              <span>Benue State, Nigeria</span>
            </div>

            <div className="footer-connect">
              <b>BUILD WITH US</b>
              <p>
                Need a custom web application, institutional portal or corporate
                print suite?
              </p>
              <button
                className="btn-aurora"
                onClick={() => handleNav('/contact', 'Project Proposal Request')}
              >
                Request a Quote <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} MiztahRanking Digital Tech Hub · A
              Division of MiztahRanking Enterprises Limited.
            </span>
            <div className="footer-bottom-right">
              <span>Innovating the Digital Future.</span>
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
      <div className="hero-grid-overlay" aria-hidden="true" />
      <div className="container page-hero-inner">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="section-kicker aurora-kicker">{kicker}</div>
          <h1>{title}</h1>
          {subtitle && <p className="page-hero-sub">{subtitle}</p>}
        </motion.div>
      </div>
    </section>
  );
}
