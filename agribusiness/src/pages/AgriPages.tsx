import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  FolderKanban,
  Handshake,
  Mail,
  MapPin,
  Phone,
  Search,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { DeptIcon } from '../components/DeptIcon';
import { PageHero } from '../components/Layout';
import { HarvestCard, Reveal, StaggerGrid } from '../components/MotionAgri';
import { AGRI_DEPARTMENTS } from '../data/departments';
import {
  PARENT_SITE_URL,
  agriApi,
  type InquiryStatusLookup,
} from '../lib/api';
import type {
  AgriPath,
  DivisionInfo,
  OpportunityItem,
  ProjectItem,
  ServiceItem,
  SiteContentMap,
} from '../types';

export function AboutPage({
  division,
  onNavigate,
}: {
  division: DivisionInfo | null;
  onNavigate: (path: AgriPath, prefillSubject?: string) => void;
}) {
  return (
    <>
      <PageHero
        kicker="ABOUT AGRIBUSINESS"
        title={
          <>
            Where agriculture
            <br />
            <em>meets opportunity.</em>
          </>
        }
        subtitle="An end-to-end agricultural enterprise spanning production, inputs, mechanization, processing and advisory."
      />

      <section className="section-surface">
        <div className="container narrow-container">
          <Reveal className="about-panel">
            <div className="about-logo-col">
              <img
                src="/images/agri-logo.jpg"
                alt="MiztahRanking AgriBusiness"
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
              <div className="section-kicker">ECOSYSTEM VISION</div>
              <h2>More than a farm — a connected agricultural value chain.</h2>
              <p>
                {division?.description ||
                  'MiztahRanking AgriBusiness operates as an integrated agricultural business ecosystem spanning farming, poultry, livestock, agricultural inputs, machinery, produce aggregation, processing, distribution and farmer advisory services.'}
              </p>
              <p>
                Rooted in Benue State — widely recognized as Nigeria’s food
                basket — and backed by{' '}
                <strong>MiztahRanking Enterprises Limited</strong>, our roadmap
                prioritizes compliance, reliable supply chains and sustainable
                partnerships with farmers, input providers and off-takers.
              </p>
              <div className="about-actions">
                <button
                  className="btn-harvest"
                  onClick={() => onNavigate('/departments')}
                >
                  Explore 7 Departments <ArrowRight size={15} />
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
        </div>
      </section>
    </>
  );
}

