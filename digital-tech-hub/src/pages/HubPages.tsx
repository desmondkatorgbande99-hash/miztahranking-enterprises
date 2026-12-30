import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  FolderGit2,
  Handshake,
  Laptop,
  Mail,
  MapPin,
  MonitorSmartphone,
  Phone,
  Printer,
  Send,
  Smartphone,
  Tv,
} from 'lucide-react';
import { GlowCard, Reveal, StaggerGrid } from '../components/MotionTech';
import { PageHero } from '../components/Layout';
import { PARENT_SITE_URL, hubApi } from '../lib/api';
import type {
  DivisionInfo,
  HubPath,
  OpportunityItem,
  ProjectItem,
  ServiceItem,
  SiteContentMap,
} from '../types';

function getServicePhoto(title: string, category: string): string {
  const txt = `${title} ${category}`.toLowerCase();
  if (txt.includes('smartphone') || (txt.includes('phone') && !txt.includes('accessor'))) {
    return '/images/catalog/phone-apple.jpg';
  }
  if (txt.includes('laptop') || txt.includes('computing') || txt.includes('workstation')) {
    return '/images/catalog/laptop-apple.jpg';
  }
  if (txt.includes('accessor') || txt.includes('audio') || txt.includes('earbud') || txt.includes('charger')) {
    return '/images/catalog/acc-audio-buds.jpg';
  }
  if (txt.includes('appliance') || txt.includes('tv') || txt.includes('electronic') || txt.includes('router')) {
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

function getServiceIcon(title: string, category: string) {
  const txt = `${title} ${category}`.toLowerCase();
  if (txt.includes('smartphone') || (txt.includes('phone') && !txt.includes('accessor'))) {
    return Smartphone;
  }
  if (txt.includes('laptop') || txt.includes('computing')) return Laptop;
  if (txt.includes('accessor') || txt.includes('audio')) return MonitorSmartphone;
  if (txt.includes('appliance') || txt.includes('electronic') || txt.includes('tv')) return Tv;
  if (txt.includes('print')) return Printer;
  if (txt.includes('software')) return Cpu;
  return Code2;
}

function isDeviceService(title: string, category: string): boolean {
  const txt = `${title} ${category}`.toLowerCase();
  return (
    txt.includes('device') ||
    txt.includes('electronics') ||
    txt.includes('smartphone') ||
    txt.includes('laptop') ||
    txt.includes('accessor') ||
    txt.includes('appliance')
  );
}

const PORTFOLIO_SHOWCASE = [
  {
    title: 'NaijaShield AI',
    category: 'AI & Cybersecurity Web App',
    desc: 'An AI-powered scam detection and risk analysis platform designed to help Nigerians inspect suspicious links, messages and online content before clicking or paying.',
    stack: ['React', 'TypeScript', 'Vite', 'Gemini AI', 'REST API'],
    liveUrl: 'https://naijashield-ai-app.vercel.app',
    githubUrl: 'https://github.com/desmondkatorgbande99-hash/naijashield-ai',
  },
  {
    title: 'SkillLoom — Artisan & Graduate Job Portal',
    category: 'Web Platform',
    desc: 'A structured job board connecting skilled artisans and graduates with real employment opportunities through an accessible interface.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Bootstrap'],
    liveUrl: 'https://skill-loom-project-artisan-graduate-eight.vercel.app',
    githubUrl:
      'https://github.com/desmondkatorgbande99-hash/SkillLoom-Project--Artisan-Graduate-Job-Portal-',
  },
  {
    title: 'Binary Color Generator',
    category: 'Developer Tooling',
    desc: 'Interactive web utility generating and visualizing colors directly from binary inputs alongside decimal, hexadecimal and RGB conversions.',
    stack: ['JavaScript', 'Node.js', 'Express.js', 'CSS'],
    liveUrl: 'https://binary-color-generator.vercel.app',
    githubUrl:
      'https://github.com/desmondkatorgbande99-hash/Project-Binary-Color-Generator',
  },
];

export function AboutPage({
  division,
  siteContent,
  onNavigate,
}: {
  division: DivisionInfo | null;
  siteContent: SiteContentMap;
  onNavigate: (path: HubPath, prefillSubject?: string) => void;
}) {
  const founderName = siteContent.founder_name?.body || 'Gbande Desmond Kator';
  const founderRole =
    siteContent.founder_role?.body ||
    'Founder & Chief Executive Officer · Full-Stack Software Engineer';
  const founderBio =
    siteContent.founder_bio?.body ||
    'Nigerian Full-Stack Software Engineer and Entrepreneur based in Benue State, Nigeria, with 5+ years of experience building modern web applications and Node.js systems.';

  return (
    <>
      <PageHero
        kicker="ABOUT DIGITAL TECH HUB"
        title={
          <>
            Engineering practical
            <br />
            <em>digital capability.</em>
          </>
        }
        subtitle="The flagship technology and print division of MiztahRanking Enterprises Limited."
      />

      <section className="section-surface">
        <div className="container narrow-container">
          <Reveal className="about-panel">
            <div className="about-logo-col">
              <img
                src="/images/tech-hub-logo.jpg"
                alt="MiztahRanking Digital Tech Hub"
                className="about-logo-img"
              />
              <a
                className="parent-chip-link"
                href={PARENT_SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Building2 size={15} />
                <span>Part of MiztahRanking Enterprises Limited</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
            <div className="about-text-col">
              <div className="section-kicker">WHO WE ARE</div>
              <h2>Technology built for reliability and growth.</h2>
              <p>
                {division?.description ||
                  'MiztahRanking Digital Tech Hub is the foundational operating division of MiztahRanking Enterprises Limited, delivering custom websites, business software, institutional portals and corporate printing services.'}
              </p>
              <p>
                Rather than operating as an isolated studio, Digital Tech Hub is
                backed by the governance, accountability and long-term vision of
                MiztahRanking Enterprises Limited — serving clients across
                Benue State and throughout Nigeria.
              </p>
              <div className="about-actions">
                <button
                  className="btn-aurora"
                  onClick={() => onNavigate('/services')}
                >
                  Explore Our Services <ArrowRight size={15} />
                </button>
                <a
                  className="btn-muted"
                  href={PARENT_SITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Parent Website <ArrowUpRight size={15} />
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="leadership-strip">
            <div>
              <div className="section-kicker">TECHNICAL LEADERSHIP</div>
              <h3>{founderName}</h3>
              <p className="lead-role">{founderRole}</p>
              <p>{founderBio}</p>
            </div>
            <a
              className="btn-muted"
              href="https://desmondgbande.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
            >
              Founder Portfolio <ExternalLink size={15} />
            </a>
          </Reveal>
        </div>
      </section>
    </>
  );
}

export function ServicesPage({
  services,
  onNavigate,
}: {
  services: ServiceItem[];
  onNavigate: (path: HubPath, prefillSubject?: string) => void;
}) {
  const [category, setCategory] = useState('ALL');
  const categories = ['ALL', ...Array.from(new Set(services.map((s) => s.category)))];
  const filtered =
    category === 'ALL'
      ? services
      : services.filter((s) => s.category === category);

  return (
    <>
      <PageHero
        kicker="SERVICES & SOLUTIONS"
        title={
          <>
            Software, print &amp;
            <br />
            <em>verified tech devices.</em>
          </>
        }
        subtitle="Explore our engineering, printing, smartphone, laptop, accessory, and electronic appliance services — select any item to browse the brand catalog or request a quote."
      />

      <section className="section-surface">
        <div className="container">
          <div className="filter-bar">
            {categories.map((cat) => (
              <button
                key={cat}
                className={
                  category === cat ? 'filter-pill active' : 'filter-pill'
                }
                onClick={() => setCategory(cat)}
              >
                {cat === 'ALL' ? `All Services (${services.length})` : cat}
              </button>
            ))}
          </div>

          <StaggerGrid className="cards-grid" key={category}>
            {filtered.map((service) => {
              const Icon = getServiceIcon(service.title, service.category);
              const isStore = isDeviceService(service.title, service.category);
              return (
                <GlowCard
                  key={service.id}
                  className="glow-card-visual"
                  onClick={() =>
                    isStore
                      ? onNavigate('/store')
                      : onNavigate('/contact', `Service Request: ${service.title}`)
                  }
                >
                  <div className="card-thumb">
                    <img
                      src={getServicePhoto(service.title, service.category)}
                      alt={service.title}
                      loading="lazy"
                    />
                  </div>
                  <div className="glow-card-body">
                    <div className="card-top">
                      <span className="card-icon">
                        <Icon size={21} />
                      </span>
                      <div className="card-kicker">{service.category}</div>
                    </div>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <div className="card-foot">
                      <span className="link-inline">
                        {isStore ? 'Browse Brand Store' : 'Request Quotation'}{' '}
                        <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </GlowCard>
              );
            })}
          </StaggerGrid>
        </div>
      </section>
    </>
  );
}

export function ProjectsPage({
  projects,
  onNavigate,
}: {
  projects: ProjectItem[];
  onNavigate: (path: HubPath, prefillSubject?: string) => void;
}) {
  return (
    <>
      <PageHero
        kicker="PROJECTS & PORTFOLIO"
        title={
          <>
            Engineering work
            <br />
            <em>in production.</em>
          </>
        }
        subtitle="Active company initiatives alongside selected software engineering builds led by our founder."
      />

      <section className="section-surface">
        <div className="container">
          <Reveal className="section-heading">
            <div>
              <div className="section-kicker">HUB INITIATIVES</div>
              <h2>
                Division <em>projects.</em>
              </h2>
            </div>
          </Reveal>

          <StaggerGrid className="cards-grid">
            {projects.map((p) => (
              <GlowCard
                key={p.id}
                onClick={() =>
                  onNavigate('/contact', `Project Enquiry: ${p.title}`)
                }
              >
                <div className="card-top">
                  <span className="card-icon">
                    <FolderGit2 size={21} />
                  </span>
                  <span className="card-index">{p.year}</span>
                </div>
                <div className="card-kicker">{p.sector}</div>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <div className="card-foot">
                  <span>{p.location}</span>
                  <span className="link-inline">
                    Enquire <ArrowRight size={14} />
                  </span>
                </div>
              </GlowCard>
            ))}
          </StaggerGrid>

          <Reveal className="section-heading portfolio-heading">
            <div>
              <div className="section-kicker">LEADERSHIP ENGINEERING ARCHIVE</div>
              <h2>
                Live technical <em>builds.</em>
              </h2>
            </div>
          </Reveal>

          <StaggerGrid className="cards-grid">
            {PORTFOLIO_SHOWCASE.map((work) => (
              <GlowCard key={work.title}>
                <div className="card-top">
                  <span className="card-icon">
                    <Code2 size={21} />
                  </span>
                  <span className="badge-aurora">LIVE BUILD</span>
                </div>
                <div className="card-kicker">{work.category}</div>
                <h3>{work.title}</h3>
                <p>{work.desc}</p>
                <div className="stack-chips">
                  {work.stack.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
                <div className="card-foot">
                  <a
                    className="link-inline"
                    href={work.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Live Demo <ExternalLink size={13} />
                  </a>
                  <a
                    className="link-inline"
                    href={work.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub <ExternalLink size={13} />
                  </a>
                </div>
              </GlowCard>
            ))}
          </StaggerGrid>
        </div>
      </section>
    </>
  );
}

export function OpportunitiesPage({
  opportunities,
  onNavigate,
}: {
  opportunities: OpportunityItem[];
  onNavigate: (path: HubPath, prefillSubject?: string) => void;
}) {
  return (
    <>
      <PageHero
        kicker="CAREERS & PARTNERSHIPS"
        title={
          <>
            Collaborate with
            <br />
            <em>Digital Tech Hub.</em>
          </>
        }
        subtitle="Technology delivery partnerships, corporate printing contracts and engineering opportunities."
      />

      <section className="section-surface">
        <div className="container">
          <StaggerGrid className="stack-list">
            {opportunities.map((opp) => (
              <GlowCard key={opp.id} className="opp-card">
                <div className="opp-head">
                  <div className="opp-title-wrap">
                    <span className="card-icon">
                      <Handshake size={21} />
                    </span>
                    <div>
                      <div className="card-kicker">{opp.category}</div>
                      <h3>{opp.title}</h3>
                    </div>
                  </div>
                </div>
                <p>{opp.summary}</p>
                <p className="opp-detail-box">{opp.details}</p>
                <button
                  className="btn-aurora"
                  onClick={() =>
                    onNavigate('/contact', `Digital Hub Opportunity: ${opp.title}`)
                  }
                >
                  Express Interest <ArrowRight size={15} />
                </button>
              </GlowCard>
            ))}
          </StaggerGrid>
        </div>
      </section>
    </>
  );
}

export function ContactPage({
  siteContent,
  prefillSubject,
}: {
  siteContent: SiteContentMap;
  prefillSubject?: string;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [subject, setSubject] = useState(prefillSubject || '');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (prefillSubject) setSubject(prefillSubject);
  }, [prefillSubject]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await hubApi.submitContact({
        name,
        email,
        phone,
        company,
        subject,
        message,
      });
      setSuccessMsg(
        `${res.message} Confirmation and responses will be sent directly to your email address.`,
      );
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to submit enquiry right now.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const contactEmail = 'miztahrankingdigitaltechhub@gmail.com';
  const contactPhone = siteContent.contact_phone?.body || '+2348165291943';
  const contactAddress =
    siteContent.contact_address?.body || 'Benue State, Nigeria';

  return (
    <>
      <PageHero
        kicker="START A PROJECT"
        title={
          <>
            Let’s engineer your
            <br />
            <em>next solution.</em>
          </>
        }
        subtitle="Messages submitted here route directly to the MiztahRanking Digital Tech Hub desk in our Central Admin Dashboard."
      />

      <section className="section-surface">
        <div className="container contact-grid">
          <Reveal className="contact-info">
            <div>
              <Mail />
              <span>
                <small>EMAIL</small>
                <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
              </span>
            </div>
            <div>
              <Phone />
              <span>
                <small>PHONE / DIRECT DESK</small>
                <a href={`tel:${contactPhone.replace(/\s+/g, '')}`}>
                  {contactPhone}
                </a>
              </span>
            </div>
            <div>
              <MapPin />
              <span>
                <small>LOCATION</small>
                <b>{contactAddress}</b>
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <form className="contact-form" onSubmit={handleSubmit}>
              <label>
                Your name *
                <input
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </label>
              <label>
                Email address *
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              <label>
                Phone number
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 ..."
                />
              </label>
              <label>
                Organization / Company
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Optional"
                />
              </label>
              <label className="full-span">
                Project / Service Subject *
                <input
                  required
                  minLength={2}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Website, Software App, Corporate Print..."
                />
              </label>
              <label className="full-span">
                Project Brief / Message *
                <textarea
                  required
                  minLength={10}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your timeline, goals or printing requirements..."
                />
              </label>

              {successMsg && (
                <div className="form-alert success full-span">
                  <CheckCircle2 size={17} /> {successMsg}
                </div>
              )}
              {errorMsg && (
                <div className="form-alert error full-span">{errorMsg}</div>
              )}

              <button
                className="btn-aurora"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Sending request...' : 'Submit Project Request'}{' '}
                <Send size={15} />
              </button>
            </form>
          </Reveal>
        </div>
      </section>
    </>
  );
}
