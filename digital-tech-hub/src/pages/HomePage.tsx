import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Cpu,
  FolderGit2,
  Layers,
  Printer,
  Rocket,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { PARENT_SITE_URL } from '../lib/api';
import type { HubPath, NewsPost, ProjectItem, ServiceItem } from '../types';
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
  'React & TypeScript',
  'Node.js & PostgreSQL',
  'Custom Business Software',
  'Institutional Portals',
  'Corporate Printing & Brand Collateral',
  'UI / UX Architecture',
  'API & Cloud Deployment',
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
  news,
  onNavigate,
}: {
  services: ServiceItem[];
  projects: ProjectItem[];
  news: NewsPost[];
  onNavigate: (path: HubPath, prefillSubject?: string) => void;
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
              institutional portals and corporate printing solutions — operating
              as the flagship technology arm of{' '}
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
                className="btn-aurora"
                onClick={() => onNavigate('/contact', 'New Digital Project')}
              >
                Start a Project <ArrowRight size={16} />
              </button>
              <button
                className="btn-outline"
                onClick={() => onNavigate('/projects')}
              >
                Explore Projects &amp; Portfolio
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
                <Code2 size={13} /> Web &amp; Software
              </span>
              <span>
                <Printer size={13} /> Corporate Print
              </span>
              <span>
                <ShieldCheck size={13} /> Secure APIs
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
              <button onClick={() => onNavigate('/services')}>
                <Code2 size={16} />
                <div>
                  <b>Web &amp; Portal Engineering</b>
                  <small>React · TypeScript · PostgreSQL</small>
                </div>
                <ArrowRight size={14} />
              </button>
              <button onClick={() => onNavigate('/services')}>
                <Layers size={16} />
                <div>
                  <b>Custom Business Software</b>
                  <small>Automation · Dashboards · APIs</small>
                </div>
                <ArrowRight size={14} />
              </button>
              <button onClick={() => onNavigate('/services')}>
                <Printer size={16} />
                <div>
                  <b>Corporate Printing &amp; Brand</b>
                  <small>Collateral · Banners · Identity</small>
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
