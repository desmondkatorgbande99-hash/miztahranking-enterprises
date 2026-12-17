import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Crown,
  Gem,
  Handshake,
  Mail,
  MapPin,
  Phone,
  Scissors,
  Search,
  Send,
  Sparkles,
} from 'lucide-react';
import { PageHero } from '../components/Layout';
import { Reveal, StaggerGrid, VelvetCard } from '../components/MotionLounge';
import {
  PARENT_SITE_URL,
  loungeApi,
  type InquiryStatusLookup,
} from '../lib/api';
import { getLoungeServiceImage } from '../lib/serviceMedia';
import type {
  DivisionInfo,
  LoungePath,
  OpportunityItem,
  ServiceItem,
  SiteContentMap,
} from '../types';

const EXPERIENCES_SHOWCASE = [
  {
    title: 'Executive Grooming Suite',
    kicker: 'GENTLEMEN’S LOUNGE',
    desc: 'Quiet chair-side precision: tapered fades, razor line-ups, hot-towel beard conditioning and unhurried grooming care.',
    features: ['Appointment-first chairs', 'Hot-towel ritual', 'Beard & scalp oils'],
    image: '/images/hair-men.jpg',
    icon: Scissors,
  },
  {
    title: 'Women’s Crown & Styling Studio',
    kicker: 'LADIES’ ARTISTRY',
    desc: 'Dedicated stations for knotless braids, frontal & closure wig installations, silk presses and restorative natural-hair styling.',
    features: ['Protective styling care', 'Custom wig finishing', 'Private glam corners'],
    image: '/images/hair-women.jpg',
    icon: Crown,
  },
  {
    title: 'Bridal, Occasion & VIP Packages',
    kicker: 'BESPOKE HOSPITALITY',
    desc: 'Curated group grooming and bridal-party styling suites designed for weddings, corporate milestones and special celebrations.',
    features: ['Group & bridal bookings', 'Private VIP hospitality', 'Complimentary refreshments'],
    image: '/images/hair-bridal.jpg',
    icon: Gem,
  },
];

