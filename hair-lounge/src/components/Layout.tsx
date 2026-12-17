import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Building2,
  Crown,
  Menu,
  X,
} from 'lucide-react';
import { PARENT_SITE_URL } from '../lib/api';
import type { LoungePath } from '../types';
import { ThemeToggle, type ThemeMode } from './ThemeToggle';

const NAV_ITEMS: { label: string; path: LoungePath }[] = [
  { label: 'Home', path: '/' },
  { label: 'About Lounge', path: '/about' },
  { label: 'Services Menu', path: '/services' },
  { label: 'Style Experiences', path: '/experiences' },
  { label: 'Careers & Talent', path: '/opportunities' },
  { label: 'Booking & Contact', path: '/contact' },
];

export function Layout({
  currentPath,
  theme,
  onToggleTheme,
  onNavigate,
  children,
}: {
  currentPath: LoungePath;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (path: LoungePath, prefillSubject?: string) => void;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (path: LoungePath, prefillSubject?: string) => {
    setMenuOpen(false);
    onNavigate(path, prefillSubject);
  };

  return (
    <div className="lounge-shell">
      <div className="topline">
        <div className="container topline-inner">
          <span className="topline-badge">
            <Crown size={13} /> A Division of MiztahRanking Enterprises Limited ·
            Where Style Meets Confidence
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
            aria-label="MiztahRanking Hair & Beauty Lounge Home"
          >
            <img
              src="/images/lounge-logo.png"
              alt="MiztahRanking Hair & Beauty Lounge"
              className="brand-logo-img"
            />
            <span className="brand-copy">
              <b>MIZTAHRANKING</b>
              <small>HAIR &amp; BEAUTY LOUNGE</small>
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
              onClick={() => handleNav('/contact', 'Appointment Request')}
            >
              Book Appointment <ArrowRight size={15} />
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
                src="/images/lounge-logo.png"
                alt="MiztahRanking Hair & Beauty Lounge"
                className="footer-logo-banner"
              />
              <p>
                <em>Where Style Meets Confidence.</em> Bespoke women’s hair
                styling, precision men’s grooming and luxury scalp care — a
                division of{' '}
                <strong>MiztahRanking Enterprises Limited</strong>.
              </p>
            </div>

            <div className="footer-nav">
              <b>THE LOUNGE</b>
              <button onClick={() => handleNav('/about')}>About Lounge</button>
              <button onClick={() => handleNav('/services')}>
                Services Menu
              </button>
              <button onClick={() => handleNav('/experiences')}>
                Style Experiences
              </button>
              <button onClick={() => handleNav('/opportunities')}>
                Careers &amp; Talent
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
              <a href="mailto:miztahrankingbeautylounge@gmail.com">
                miztahrankingbeautylounge@gmail.com
              </a>
              <a href="tel:+2348165291943">+2348165291943</a>
              <span>Benue State, Nigeria</span>
            </div>

            <div className="footer-connect">
              <b>BOOK &amp; CONNECT</b>
              <p>
                Schedule your precision grooming, protective styling, bridal
                glam or stylist consultation with our concierge team.
              </p>
              <button
                className="btn-gold-lounge"
                onClick={() => handleNav('/contact', 'Appointment Booking')}
              >
                Book Appointment <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} MiztahRanking Hair &amp; Beauty
              Lounge · A Division of MiztahRanking Enterprises Limited.
            </span>
            <div className="footer-bottom-right">
              <span>Where Style Meets Confidence.</span>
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
          <div className="section-kicker gold-kicker">{kicker}</div>
          <h1>{title}</h1>
          {subtitle && <p className="page-hero-sub">{subtitle}</p>}
        </motion.div>
      </div>
    </section>
  );
}
