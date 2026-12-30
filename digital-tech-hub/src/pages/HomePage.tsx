import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Cpu,
  FolderGit2,
  Laptop,
  Layers,
  MonitorSmartphone,
  Printer,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Tv,
} from 'lucide-react';
import { PARENT_SITE_URL } from '../lib/api';
import type {
  HubPath,
  NewsPost,
  ProductCategory,
  ProjectItem,
  ServiceItem,
  TechProduct,
} from '../types';
import {
  AnimatedCounter,
  GlowCard,
  Reveal,
  StaggerGrid,
  heroVariants,
} from '../components/MotionTech';
import { TechCanvas } from '../components/TechCanvas';

const TECH_TICKER = [
  'Full-Stack Web Engineering',
  'Smartphones by Brand (Apple, Samsung, Pixel, Redmi, Tecno, Infinix)',
  'Laptops & Workstations (MacBook, HP, Dell, Lenovo, Asus)',
  'Phone Accessories & Audio Gear',
  'Smart TVs, Printers & Office Electronics',
  'Custom Business Software',
  'Corporate Printing & Brand Collateral',
  'API & Cloud Deployment',
];

const STORE_DEPARTMENTS: Array<{
  category: ProductCategory;
  title: string;
  brands: string;
  image: string;
  icon: typeof Smartphone;
}> = [
  {
    category: 'PHONES',
    title: 'Smartphones by Brand',
    brands: 'Apple iPhone · Samsung · Pixel · Redmi · Tecno · Infinix',
    image: '/images/catalog/phone-apple.jpg',
    icon: Smartphone,
  },
  {
    category: 'LAPTOPS',
    title: 'Laptops & Workstations',
    brands: 'Apple MacBook · HP · Dell · Lenovo · Asus',
    image: '/images/catalog/laptop-mac.jpg',
    icon: Laptop,
  },
  {
    category: 'PHONE_ACCESSORIES',
    title: 'Phone Accessories & Audio',
    brands: 'AirPods · Oraimo · JBL · Fast Chargers · Power Banks',
    image: '/images/catalog/acc-audio-buds.jpg',
    icon: MonitorSmartphone,
  },
  {
    category: 'ELECTRONIC_APPLIANCES',
    title: 'Electronic Appliances & Office Gear',
    brands: 'Smart TVs · Laser Printers · Starlink & Mesh Routers',
    image: '/images/catalog/elec-smart-tv.jpg',
    icon: Tv,
  },
];

const WORKFLOW = [
  {
    step: '01',
    title: 'Discovery & Strategy',
    desc: 'We map business goals, operational bottlenecks and user workflows before writing a single line of code.',
    icon: Sparkles,
  },
  {
    step: '02',
    title: 'Architecture & UI Design',
    desc: 'Structured database schemas, scalable API contracts and responsive, accessible interfaces.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Engineering & Print Delivery',
    desc: 'Clean TypeScript software, security-first implementation and crisp corporate print production.',
    icon: Code2,
  },
  {
    step: '04',
    title: 'Deployment & Long-Term Support',
    desc: 'Production hosting, domain/SSL setup, monitoring and continuous feature iterations.',
    icon: Rocket,
  },
];

function getServiceImage(title: string, category: string): string {
  const txt = `${title} ${category}`.toLowerCase();
  if (txt.includes('smartphone') || (txt.includes('phone') && !txt.includes('accessor'))) {
    return '/images/catalog/phone-apple.jpg';
  }
  if (txt.includes('laptop') || txt.includes('computing') || txt.includes('workstation')) {
    return '/images/catalog/laptop-apple.jpg';
  }
  if (txt.includes('accessor') || txt.includes('audio') || txt.includes('earbud')) {
    return '/images/catalog/acc-audio-buds.jpg';
  }
  if (txt.includes('appliance') || txt.includes('tv') || txt.includes('electronic')) {
    return '/images/catalog/elec-smart-tv.jpg';
  }
  if (txt.includes('print') || txt.includes('brand') || txt.includes('press')) {
    return '/images/svc-print.jpg';
  }
  if (txt.includes('software') || txt.includes('system') || txt.includes('enterprise') || txt.includes('cloud')) {
    return '/images/svc-software.jpg';
  }
  return '/images/svc-web.jpg';
}

