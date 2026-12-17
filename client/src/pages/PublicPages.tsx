import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Code2,
  ExternalLink,
  FolderKanban,
  Handshake,
  Layers,
  Mail,
  MapPin,
  Phone,
  Search,
  Send,
  X,
} from 'lucide-react';
import { DivisionIcon } from '../components/Icons';
import { InnerPage } from '../components/Layout';
import {
  Reveal,
  StaggerCard,
  StaggerGroup,
  staggerItemVariants,
} from '../components/Motion';
import { publicApi } from '../lib/api';
import type {
  BusinessDivision,
  InquiryStatusLookup,
  NewsPost,
  OpportunityItem,
  PagePath,
  ProjectItem,
  ServiceItem,
  SiteContentMap,
} from '../types';

export function AboutPage({
  siteContent,
  onNavigate,
}: {
  siteContent: SiteContentMap;
  onNavigate: (path: PagePath) => void;
}) {
  const intro =
    siteContent.about_intro?.body ||
    'MiztahRanking Enterprises Limited is a Nigerian-owned company conceived to establish, develop and manage businesses across carefully selected sectors.';
  const story =
    siteContent.about_story?.body ||
    'Beginning with MiztahRanking Digital Tech Hub as our foundational operating division, we are building an institutional platform designed to scale complementary ventures.';
  const mission =
    siteContent.mission?.body ||
    'To build sustainable businesses that deliver valuable products and services, create opportunities and contribute positively to the communities we serve.';
  const vision =
    siteContent.vision?.body ||
    'To become a respected Nigerian enterprise with a growing portfolio of successful businesses across multiple industries.';
  const founderName =
    siteContent.founder_name?.body || 'Gbande Desmond Kator';
  const founderRole =
    siteContent.founder_role?.body ||
    'Founder & Chief Executive Officer · Full-Stack Software Engineer';
  const founderBio =
    siteContent.founder_bio?.body ||
    'Gbande Desmond Kator is a Nigerian Full-Stack Software Engineer and Entrepreneur based in Benue State, Nigeria, with 5+ years of hands-on experience designing and engineering modern web applications, scalable Node.js and TypeScript systems, and practical digital products.';
  const founderStory =
    siteContent.founder_story?.body ||
    'As the Founder and CEO of MiztahRanking Enterprises Limited, he leads MiztahRanking Digital Tech Hub while guiding the enterprise’s phased growth across technology, personal care services and agribusiness — bringing together technical excellence, structured product thinking and sustainable business creation.';

  return (
    <InnerPage
      kicker="ABOUT THE COMPANY"
      title={
        <>
          A vision built on
          <br />
          <em>enterprise and impact.</em>
        </>
      }
      subtitle="Structured governance, disciplined execution and multi-sector ambition."
    >
      <Reveal>
        <p>{intro}</p>
        <p>{story}</p>
      </Reveal>

      <StaggerGroup className="mission-grid">
        <motion.div variants={staggerItemVariants}>
          <span>OUR MISSION</span>
          <h3>{mission}</h3>
        </motion.div>
        <motion.div variants={staggerItemVariants}>
          <span>OUR VISION</span>
          <h3>{vision}</h3>
        </motion.div>
      </StaggerGroup>

      <Reveal className="subsection-header">
        <div className="section-kicker">LEADERSHIP</div>
        <h2>
          The mind behind <em>MiztahRanking</em> <em>Enterprises.</em>
        </h2>
      </Reveal>

      <Reveal className="founder-card">
        <div className="founder-grid">
          <div className="founder-photo-wrap">
            <img
              src="/images/founder-desmond.png"
              alt={`${founderName}, Founder & CEO of MiztahRanking Enterprises Limited`}
              className="founder-photo"
            />
            <div className="founder-badge-bar">
              <span>5+ Years Software Engineering</span>
              <span>Benue State, Nigeria</span>
            </div>
          </div>

          <div className="founder-copy">
            <div className="card-type">FOUNDER &amp; CHIEF EXECUTIVE OFFICER</div>
            <h3>{founderName}</h3>
            <p className="founder-role">{founderRole}</p>
            <p>{founderBio}</p>
            <p>{founderStory}</p>

            <div className="founder-highlights">
              <div>
                <Code2 size={16} />
                <span>
                  <b>Key Engineering Works:</b> NaijaShield AI, SkillLoom Job
                  Portal &amp; Binary Color Generator
                </span>
              </div>
            </div>

            <div className="founder-links">
              <a
                className="btn-gold"
                href="https://desmondgbande.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
              >
                View Personal Portfolio <ExternalLink size={15} />
              </a>
              <a
                className="btn-muted"
                href="https://github.com/desmondkatorgbande99-hash"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Profile <ExternalLink size={15} />
              </a>
              <button
                className="text-link"
                onClick={() => onNavigate('/contact')}
              >
                Connect with leadership <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal className="subsection-header">
        <div className="section-kicker">OUR APPROACH</div>
        <h2>
          Responsible growth. <em>Long-term value.</em>
        </h2>
      </Reveal>
      <StaggerGroup className="approach-list">
        <motion.div variants={staggerItemVariants}>
          <b>01</b>
          <span>
            <strong>Start with a clear purpose</strong>
            <small>
              Identify genuine market needs and build practical, service-driven
              solutions around them.
            </small>
          </span>
        </motion.div>
        <motion.div variants={staggerItemVariants}>
          <b>02</b>
          <span>
            <strong>Build strong operational foundations</strong>
            <small>
              Invest in people, digital systems, quality assurance and
              accountable management before scaling.
            </small>
          </span>
        </motion.div>
        <motion.div variants={staggerItemVariants}>
          <b>03</b>
          <span>
            <strong>Expand our portfolio thoughtfully</strong>
            <small>
              Launch new divisions such as Hair &amp; Beauty Lounge and
              AgriBusiness in measured stages as each venture becomes
              operationally ready.
            </small>
          </span>
        </motion.div>
      </StaggerGroup>

      <Reveal className="cta-banner">
        <div>
          <h3>Ready to collaborate with MiztahRanking?</h3>
          <p>
            Explore our active business divisions or speak directly with our
            team.
          </p>
        </div>
        <button className="btn-gold" onClick={() => onNavigate('/businesses')}>
          Explore our businesses <ArrowRight size={16} />
        </button>
      </Reveal>
    </InnerPage>
  );
}

