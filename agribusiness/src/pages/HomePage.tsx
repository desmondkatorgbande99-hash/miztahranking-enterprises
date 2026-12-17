import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FolderKanban,
  Handshake,
  MapPin,
  ShieldAlert,
  Sprout,
} from 'lucide-react';
import { DeptIcon } from '../components/DeptIcon';
import { HarvestFieldCanvas } from '../components/HarvestFieldCanvas';
import {
  AnimatedCounter,
  HarvestCard,
  Reveal,
  StaggerGrid,
  heroVariants,
} from '../components/MotionAgri';
import { AGRI_DEPARTMENTS } from '../data/departments';
import { PARENT_SITE_URL } from '../lib/api';
import type { AgriPath, ProjectItem, ServiceItem } from '../types';

const AGRI_TICKER = [
  'Where Agriculture Meets Opportunity',
  'Poultry & Livestock Production',
  'Agro-Chemicals, Fertilizers & Seeds',
  'Farm Machinery, Implements & Irrigation',
  'Grains, Rice, Maize, Cassava & Yam',
  'Commercial & Greenhouse Farming',
  'Agro-Processing, Milling & Bulk Distribution',
  'Soil Testing, Consultancy & Mechanization',
];

export function HomePage({
  services,
  projects,
  onNavigate,
}: {
  services: ServiceItem[];
  projects: ProjectItem[];
  onNavigate: (path: AgriPath, prefillSubject?: string) => void;
}) {
  const [activeDeptId, setActiveDeptId] = useState(AGRI_DEPARTMENTS[0].id);
  const currentDept =
    AGRI_DEPARTMENTS.find((d) => d.id === activeDeptId) || AGRI_DEPARTMENTS[0];

  return (
    <>
      {/* Harvest Hero */}
      <section className="agri-hero">
        <HarvestFieldCanvas />
        <div className="agri-hero-vignette" aria-hidden="true" />

        <div className="container agri-hero-grid">
          <div className="agri-hero-copy">
            <motion.div
              className="harvest-pill"
              variants={heroVariants}
              custom={0}
              initial="hidden"
              animate="visible"
            >
              <Sprout size={14} />
              MIZTAHRANKING AGRIBUSINESS · FULL VALUE-CHAIN ECOSYSTEM
            </motion.div>

            <motion.h1
              variants={heroVariants}
              custom={0.08}
              initial="hidden"
              animate="visible"
            >
              Where agriculture
              <br />
              <em className="harvest-shimmer">meets opportunity.</em>
            </motion.h1>

            <motion.p
              className="hero-lead"
              variants={heroVariants}
              custom={0.16}
              initial="hidden"
              animate="visible"
            >
              Building a complete Nigerian agricultural business ecosystem across
              poultry &amp; livestock, agro-inputs, farm machinery, produce
              supply, commercial farming, agro-processing and advisory — backed by{' '}
              <strong>MiztahRanking Enterprises Limited</strong>.
            </motion.p>

            <motion.div
              className="hero-actions"
              variants={heroVariants}
              custom={0.24}
              initial="hidden"
              animate="visible"
            >
              <button
                className="btn-harvest"
                onClick={() => onNavigate('/departments')}
              >
                Explore All 7 Sectors <ArrowRight size={16} />
              </button>
              <button
                className="btn-outline"
                onClick={() =>
                  onNavigate('/contact', 'AgriBusiness Bulk & Partner Enquiry')
                }
              >
                Partner or Request Supply
              </button>
            </motion.div>
          </div>

          <motion.div
            className="agri-crest-card"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="crest-frame">
              <img
                src="/images/agri-logo.jpg"
                alt="MiztahRanking AgriBusiness — Where Agriculture Meets Opportunity"
              />
            </div>
            <div className="crest-meta">
              <div>
                <small>AGRICULTURAL VALUE CHAIN</small>
                <b>7 Integrated Operating Departments</b>
              </div>
              <button
                className="crest-btn"
                onClick={() => onNavigate('/departments')}
              >
                View All <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Scrolling Value Chain Ticker */}
      <div className="ticker-band" aria-hidden="true">
        <div className="ticker-track">
          {[...AGRI_TICKER, ...AGRI_TICKER].map((item, idx) => (
            <span key={idx} className="ticker-item">
              <i /> {item}
            </span>
          ))}
        </div>
      </div>

      {/* Animated Ecosystem Metrics */}
      <section className="metrics-band">
        <div className="container metrics-grid">
          <div>
            <strong>
              <AnimatedCounter target={7} />
            </strong>
            <span>Agricultural Sectors</span>
          </div>
          <div>
            <strong>
              <AnimatedCounter target={services.length || 7} />
            </strong>
            <span>Registered Service Lines</span>
          </div>
          <div>
            <strong>
              <AnimatedCounter target={100} suffix="%" />
            </strong>
            <span>Farm-to-Market Focus</span>
          </div>
          <div>
            <strong>Benue</strong>
            <span>Food Basket Hub, Nigeria</span>
          </div>
        </div>
      </section>

      {/* Interactive 7-Department Value Chain Explorer */}
      <section className="section-surface">
        <div className="container">
          <Reveal className="section-heading">
            <div>
              <div className="section-kicker">INTEGRATED ECOSYSTEM</div>
              <h2>
                Seven pillars across <em>the value chain.</em>
              </h2>
            </div>
            <button
              className="text-link"
              onClick={() => onNavigate('/departments')}
            >
              View full sector matrix <ArrowRight size={15} />
            </button>
          </Reveal>

          <div className="dept-tabs">
            {AGRI_DEPARTMENTS.map((dept) => (
              <button
                key={dept.id}
                className={
                  activeDeptId === dept.id ? 'dept-tab active' : 'dept-tab'
                }
                onClick={() => setActiveDeptId(dept.id)}
              >
                <span>{dept.num}</span> {dept.shortTitle}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentDept.id}
              className="dept-panel"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <div className="dept-panel-top">
                  <span className="card-icon">
                    <DeptIcon iconKey={currentDept.iconKey} size={22} />
                  </span>
                  <div className="section-kicker">{currentDept.kicker}</div>
                </div>
                <h3>
                  {currentDept.num}. {currentDept.title}
                </h3>
                <p>{currentDept.summary}</p>
                {currentDept.complianceNote && (
                  <div className="compliance-box">
                    <ShieldAlert size={16} />
                    <span>{currentDept.complianceNote}</span>
                  </div>
                )}
                <button
                  className="btn-harvest"
                  onClick={() =>
                    onNavigate(
                      '/contact',
                      `AgriBusiness (${currentDept.title}) Enquiry`,
                    )
                  }
                >
                  Enquire About {currentDept.shortTitle} <ArrowRight size={15} />
                </button>
              </div>

              <div className="dept-visual-col">
                <div className="dept-photo-frame">
                  <img
                    src={currentDept.image}
                    alt={currentDept.imageAlt}
                  />
                </div>
                <ul className="dept-list">
                  {currentDept.items.map((line) => (
                    <li key={line}>
                      <CheckCircle2 size={16} />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* All 7 Sectors Overview Grid */}
      <section className="section-alt">
        <div className="container">
          <Reveal className="section-heading">
            <div>
              <div className="section-kicker">ALL AGRICULTURAL DEPARTMENTS</div>
              <h2>
                Built beyond <em>a single farm.</em>
              </h2>
            </div>
          </Reveal>

          <StaggerGrid className="cards-grid">
            {AGRI_DEPARTMENTS.map((dept) => (
              <HarvestCard
                key={dept.id}
                className="harvest-card-visual"
                onClick={() =>
                  onNavigate('/contact', `Enquiry: ${dept.title}`)
                }
              >
                <div className="card-thumb">
                  <img
                    src={dept.image}
                    alt={dept.imageAlt}
                    loading="lazy"
                  />
                  <span className="thumb-num">{dept.num}</span>
                </div>
                <div className="harvest-card-body">
                  <div className="card-top">
                    <span className="card-icon">
                      <DeptIcon iconKey={dept.iconKey} />
                    </span>
                    <div className="card-kicker">{dept.kicker}</div>
                  </div>
                  <h3>{dept.title}</h3>
                  <p>{dept.summary}</p>
                  <div className="card-foot">
                    <span>{dept.items.length} Core Capabilities</span>
                    <span className="link-inline">
                      Connect <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </HarvestCard>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Projects / Site Readiness */}
      {projects.length > 0 && (
        <section className="section-surface">
          <div className="container">
            <Reveal className="section-heading">
              <div>
                <div className="section-kicker">ROADMAP &amp; OPERATIONS</div>
                <h2>
                  AgriBusiness <em>initiatives.</em>
                </h2>
              </div>
              <button
                className="text-link"
                onClick={() => onNavigate('/projects')}
              >
                All operations <ArrowRight size={15} />
              </button>
            </Reveal>

            <StaggerGrid className="cards-grid">
              {projects.map((p) => (
                <HarvestCard
                  key={p.id}
                  onClick={() => onNavigate('/projects')}
                >
                  <div className="card-top">
                    <span className="card-icon">
                      <FolderKanban size={20} />
                    </span>
                    <span className="card-index">{p.year}</span>
                  </div>
                  <div className="card-kicker">{p.sector}</div>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <div className="card-foot">
                    <span className="meta-inline">
                      <MapPin size={13} /> {p.location}
                    </span>
                    <span className="link-inline">
                      Details <ArrowRight size={14} />
                    </span>
                  </div>
                </HarvestCard>
              ))}
            </StaggerGrid>
          </div>
        </section>
      )}

      {/* Parent Banner */}
      <section className="parent-banner">
        <Reveal className="container parent-banner-inner">
          <div>
            <div className="section-kicker harvest-kicker">
              A MIZTAHRANKING ENTERPRISES DIVISION
            </div>
            <h2>
              Cultivating value with <em>corporate discipline.</em>
            </h2>
            <p>
              MiztahRanking AgriBusiness combines Nigeria’s rich agricultural
              potential with structured operations, quality compliance and
              long-term partnerships under{' '}
              <strong>MiztahRanking Enterprises Limited</strong>.
            </p>
          </div>
          <div className="banner-actions">
            <button
              className="btn-harvest"
              onClick={() => onNavigate('/opportunities')}
            >
              <Handshake size={16} /> Contract Farming &amp; Supply
            </button>
            <a
              className="btn-outline"
              href={PARENT_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Parent Company <ArrowUpRight size={16} />
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