export function AboutPage({
  division,
  onNavigate,
}: {
  division: DivisionInfo | null;
  onNavigate: (path: LoungePath, prefillSubject?: string) => void;
}) {
  return (
    <>
      <PageHero
        kicker="ABOUT THE LOUNGE"
        title={
          <>
            Where style
            <br />
            <em>meets confidence.</em>
          </>
        }
        subtitle="Introducing MiztahRanking Hair & Beauty Lounge — our personal care and luxury grooming division."
      />

      <section className="section-surface">
        <div className="container narrow-container">
          <Reveal className="about-panel">
            <div className="about-logo-col">
              <img
                src="/images/lounge-logo.png"
                alt="MiztahRanking Hair & Beauty Lounge"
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
              <div className="section-kicker">OUR VISION FOR BEAUTY &amp; CARE</div>
              <h2>Elevated grooming and hair artistry in Benue State.</h2>
              <p>
                {division?.description ||
                  'MiztahRanking Hair & Beauty Lounge is a personal-care venture focused on precision men’s grooming, bespoke women’s styling, protective braiding, scalp wellness and attentive hospitality.'}
              </p>
              <p>
                Operated as an integral division of{' '}
                <strong>MiztahRanking Enterprises Limited</strong>, the Lounge
                delivers clinical hygiene protocols, trained stylists and barbers,
                and a calm, welcoming atmosphere where every guest steps out with
                renewed confidence.
              </p>
              <div className="about-actions">
                <button
                  className="btn-gold-lounge"
                  onClick={() => onNavigate('/services')}
                >
                  Explore Signature Services <ArrowRight size={15} />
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

export function ServicesPage({
  services,
  onNavigate,
}: {
  services: ServiceItem[];
  onNavigate: (path: LoungePath, prefillSubject?: string) => void;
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
        kicker="SERVICES MENU"
        title={
          <>
            Tailored grooming,
            <br />
            <em>braids &amp; beauty rituals.</em>
          </>
        }
        subtitle="Explore our signature unisex service menu and reserve your preferred hair, grooming or beauty session."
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
            {filtered.map((service, i) => (
              <VelvetCard
                key={service.id}
                className="velvet-card-visual"
                onClick={() =>
                  onNavigate('/contact', `Service Booking: ${service.title}`)
                }
              >
                <div className="card-thumb">
                  <img
                    src={getLoungeServiceImage(service.title, service.category)}
                    alt={service.title}
                    loading="lazy"
                  />
                  <span className="thumb-index">0{i + 1}</span>
                </div>
                <div className="velvet-card-body">
                  <div className="card-kicker">{service.category}</div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <div className="card-foot">
                    <span>Luxury Lounge Care</span>
                    <span className="link-inline">
                      Book service <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </VelvetCard>
            ))}
          </StaggerGrid>
        </div>
      </section>
    </>
  );
}

export function ExperiencesPage({
  onNavigate,
}: {
  onNavigate: (path: LoungePath, prefillSubject?: string) => void;
}) {
  return (
    <>
      <PageHero
        kicker="STYLE EXPERIENCES"
        title={
          <>
            Designed for comfort,
            <br />
            <em>poise and precision.</em>
          </>
        }
        subtitle="How every zone inside MiztahRanking Hair & Beauty Lounge is thoughtfully crafted."
      />

      <section className="section-surface">
        <div className="container">
          <StaggerGrid className="cards-grid">
            {EXPERIENCES_SHOWCASE.map((item) => {
              const Icon = item.icon;
              return (
                <VelvetCard
                  key={item.title}
                  className="velvet-card-visual"
                  onClick={() =>
                    onNavigate('/contact', `Lounge Experience: ${item.title}`)
                  }
                >
                  <div className="card-thumb">
                    <img src={item.image} alt={item.title} loading="lazy" />
                    <span className="thumb-icon-badge">
                      <Icon size={16} />
                    </span>
                  </div>
                  <div className="velvet-card-body">
                    <div className="card-kicker">{item.kicker}</div>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                    <div className="feature-chips">
                      {item.features.map((f) => (
                        <span key={f}>{f}</span>
                      ))}
                    </div>
                    <div className="card-foot">
                      <span className="link-inline">
                        Book Experience <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </VelvetCard>
              );
            })}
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
  onNavigate: (path: LoungePath, prefillSubject?: string) => void;
}) {
  return (
    <>
      <PageHero
        kicker="CAREERS & TALENT"
        title={
          <>
            Craft your career
            <br />
            <em>with the Lounge.</em>
          </>
        }
        subtitle="Opportunities for skilled barbers, hair stylists, braiders, beauty specialists and product suppliers."
      />

      <section className="section-surface">
        <div className="container">
          <StaggerGrid className="stack-list">
            {opportunities.map((opp) => (
              <VelvetCard key={opp.id} className="opp-card">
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
                  className="btn-gold-lounge"
                  onClick={() =>
                    onNavigate('/contact', `Lounge Career / Partner: ${opp.title}`)
                  }
                >
                  Apply / Express Interest <ArrowRight size={15} />
                </button>
              </VelvetCard>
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
      const res = await loungeApi.submitContact({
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
      const res = await loungeApi.checkContactStatus({
        referenceCode: lookupRef,
        email: lookupEmail,
      });
      setLookupResult(res);
    } catch (err) {
      setLookupError(
        err instanceof Error ? err.message : 'Unable to check booking status.',
      );
    } finally {
      setLookupLoading(false);
    }
  };

  const contactEmail = 'miztahrankingbeautylounge@gmail.com';
  const contactPhone = siteContent.contact_phone?.body || '+2348165291943';
  const contactAddress =
    siteContent.contact_address?.body || 'Benue State, Nigeria';

  return (
    <>
      <PageHero
        kicker="BOOKINGS & ENQUIRIES"
        title={
          <>
            Reserve your
            <br />
            <em>luxury session.</em>
          </>
        }
        subtitle="Book a hair styling or grooming session, inquire about bridal packages or apply as a stylist or barber."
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
                Phone / WhatsApp number
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 ..."
                />
              </label>
              <label>
                Preferred Studio (Optional)
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Women’s Studio / Men’s Grooming / Talent"
                />
              </label>
              <label className="full-span">
                Subject *
                <input
                  required
                  minLength={2}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Appointment Request, Bridal Glam, Stylist Application..."
                />
              </label>
              <label className="full-span">
                Message / Details *
                <textarea
                  required
                  minLength={10}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what service, booking or partnership you are interested in..."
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
                        Tracking Reference: <code>{submittedRef}</code> — save this code to check your booking confirmation below.
                      </div>
                    )}
                  </div>
                </div>
              )}
              {errorMsg && (
                <div className="form-alert error full-span">{errorMsg}</div>
              )}

              <button
                className="btn-gold-lounge"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Sending...' : 'Submit Booking / Enquiry'}{' '}
                <Send size={15} />
              </button>
            </form>
          </Reveal>
        </div>

        <div className="container">
          <Reveal className="status-lookup-card">
            <h3>Check Booking &amp; Enquiry Status</h3>
            <p className="muted-copy" style={{ margin: 0 }}>
              Enter your tracking reference code and email address to view salon updates and confirmations.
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
              <button className="btn-gold-lounge" type="submit" disabled={lookupLoading}>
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
                  <span className="badge-lounge">STATUS: {lookupResult.status}</span>
                </div>
                <small style={{ display: 'block', marginTop: 4, opacity: 0.75 }}>
                  Submitted {new Date(lookupResult.createdAt).toLocaleString()}
                </small>
                {lookupResult.replies.length === 0 ? (
                  <p style={{ marginTop: 10, marginBottom: 0, fontSize: 13 }}>
                    Your booking request is logged and our reception desk has been notified. Official updates will appear here and in your email inbox.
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