function getDivisionCover(division: BusinessDivision): string {
  const key = `${division.slug} ${division.name} ${division.iconKey}`.toLowerCase();
  if (key.includes('hair') || key.includes('beauty') || key.includes('lounge') || key.includes('salon')) {
    return '/images/div-lounge.jpg';
  }
  if (key.includes('agri') || key.includes('farm') || key.includes('sprout')) {
    return '/images/div-agri.jpg';
  }
  return '/images/div-tech.jpg';
}

export function BusinessesPage({
  businesses,
  onNavigate,
}: {
  businesses: BusinessDivision[];
  onNavigate: (path: PagePath, prefillSubject?: string) => void;
}) {
  return (
    <InnerPage
      kicker="OUR BUSINESS PORTFOLIO"
      title={
        <>
          Different sectors.
          <br />
          <em>One enterprise vision.</em>
        </>
      }
      subtitle="Our portfolio grows progressively — led today by MiztahRanking Digital Tech Hub with dedicated divisions in beauty care and agribusiness."
    >
      <StaggerGroup className="division-stack">
        {businesses.map((division, idx) => (
          <StaggerCard className="division-panel division-panel-visual" key={division.id}>
            <div className="division-panel-cover">
              <img
                src={getDivisionCover(division)}
                alt={division.name}
                loading="lazy"
              />
            </div>
            <div className="division-panel-content">
              <div className="division-panel-head">
                <div className="division-title-wrap">
                  <span className="business-icon">
                    <DivisionIcon iconKey={division.iconKey} />
                  </span>
                  <div>
                    <div className="card-type">
                      0{idx + 1} · {division.sector}
                    </div>
                    <h2>{division.name}</h2>
                    {division.tagline && (
                      <p className="division-tagline">{division.tagline}</p>
                    )}
                  </div>
                </div>
              </div>

              <p className="division-desc">{division.description}</p>

              {division.services && division.services.length > 0 && (
                <div className="division-services">
                  <span className="mini-label">KEY CAPABILITIES & FOCUS</span>
                  <div className="chip-row">
                    {division.services.map((s) => (
                      <span className="service-chip" key={s.id}>
                        {s.title}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="division-actions">
                {division.websiteUrl && (
                  <a
                    className="btn-gold"
                    href={division.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit website <ExternalLink size={15} />
                  </a>
                )}
                <button
                  className="text-link"
                  onClick={() => onNavigate('/services')}
                >
                  View services <ArrowRight size={15} />
                </button>
                <button
                  className="text-link"
                  onClick={() =>
                    onNavigate('/contact', `Enquiry: ${division.name}`)
                  }
                >
                  Enquire about this division <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </StaggerCard>
        ))}
      </StaggerGroup>
    </InnerPage>
  );
}

export function ServicesPage({
  services,
  businesses,
  onNavigate,
}: {
  services: ServiceItem[];
  businesses: BusinessDivision[];
  onNavigate: (path: PagePath, prefillSubject?: string) => void;
}) {
  const [selectedDivision, setSelectedDivision] = useState<string>('ALL');

  const filtered =
    selectedDivision === 'ALL'
      ? services
      : services.filter((s) => s.divisionId === selectedDivision);

  return (
    <InnerPage
      kicker="OUR SERVICES"
      title={
        <>
          Practical solutions across
          <br />
          <em>every division.</em>
        </>
      }
      subtitle="From custom web portals and corporate print production to personal care and agribusiness services."
    >
      <div className="filter-bar">
        <button
          className={
            selectedDivision === 'ALL' ? 'filter-pill active' : 'filter-pill'
          }
          onClick={() => setSelectedDivision('ALL')}
        >
          All Services ({services.length})
        </button>
        {businesses.map((b) => (
          <button
            key={b.id}
            className={
              selectedDivision === b.id ? 'filter-pill active' : 'filter-pill'
            }
            onClick={() => setSelectedDivision(b.id)}
          >
            {b.name.replace('MiztahRanking ', '')}
          </button>
        ))}
      </div>

      <StaggerGroup
        className="business-grid inner-business"
        key={selectedDivision}
      >
        {filtered.map((service) => (
          <StaggerCard className="business-card" key={service.id}>
            <div className="card-top">
              <span className="business-icon">
                <Layers size={22} />
              </span>
              <span className="card-type">{service.category}</span>
            </div>
            <div className="card-type">
              {service.division?.name || service.category}
            </div>
            <h3>{service.title}</h3>
            <p>{service.description}</p>
            <div className="card-bottom">
              <button
                className="card-action-link"
                onClick={() =>
                  onNavigate('/contact', `Service Request: ${service.title}`)
                }
              >
                Request service <ArrowRight size={15} />
              </button>
            </div>
          </StaggerCard>
        ))}
      </StaggerGroup>
    </InnerPage>
  );
}

export function ProjectsPage({
  projects,
  onNavigate,
}: {
  projects: ProjectItem[];
  onNavigate: (path: PagePath, prefillSubject?: string) => void;
}) {
  const [filter, setFilter] = useState<string>('ALL');
  const sectors = ['ALL', ...Array.from(new Set(projects.map((p) => p.sector)))];
  const filtered =
    filter === 'ALL' ? projects : projects.filter((p) => p.sector === filter);

  return (
    <InnerPage
      kicker="PROJECTS & INITIATIVES"
      title={
        <>
          Executing ideas into
          <br />
          <em>tangible outcomes.</em>
        </>
      }
      subtitle="Explore flagship deliverables, digital platforms and enterprise infrastructure."
    >
      <div className="filter-bar">
        {sectors.map((sector) => (
          <button
            key={sector}
            className={filter === sector ? 'filter-pill active' : 'filter-pill'}
            onClick={() => setFilter(sector)}
          >
            {sector === 'ALL' ? `All Projects (${projects.length})` : sector}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-box">No projects match this filter yet.</div>
      ) : (
        <StaggerGroup className="business-grid inner-business" key={filter}>
          {filtered.map((project) => (
            <StaggerCard className="business-card" key={project.id}>
              <div className="card-top">
                <span className="business-icon">
                  <FolderKanban size={22} />
                </span>
                <span className="card-type">
                  {project.sector} · {project.year}
                </span>
              </div>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <div className="card-bottom">
                <span className="meta-inline">
                  <MapPin size={13} /> {project.location}
                </span>
                <button
                  className="card-action-link"
                  onClick={() =>
                    onNavigate('/contact', `Project Enquiry: ${project.title}`)
                  }
                >
                  Enquire <ArrowRight size={14} />
                </button>
              </div>
            </StaggerCard>
          ))}
        </StaggerGroup>
      )}
    </InnerPage>
  );
}

export function NewsPage({ news }: { news: NewsPost[] }) {
  const [activePost, setActivePost] = useState<NewsPost | null>(null);

  return (
    <InnerPage
      kicker="NEWS & UPDATES"
      title={
        <>
          Corporate announcements
          <br />
          <em>and milestones.</em>
        </>
      }
      subtitle="Official updates from MiztahRanking Enterprises Limited and its divisions."
    >
      {news.length === 0 ? (
        <div className="empty-box">
          No published updates yet. Check back soon for announcements.
        </div>
      ) : (
        <StaggerGroup className="business-grid inner-business">
          {news.map((post) => (
            <StaggerCard
              className="business-card news-card"
              key={post.id}
              onClick={() => setActivePost(post)}
            >
              <div className="card-top">
                <span className="status-badge badge-gold">{post.category}</span>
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
                <span>Read full story</span>
                <ArrowRight size={15} />
              </div>
            </StaggerCard>
          ))}
        </StaggerGroup>
      )}

      <AnimatePresence>
        {activePost && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActivePost(null)}
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              className="modal-card"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-head">
                <span className="status-badge badge-gold">
                  {activePost.category}
                </span>
                <button
                  className="icon-close"
                  onClick={() => setActivePost(null)}
                  aria-label="Close article"
                >
                  <X size={20} />
                </button>
              </div>
              <h2>{activePost.title}</h2>
              <div className="modal-meta">
                Published{' '}
                {new Date(activePost.createdAt).toLocaleDateString('en-NG', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
              <div className="modal-body">
                {activePost.body.split('\n').map((para, idx) =>
                  para.trim() ? <p key={idx}>{para}</p> : null,
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </InnerPage>
  );
}

export function OpportunitiesPage({
  opportunities,
  onNavigate,
}: {
  opportunities: OpportunityItem[];
  onNavigate: (path: PagePath, prefillSubject?: string) => void;
}) {
  return (
    <InnerPage
      kicker="PARTNERSHIPS & OPPORTUNITIES"
      title={
        <>
          Grow alongside
          <br />
          <em>our enterprise.</em>
        </>
      }
      subtitle="Strategic partnerships, institutional service engagements and venture collaborations."
    >
      <StaggerGroup className="division-stack">
        {opportunities.map((opp) => (
          <StaggerCard className="division-panel" key={opp.id}>
            <div className="division-panel-head">
              <div className="division-title-wrap">
                <span className="business-icon">
                  <Handshake size={22} />
                </span>
                <div>
                  <div className="card-type">{opp.category}</div>
                  <h2>{opp.title}</h2>
                </div>
              </div>
            </div>
            <p className="division-desc">{opp.summary}</p>
            <p className="opp-details">{opp.details}</p>
            <div className="division-actions">
              <button
                className="btn-gold"
                onClick={() =>
                  onNavigate('/contact', `Opportunity: ${opp.title}`)
                }
              >
                Express interest <ArrowRight size={16} />
              </button>
            </div>
          </StaggerCard>
        ))}
      </StaggerGroup>
    </InnerPage>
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
  const [submittedRef, setSubmittedRef] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Reference tracker
  const [lookupRef, setLookupRef] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<InquiryStatusLookup | null>(
    null,
  );

  useEffect(() => {
    if (prefillSubject) {
      setSubject(prefillSubject);
    }
  }, [prefillSubject]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');
    setSubmittedRef('');
    setErrorMsg('');

    try {
      const submittedEmail = email;
      const res = await publicApi.submitContact({
        name,
        email,
        phone,
        company,
        subject,
        message,
      });
      setSuccessMsg(res.message);
      setSubmittedRef(res.referenceCode || '');
      if (res.referenceCode) {
        setLookupRef(res.referenceCode);
        setLookupEmail(submittedEmail);
      }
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
          : 'Unable to submit enquiry right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusCheck = async (e: FormEvent) => {
    e.preventDefault();
    setLookupLoading(true);
    setLookupError('');
    setLookupResult(null);
    try {
      const res = await publicApi.checkContactStatus({
        referenceCode: lookupRef,
        email: lookupEmail,
      });
      setLookupResult(res);
    } catch (err) {
      setLookupError(
        err instanceof Error ? err.message : 'Unable to locate enquiry status.',
      );
    } finally {
      setLookupLoading(false);
    }
  };

  const contactEmail =
    siteContent.contact_email?.body || 'miztahrankingenterprisesltd@gmail.com';
  const contactPhone =
    siteContent.contact_phone?.body || '+2348165291943';
  const contactAddress =
    siteContent.contact_address?.body || 'Benue State, Nigeria';

  return (
    <InnerPage
      kicker="CONTACT US"
      title={
        <>
          Let's create
          <br />
          <em>new opportunities.</em>
        </>
      }
      subtitle="Reach out for technology projects, corporate printing, partnerships or general corporate enquiries."
    >
      <div className="contact-grid">
        <Reveal className="contact-details">
          <div>
            <Mail />
            <span>
              <small>EMAIL</small>
              <b>
                <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
              </b>
            </span>
          </div>
          <div>
            <Phone />
            <span>
              <small>PHONE / DIRECT DESK</small>
              <b>
                <a href={`tel:${contactPhone.replace(/\s+/g, '')}`}>
                  {contactPhone}
                </a>
              </b>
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
              Subject *
              <input
                required
                minLength={2}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="How can we help?"
              />
            </label>
            <label className="full-span">
              Message *
              <textarea
                required
                minLength={10}
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your project, service request or partnership enquiry..."
              />
            </label>

            {successMsg && (
              <div className="form-alert success full-span">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CheckCircle2 size={17} /> {successMsg}
                  </div>
                  {submittedRef && (
                    <div className="status-ref-box">
                      Tracking Reference: <code>{submittedRef}</code> — save this code to check replies anytime below.
                    </div>
                  )}
                </div>
              </div>
            )}
            {errorMsg && (
              <div className="form-alert error full-span">{errorMsg}</div>
            )}

            <button className="btn-gold" type="submit" disabled={submitting}>
              {submitting ? 'Sending enquiry...' : 'Send enquiry'}{' '}
              <Send size={16} />
            </button>
          </form>
        </Reveal>
      </div>

      <Reveal className="status-lookup-card">
        <h3>Check Enquiry Status &amp; Replies</h3>
        <p className="muted-copy" style={{ margin: 0 }}>
          Already sent an enquiry? Enter your tracking reference code and email address to view live status and official responses.
        </p>
        <form className="status-lookup-form" onSubmit={handleStatusCheck}>
          <label>
            Reference Code *
            <input
              required
              value={lookupRef}
              onChange={(e) => setLookupRef(e.target.value.toUpperCase())}
              placeholder="e.g. MR-8F4K2P"
            />
          </label>
          <label>
            Email Address *
            <input
              type="email"
              required
              value={lookupEmail}
              onChange={(e) => setLookupEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <button className="btn-gold" type="submit" disabled={lookupLoading}>
            <Search size={15} /> {lookupLoading ? 'Checking...' : 'Check Status'}
          </button>
        </form>

        {lookupError && (
          <div className="form-alert error" style={{ marginTop: 14 }}>
            {lookupError}
          </div>
        )}

        {lookupResult && (
          <div className="status-result-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <b>
                {lookupResult.referenceCode} · {lookupResult.subject}
              </b>
              <span className="status-badge badge-gold">
                STATUS: {lookupResult.status}
              </span>
            </div>
            <small className="muted-copy">
              {lookupResult.division?.name || 'MiztahRanking Corporate'} · Submitted{' '}
              {new Date(lookupResult.createdAt).toLocaleString()}
            </small>
            {lookupResult.replies.length === 0 ? (
              <p className="muted-copy" style={{ marginTop: 10, marginBottom: 0 }}>
                Your enquiry has been logged and our team has been alerted. Official replies will appear here and in your email inbox.
              </p>
            ) : (
              lookupResult.replies.map((r) => (
                <div className="status-reply-item" key={r.id}>
                  <small>
                    <b>{r.senderName}</b> · {new Date(r.createdAt).toLocaleString()}
                  </small>
                  <p>{r.body}</p>
                </div>
              ))
            )}
          </div>
        )}
      </Reveal>
    </InnerPage>
  );
}
