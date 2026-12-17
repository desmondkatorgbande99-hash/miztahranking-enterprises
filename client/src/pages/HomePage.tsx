import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  FolderKanban,
  Lightbulb,
  MapPin,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { DivisionIcon } from '../components/Icons';
import {
  Reveal,
  StaggerCard,
  StaggerGroup,
  fadeUpVariants,
  staggerItemVariants,
} from '../components/Motion';
import type {
  BusinessDivision,
  NewsPost,
  PagePath,
  ProjectItem,
  SiteContentMap,
} from '../types';

function getDivisionImage(division: BusinessDivision): string {
  const key = `${division.slug} ${division.name} ${division.iconKey}`.toLowerCase();
  if (key.includes('hair') || key.includes('beauty') || key.includes('lounge') || key.includes('salon')) {
    return '/images/div-lounge.jpg';
  }
  if (key.includes('agri') || key.includes('farm') || key.includes('sprout')) {
    return '/images/div-agri.jpg';
  }
  return '/images/div-tech.jpg';
}

export function HomePage({
  siteContent,
  businesses,
  projects,
  news,
  onNavigate,
}: {
  siteContent: SiteContentMap;
  businesses: BusinessDivision[];
  projects: ProjectItem[];
  news: NewsPost[];
  onNavigate: (path: PagePath, prefillSubject?: string) => void;
}) {
  const eyebrow =
    siteContent.hero_eyebrow?.body || 'A VISION FOR SUSTAINABLE GROWTH';
  const heroLead =
    siteContent.hero_lead?.body ||
    'A forward-looking Nigerian enterprise developing opportunities across digital technology, personal care services, agribusiness and emerging industries.';
  const aboutIntro =
    siteContent.about_intro?.body ||
    'MiztahRanking Enterprises Limited is a Nigerian enterprise established with a vision to build and manage sustainable business ventures, deliver valuable services and create opportunities across multiple sectors.';

  const featuredProjects = projects.slice(0, 3);
  const latestNews = news.slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="container hero-content">
          <motion.div
            className="eyebrow"
            variants={fadeUpVariants}
            custom={0}
            initial="hidden"
            animate="visible"
          >
            <span /> {eyebrow}
          </motion.div>
          <motion.h1
            variants={fadeUpVariants}
            custom={0.08}
            initial="hidden"
            animate="visible"
          >
            Building businesses.
            <br />
            <em>Creating opportunities.</em>
          </motion.h1>
          <motion.p
            className="hero-lead"
            variants={fadeUpVariants}
            custom={0.16}
            initial="hidden"
            animate="visible"
          >
            {heroLead}
          </motion.p>
          <motion.div
            className="hero-actions"
            variants={fadeUpVariants}
            custom={0.24}
            initial="hidden"
            animate="visible"
          >
            <button
              className="btn-gold"
              onClick={() => onNavigate('/about')}
            >
              Discover our company <ArrowRight size={17} />
            </button>
            <button
              className="btn-outline"
              onClick={() => onNavigate('/businesses')}
            >
              Explore our businesses
            </button>
          </motion.div>
          <motion.div
            className="hero-foot"
            variants={fadeUpVariants}
            custom={0.32}
            initial="hidden"
            animate="visible"
          >
            <span>INNOVATION</span>
            <i />
            <span>ENTERPRISE</span>
            <i />
            <span>OPPORTUNITY</span>
          </motion.div>
        </div>
        <div className="hero-side-note">
          MIZTAHRANKING
          <br />
          ENTERPRISES LIMITED
        </div>
      </section>

      <section className="metrics-band">
        <StaggerGroup className="container metrics-grid">
          <motion.div variants={staggerItemVariants}>
            <strong>{businesses.length || 3}</strong>
            <span>Business Divisions</span>
          </motion.div>
          <motion.div variants={staggerItemVariants}>
            <strong>{projects.length || 3}</strong>
            <span>Active Initiatives & Deliveries</span>
          </motion.div>
          <motion.div variants={staggerItemVariants}>
            <strong>100%</strong>
            <span>Nigerian-Owned Enterprise</span>
          </motion.div>
          <motion.div variants={staggerItemVariants}>
            <strong>Multi-Sector</strong>
            <span>Tech · Services · Agribusiness</span>
          </motion.div>
        </StaggerGroup>
      </section>

      <section className="intro-section">
        <div className="container intro-grid">
          <Reveal>
            <div className="section-kicker">WHO WE ARE</div>
            <h2>
              Enterprise with purpose.
              <br />
              <em>Progress with direction.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="intro-copy">
            <p>{aboutIntro}</p>
            <div className="inline-links">
              <button
                className="text-link"
                onClick={() => onNavigate('/about')}
              >
                Learn more about us <ArrowRight size={16} />
              </button>
              <button
                className="text-link"
                onClick={() => onNavigate('/services')}
              >
                Explore our services <ArrowRight size={16} />
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="business-section">
        <div className="container">
          <Reveal className="section-heading">
            <div>
              <div className="section-kicker">OUR BUSINESS PORTFOLIO</div>
              <h2>
                Building across <em>industries.</em>
              </h2>
            </div>
            <button
              className="text-link"
              onClick={() => onNavigate('/businesses')}
            >
              View all businesses <ArrowRight size={16} />
            </button>
          </Reveal>
          <StaggerGroup className="business-grid">
            {businesses.map((b, i) => (
              <StaggerCard
                className="business-card business-card-visual"
                key={b.id}
                onClick={() => onNavigate('/businesses')}
              >
                <div className="card-media">
                  <img
                    src={getDivisionImage(b)}
                    alt={b.name}
                    loading="lazy"
                  />
                  <span className="card-number-pill">0{i + 1}</span>
                </div>
                <div className="card-body">
                  <div className="card-top">
                    <span className="business-icon">
                      <DivisionIcon iconKey={b.iconKey} />
                    </span>
                    <div className="card-type">{b.sector}</div>
                  </div>
                  <h3>{b.name}</h3>
                  <p>{b.description}</p>
                  <div className="card-bottom">
                    <span>Explore division</span>
                    {b.websiteUrl ? (
                      <a
                        className="card-action-link"
                        href={b.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Visit website <ExternalLink size={14} />
                      </a>
                    ) : (
                      <ArrowRight size={17} />
                    )}
                  </div>
                </div>
              </StaggerCard>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="statement">
        <Reveal className="container statement-inner">
          <div className="section-kicker gold-kicker">OUR COMMITMENT</div>
          <h2>
            We believe in the power of ideas
            <br />
            to build <em>lasting value.</em>
          </h2>
          <p>
            Through responsible enterprise, continuous improvement and a
            commitment to service, we aim to turn opportunities into meaningful
            outcomes across Nigeria.
          </p>
          <div className="statement-actions">
            <button
              className="btn-gold"
              onClick={() => onNavigate('/opportunities')}
            >
              Explore opportunities <ArrowRight size={17} />
            </button>
            <button
              className="btn-outline"
              onClick={() => onNavigate('/contact')}
            >
              Partner with us
            </button>
          </div>
        </Reveal>
      </section>

      <section className="values-section">
        <div className="container">
          <Reveal>
            <div className="section-kicker">WHAT GUIDES US</div>
            <h2>
              Our principles. <em>Our foundation.</em>
            </h2>
          </Reveal>
          <StaggerGroup className="values-grid">
            <motion.div variants={staggerItemVariants}>
              <Lightbulb />
              <h3>Innovation</h3>
              <p>
                Embracing practical ideas and modern technology solutions that
                move Nigerian enterprises forward.
              </p>
            </motion.div>
            <motion.div variants={staggerItemVariants}>
              <ShieldCheck />
              <h3>Professionalism</h3>
              <p>
                Working with integrity, clear governance, accountability and
                respect in every client and partner engagement.
              </p>
            </motion.div>
            <motion.div variants={staggerItemVariants}>
              <Target />
              <h3>Purposeful Growth</h3>
              <p>
                Building sustainable ventures with disciplined foundations,
                clear goals and measurable long-term value.
              </p>
            </motion.div>
          </StaggerGroup>
        </div>
      </section>

      {featuredProjects.length > 0 && (
        <section className="business-section">
          <div className="container">
            <Reveal className="section-heading">
              <div>
                <div className="section-kicker">INITIATIVES & DELIVERY</div>
                <h2>
                  Featured <em>projects.</em>
                </h2>
              </div>
              <button
                className="text-link"
                onClick={() => onNavigate('/projects')}
              >
                All projects <ArrowRight size={16} />
              </button>
            </Reveal>
            <StaggerGroup className="business-grid">
              {featuredProjects.map((project) => (
                <StaggerCard
                  className="business-card"
                  key={project.id}
                  onClick={() => onNavigate('/projects')}
                >
                  <div className="card-top">
                    <span className="business-icon">
                      <FolderKanban size={22} />
                    </span>
                    <span className="card-type">{project.sector}</span>
                  </div>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <div className="card-bottom">
                    <span className="meta-inline">
                      <MapPin size={13} /> {project.location} · {project.year}
                    </span>
                    <ArrowRight size={16} />
                  </div>
                </StaggerCard>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {latestNews.length > 0 && (
        <section className="values-section">
          <div className="container">
            <Reveal className="section-heading">
              <div>
                <div className="section-kicker">NEWS & ANNOUNCEMENTS</div>
                <h2>
                  Latest <em>updates.</em>
                </h2>
              </div>
              <button
                className="text-link"
                onClick={() => onNavigate('/news')}
              >
                All news & updates <ArrowRight size={16} />
              </button>
            </Reveal>
            <StaggerGroup className="business-grid">
              {latestNews.map((post) => (
                <StaggerCard
                  className="business-card news-card"
                  key={post.id}
                  onClick={() => onNavigate('/news')}
                >
                  <div className="card-top">
                    <span className="status-badge badge-gold">
                      {post.category}
                    </span>
                    <span className="meta-date">
                      <Calendar size={13} />
                      {new Date(post.createdAt).toLocaleDateString('en-NG', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <div className="card-bottom">
                    <span>Read update</span>
                    <ArrowRight size={16} />
                  </div>
                </StaggerCard>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}
    </>
  );
}