export function HomePage({
  services,
  projects,
  products,
  news,
  onNavigate,
  onOpenStoreCategory,
}: {
  services: ServiceItem[];
  projects: ProjectItem[];
  products: TechProduct[];
  news: NewsPost[];
  onNavigate: (path: HubPath, prefillSubject?: string) => void;
  onOpenStoreCategory: (category: ProductCategory, brand?: string) => void;
}) {
  return (
    <>
      {/* Interactive Tech Hero */}
      <section className="tech-hero">
        <TechCanvas />
        <div className="hero-grid-overlay" aria-hidden="true" />
        <div className="hero-scanline" aria-hidden="true" />

        <div className="container tech-hero-grid">
          <div className="tech-hero-copy">
            <motion.div
              className="live-pill"
              variants={heroVariants}
              custom={0}
              initial="hidden"
              animate="visible"
            >
              <span className="pulse-dot" />
              MIZTAHRANKING DIGITAL TECH HUB
            </motion.div>

            <motion.h1
              variants={heroVariants}
              custom={0.08}
              initial="hidden"
              animate="visible"
            >
              Innovating the
              <br />
              <em>digital future.</em>
            </motion.h1>

            <motion.p
              className="hero-lead"
              variants={heroVariants}
              custom={0.16}
              initial="hidden"
              animate="visible"
            >
              We engineer modern web applications, custom business software,
              corporate printing solutions — and supply verified{' '}
              <strong>smartphones, laptops, accessories &amp; electronics</strong>{' '}
              organized by leading global brands as the flagship technology arm
              of <strong>MiztahRanking Enterprises Limited</strong>.
            </motion.p>

            <motion.div
              className="hero-actions"
              variants={heroVariants}
              custom={0.24}
              initial="hidden"
              animate="visible"
            >
              <button
                className="btn-aurora"
                onClick={() => onNavigate('/store')}
              >
                Explore Devices Store <ArrowRight size={16} />
              </button>
              <button
                className="btn-outline"
                onClick={() => onNavigate('/contact', 'New Digital Project')}
              >
                Start a Software / Print Project
              </button>
            </motion.div>

            <motion.div
              className="hero-stack-tags"
              variants={heroVariants}
              custom={0.32}
              initial="hidden"
              animate="visible"
            >
              <span>
                <Smartphone size={13} /> Branded Phones
              </span>
              <span>
                <Laptop size={13} /> Laptops &amp; Electronics
              </span>
              <span>
                <Code2 size={13} /> Web &amp; Software
              </span>
              <span>
                <Printer size={13} /> Corporate Print
              </span>
              <span>
                <ShieldCheck size={13} /> Warranty &amp; Support
              </span>
            </motion.div>
          </div>

          {/* Right Column: Live Tech Console + Adapted Logo */}
          <motion.div
            className="hero-console"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="console-top">
              <div className="console-dots">
                <i />
                <i />
                <i />
              </div>
              <span>hub://miztahranking.digital</span>
              <Terminal size={14} />
            </div>

            <div className="console-logo-frame">
              <img
                src="/images/tech-hub-logo.jpg"
                alt="MiztahRanking Digital Tech Hub"
              />
            </div>

            <div className="console-capabilities">
              <button onClick={() => onOpenStoreCategory('PHONES')}>
                <Smartphone size={16} />
                <div>
                  <b>Smartphones by Brand</b>
                  <small>Apple · Samsung · Pixel · Redmi · Tecno · Infinix</small>
                </div>
                <ArrowRight size={14} />
              </button>
              <button onClick={() => onOpenStoreCategory('LAPTOPS')}>
                <Laptop size={16} />
                <div>
                  <b>Laptops &amp; Workstations</b>
                  <small>MacBook · HP · Dell · Lenovo · Asus</small>
                </div>
                <ArrowRight size={14} />
              </button>
              <button onClick={() => onNavigate('/services')}>
                <Code2 size={16} />
                <div>
                  <b>Web, Software &amp; Print Engineering</b>
                  <small>Custom Portals · Automation · Corporate Print</small>
                </div>
                <ArrowRight size={14} />
              </button>
              <button onClick={() => onOpenStoreCategory('ELECTRONIC_APPLIANCES')}>
                <Tv size={16} />
                <div>
                  <b>Accessories &amp; Electronic Appliances</b>
                  <small>Audio · Smart TVs · Printers · Networking</small>
                </div>
                <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Scrolling Capability Ticker */}
      <div className="ticker-band" aria-hidden="true">
        <div className="ticker-track">
          {[...TECH_TICKER, ...TECH_TICKER].map((item, idx) => (
            <span key={idx} className="ticker-item">
              <i /> {item}
            </span>
          ))}
        </div>
      </div>

      {/* Animated Live Counters */}
      <section className="metrics-band">
        <div className="container metrics-grid">
          <div>
            <strong>
              <AnimatedCounter target={services.length || 3} suffix="+" />
            </strong>
            <span>Core Tech &amp; Print Services</span>
          </div>
          <div>
            <strong>
              <AnimatedCounter target={projects.length + 4} suffix="+" />
            </strong>
            <span>Projects &amp; Engineering Works</span>
          </div>
          <div>
            <strong>
              <AnimatedCounter target={5} suffix="+" />
            </strong>
            <span>Years Engineering Experience</span>
          </div>
          <div>
            <strong>
              <AnimatedCounter target={100} suffix="%" />
            </strong>
            <span>Custom-Built Solutions</span>
          </div>
        </div>
      </section>

      {/* Devices & Electronics Storefront Preview */}
      <section className="section-alt">
        <div className="container">
          <Reveal className="section-heading">
            <div>
              <div className="section-kicker">DEVICES &amp; HARDWARE STORE</div>
              <h2>
                Shop phones, laptops &amp; <em>electronics by brand.</em>
              </h2>
            </div>
            <button className="text-link" onClick={() => onNavigate('/store')}>
              Open full store ({products.length || 16}+ models) <ArrowRight size={16} />
            </button>
          </Reveal>

          <StaggerGrid className="store-dept-grid">
            {STORE_DEPARTMENTS.map((dept) => {
              const Icon = dept.icon;
              const imgPath =
                dept.category === 'LAPTOPS'
                  ? '/images/catalog/laptop-apple.jpg'
                  : dept.image;
              return (
                <GlowCard
                  key={dept.category}
                  className="glow-card-visual"
                  onClick={() => onOpenStoreCategory(dept.category)}
                >
                  <div className="card-thumb">
                    <img src={imgPath} alt={dept.title} loading="lazy" />
                  </div>
                  <div className="glow-card-body">
                    <div className="card-top" style={{ marginBottom: 12 }}>
                      <span className="card-icon">
                        <Icon size={20} />
                      </span>
                      <span className="badge-aurora">Shop by Brand</span>
                    </div>
                    <h3>{dept.title}</h3>
                    <p>{dept.brands}</p>
                    <div className="card-foot">
                      <span>Verified Hardware</span>
                      <span className="link-inline">
                        Browse brand catalog <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </GlowCard>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* Services Section with Cursor-Reactive Glow Cards */}
      <section className="section-surface">
        <div className="container">
          <Reveal className="section-heading">
            <div>
              <div className="section-kicker">WHAT WE BUILD</div>
              <h2>
                Technology &amp; print <em>capabilities.</em>
              </h2>
            </div>
            <button
              className="text-link"
              onClick={() => onNavigate('/services')}
            >
              All services <ArrowRight size={16} />
            </button>
          </Reveal>

          <StaggerGrid className="cards-grid">
            {services.map((service, idx) => (
              <GlowCard
                key={service.id}
                className="glow-card-visual"
                onClick={() =>
                  onNavigate('/contact', `Service Quote: ${service.title}`)
                }
              >
                <div className="card-thumb">
                  <img
                    src={getServiceImage(service.title, service.category)}
                    alt={service.title}
                    loading="lazy"
                  />
                  <span className="thumb-badge">0{idx + 1}</span>
                </div>
                <div className="glow-card-body">
                  <div className="card-top">
                    <span className="card-icon">
                      {service.category.toLowerCase().includes('print') ? (
                        <Printer size={21} />
                      ) : service.category.toLowerCase().includes('software') ? (
                        <Cpu size={21} />
                      ) : (
                        <Code2 size={21} />
                      )}
                    </span>
                    <div className="card-kicker">{service.category}</div>
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <div className="card-foot">
                    <span>Technology &amp; Print Desk</span>
                    <span className="link-inline">
                      Request quote <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </GlowCard>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Engineering Process */}
      <section className="section-alt">
        <div className="container">
          <Reveal className="section-heading">
            <div>
              <div className="section-kicker">HOW WE DELIVER</div>
              <h2>
                From concept to <em>production.</em>
              </h2>
            </div>
          </Reveal>

          <StaggerGrid className="workflow-grid">
            {WORKFLOW.map((item) => {
              const Icon = item.icon;
              return (
                <GlowCard key={item.step} className="workflow-card">
                  <div className="card-top">
                    <span className="card-icon">
                      <Icon size={20} />
                    </span>
                    <span className="card-index">{item.step}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </GlowCard>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="section-surface">
        <div className="container">
          <Reveal className="section-heading">
            <div>
              <div className="section-kicker">RECENT INITIATIVES</div>
              <h2>
                Featured <em>deployments.</em>
              </h2>
            </div>
            <button
              className="text-link"
              onClick={() => onNavigate('/projects')}
            >
              View full portfolio <ArrowRight size={16} />
            </button>
          </Reveal>

          <StaggerGrid className="cards-grid">
            {projects.map((project) => (
              <GlowCard
                key={project.id}
                onClick={() => onNavigate('/projects')}
              >
                <div className="card-top">
                  <span className="card-icon">
                    <FolderGit2 size={21} />
                  </span>
                  <span className="card-index">{project.year}</span>
                </div>
                <div className="card-kicker">
                  {project.sector}
                </div>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <div className="card-foot">
                  <span>{project.location}</span>
                  <span className="link-inline">
                    View details <ArrowRight size={14} />
                  </span>
                </div>
              </GlowCard>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Parent Affiliation + CTA */}
      <section className="parent-banner">
        <Reveal className="container parent-banner-inner">
          <div>
            <div className="section-kicker aurora-kicker">
              CORPORATE ECOSYSTEM
            </div>
            <h2>
              Backed by <em>MiztahRanking Enterprises Limited.</em>
            </h2>
            <p>
              Every engagement with MiztahRanking Digital Tech Hub carries the
              governance, professionalism and multi-sector commitment of our
              parent company.
            </p>
            {news.length > 0 && (
              <p className="latest-news-line">
                Latest update: <strong>{news[0].title}</strong>
              </p>
            )}
          </div>
          <div className="banner-actions">
            <button
              className="btn-aurora"
              onClick={() => onNavigate('/contact', 'Project Consultation')}
            >
              Start a Conversation <ArrowRight size={16} />
            </button>
            <a
              className="btn-outline"
              href={PARENT_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Parent Company <ArrowUpRight size={16} />
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