export function DepartmentsPage({
  services,
  onNavigate,
}: {
  services: ServiceItem[];
  onNavigate: (path: AgriPath, prefillSubject?: string) => void;
}) {
  return (
    <>
      <PageHero
        kicker="7 VALUE-CHAIN SECTORS"
        title={
          <>
            Complete agricultural
            <br />
            <em>departments &amp; services.</em>
          </>
        }
        subtitle="From poultry, fertilizers and tractors to produce supply, commercial farming, milling and consultancy."
      />

      <section className="section-surface">
        <div className="container">
          <div className="dept-stack">
            {AGRI_DEPARTMENTS.map((dept) => (
              <HarvestCard key={dept.id} className="dept-full-card dept-full-visual">
                <div className="dept-full-media">
                  <img
                    src={dept.image}
                    alt={dept.imageAlt}
                    loading="lazy"
                  />
                </div>
                <div className="dept-full-body">
                  <div className="dept-full-head">
                    <div className="dept-full-title">
                      <span className="card-icon">
                        <DeptIcon iconKey={dept.iconKey} size={22} />
                      </span>
                      <div>
                        <div className="card-kicker">
                          {dept.num} · {dept.kicker}
                        </div>
                        <h3>{dept.title}</h3>
                      </div>
                    </div>
                  </div>

                  <p className="dept-full-desc">{dept.summary}</p>

                  <ul className="dept-bullet-grid">
                    {dept.items.map((item) => (
                      <li key={item}>
                        <CheckCircle2 size={15} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {dept.complianceNote && (
                    <div className="compliance-box">
                      <ShieldAlert size={16} />
                      <span>{dept.complianceNote}</span>
                    </div>
                  )}

                  <div className="dept-full-foot">
                    <button
                      className="btn-harvest"
                      onClick={() =>
                        onNavigate('/contact', `${dept.title} Enquiry`)
                      }
                    >
                      Enquire / Request Supply <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </HarvestCard>
            ))}
          </div>

          {services.length > 0 && (
            <Reveal className="db-sync-note">
              Synced with Central CMS: <strong>{services.length}</strong>{' '}
              AgriBusiness service lines registered in PostgreSQL.
            </Reveal>
          )}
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
  onNavigate: (path: AgriPath, prefillSubject?: string) => void;
}) {
  return (
    <>
      <PageHero
        kicker="OPERATIONS & PROJECTS"
        title={
          <>
            Agricultural operations
            <br />
            <em>and farm initiatives.</em>
          </>
        }
        subtitle="Explore agricultural infrastructure, crop & livestock hubs and integrated value-chain programs."
      />

      <section className="section-surface">
        <div className="container">
          <StaggerGrid className="cards-grid">
            {projects.map((p) => (
              <HarvestCard
                key={p.id}
                onClick={() =>
                  onNavigate('/contact', `AgriBusiness Project: ${p.title}`)
                }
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
                    Enquire <ArrowRight size={14} />
                  </span>
                </div>
              </HarvestCard>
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
  onNavigate: (path: AgriPath, prefillSubject?: string) => void;
}) {
  return (
    <>
      <PageHero
        kicker="PARTNERSHIPS & CONTRACT FARMING"
        title={
          <>
            Grow across the
            <br />
            <em>agricultural value chain.</em>
          </>
        }
        subtitle="Outgrower programs, wholesale off-take agreements, input vendor onboarding and farm partnerships."
      />

      <section className="section-surface">
        <div className="container">
          <StaggerGrid className="stack-list">
            {opportunities.map((opp) => (
              <HarvestCard key={opp.id} className="opp-card">
                <div className="opp-head">
                  <div className="opp-title-wrap">
                    <span className="card-icon">
                      <Handshake size={20} />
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
                  className="btn-harvest"
                  onClick={() =>
                    onNavigate('/contact', `AgriBusiness Partner: ${opp.title}`)
                  }
                >
                  Express Partnership Interest <ArrowRight size={15} />
                </button>
              </HarvestCard>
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
  const [submittedRef, setSubmittedRef] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [lookupRef, setLookupRef] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<InquiryStatusLookup | null>(
    null,
  );

  useEffect(() => {
    if (prefillSubject) setSubject(prefillSubject);
  }, [prefillSubject]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');
    setSubmittedRef('');
    setErrorMsg('');

    try {
      const submittedEmail = email;
      const res = await agriApi.submitContact({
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
          : 'Unable to submit enquiry right now.',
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
      const res = await agriApi.checkContactStatus({
        referenceCode: lookupRef,
        email: lookupEmail,
      });
      setLookupResult(res);
    } catch (err) {
      setLookupError(
        err instanceof Error ? err.message : 'Unable to check enquiry status.',
      );
    } finally {
      setLookupLoading(false);
    }
  };

  const contactEmail = 'miztahrankingagribusiness@gmail.com';
  const contactPhone = siteContent.contact_phone?.body || '+2348165291943';
  const contactAddress =
    siteContent.contact_address?.body || 'Benue State, Nigeria';

  return (
    <>
      <PageHero
        kicker="SUPPLY & PARTNERSHIPS"
        title={
          <>
            Connect with
            <br />
            <em>MiztahRanking AgriBusiness.</em>
          </>
        }
        subtitle="Reach our agribusiness desk for bulk produce, poultry/livestock, agricultural inputs, machinery or contract farming."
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
                Farm / Organization / Business
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Optional"
                />
              </label>
              <label className="full-span">
                Department / Subject *
                <input
                  required
                  minLength={2}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Poultry Supply, Agro-Chemicals, Machinery, Produce..."
                />
              </label>
              <label className="full-span">
                Enquiry Details *
                <textarea
                  required
                  minLength={10}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe quantities, farm sector, partnership interest or advisory need..."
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
                        Tracking Reference: <code>{submittedRef}</code> — save this code to check your supply/advisory response below.
                      </div>
                    )}
                  </div>
                </div>
              )}
              {errorMsg && (
                <div className="form-alert error full-span">{errorMsg}</div>
              )}

              <button
                className="btn-harvest"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit AgriBusiness Enquiry'}{' '}
                <Send size={15} />
              </button>
            </form>
          </Reveal>
        </div>

        <div className="container">
          <Reveal className="status-lookup-card">
            <h3>Check Enquiry Status &amp; Replies</h3>
            <p className="muted-copy" style={{ margin: 0 }}>
              Track bulk produce orders, machinery quotations, or agronomic advisory tickets with your reference code and email.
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
              <button className="btn-harvest" type="submit" disabled={lookupLoading}>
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
                  <span className="badge-agri">STATUS: {lookupResult.status}</span>
                </div>
                <small style={{ display: 'block', marginTop: 4, opacity: 0.75 }}>
                  Submitted {new Date(lookupResult.createdAt).toLocaleString()}
                </small>
                {lookupResult.replies.length === 0 ? (
                  <p style={{ marginTop: 10, marginBottom: 0, fontSize: 13 }}>
                    Your agribusiness enquiry is logged and our team has been alerted. Official replies will appear here and in your email inbox.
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
        </div>
      </section>
    </>
  );
}
