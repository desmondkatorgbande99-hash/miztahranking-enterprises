import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Crown,
  Gem,
  HeartHandshake,
  Scissors,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { PARENT_SITE_URL } from '../lib/api';
import { getLoungeServiceImage } from '../lib/serviceMedia';
import type { LoungePath, ServiceItem } from '../types';
import {
  Reveal,
  StaggerGrid,
  VelvetCard,
  heroVariants,
} from '../components/MotionLounge';
import { SilkShimmerCanvas } from '../components/SilkShimmerCanvas';

const LOUNGE_TICKER = [
  'Where Style Meets Confidence',
  'Precision Men’s Grooming & Fades',
  'Bespoke Braids & Protective Styling',
  'Silk Press & Luxury Extensions',
  'Scalp Wellness & Conditioning',
  'Bridal & Occasion Glam',
  'Sterilized Tools & Lounge Comfort',
];

const SIGNATURE_ZONES = [
  {
    id: 'women',
    label: 'Women’s Hair Studio',
    kicker: 'BRAIDS · SILK PRESS · EXTENSIONS',
    title: 'Artistry shaped around your crown.',
    desc: 'From seamless wig installations, knotless braids and silk presses to bridal styling, our women’s studio balances high-fashion expression with healthy hair preservation.',
    image: '/images/hair-women.jpg',
    imageAlt: 'Knotless braids and protective women styling at MiztahRanking Hair & Beauty Lounge',
    highlights: [
      'Protective braiding & loc maintenance',
      'Luxury wig customization & silk press',
      'Bridal & private event styling suites',
    ],
  },
  {
    id: 'men',
    label: 'Executive Men’s Bar',
    kicker: 'PRECISION FADES · BEARD SCULPTING',
    title: 'Sharp lines. Calm executive ritual.',
    desc: 'Designed for discerning gentlemen seeking clean skin fades, crisp tapers, razor-finished beard grooming and relaxing hot-towel care in a refined lounge setting.',
    image: '/images/hair-men.jpg',
    imageAlt: 'Precision skin fade and executive beard grooming at MiztahRanking Hair & Beauty Lounge',
    highlights: [
      'Skin fades, tapers & executive cuts',
      'Beard sculpting & hot-towel conditioning',
      'Express pre-meeting grooming appointments',
    ],
  },
  {
    id: 'wellness',
    label: 'Scalp & Beauty Care',
    kicker: 'SCALP DETOX · RESTORATION · GLAM',
    title: 'Healthy roots. Effortless confidence.',
    desc: 'Deep hydration therapies, herbal steam treatments, brow shaping and restorative scalp care crafted to keep every texture vibrant and resilient.',
    image: '/images/hair-wellness.jpg',
    imageAlt: 'Herbal steam and restorative scalp treatment at MiztahRanking Hair & Beauty Lounge',
    highlights: [
      'Steam hydration & scalp detox therapy',
      'Natural hair & loc nourishment rituals',
      'Brow definition & finishing beauty care',
    ],
  },
];

const LOUNGE_STANDARDS = [
  {
    num: '01',
    title: 'Consultative Styling',
    desc: 'Every session opens with a personalized look and hair-health consultation before scissors or brushes touch your hair.',
    icon: Sparkles,
  },
  {
    num: '02',
    title: 'Clinical Hygiene & Precision',
    desc: 'Hospital-grade tool sanitization between every guest, premium salon-tested products and unhurried craftsmanship.',
    icon: Gem,
  },
  {
    num: '03',
    title: 'Executive Hospitality',
    desc: 'Appointment-first scheduling, serene lounge ambience and attentive service worthy of MiztahRanking Enterprises Limited.',
    icon: UserCheck,
  },
];

export function HomePage({
  services,
  onNavigate,
}: {
  services: ServiceItem[];
  onNavigate: (path: LoungePath, prefillSubject?: string) => void;
}) {
  const [activeZone, setActiveZone] = useState(SIGNATURE_ZONES[0].id);
  const currentZone =
    SIGNATURE_ZONES.find((z) => z.id === activeZone) || SIGNATURE_ZONES[0];

  return (
    <>
      {/* Luxury Shimmer Hero */}
      <section className="lounge-hero">
        <SilkShimmerCanvas />
        <div className="lounge-hero-vignette" aria-hidden="true" />

        <div className="container lounge-hero-grid">
          <div className="lounge-hero-copy">
            <motion.div
              className="crown-pill"
              variants={heroVariants}
              custom={0}
              initial="hidden"
              animate="visible"
            >
              <Crown size={13} />
              MIZTAHRANKING HAIR &amp; BEAUTY LOUNGE · PRESTIGE DESTINATION
            </motion.div>

            <motion.h1
              variants={heroVariants}
              custom={0.08}
              initial="hidden"
              animate="visible"
            >
              Where style
              <br />
              <em className="gold-shimmer">meets confidence.</em>
            </motion.h1>

            <motion.p
              className="hero-lead"
              variants={heroVariants}
              custom={0.16}
              initial="hidden"
              animate="visible"
            >
              A premier unisex luxury hair, grooming and beauty destination by{' '}
              <strong>MiztahRanking Enterprises Limited</strong> — crafted for
              modern women’s hair artistry, executive men’s grooming and
              restorative beauty care.
            </motion.p>

            <motion.div
              className="hero-actions"
              variants={heroVariants}
              custom={0.24}
              initial="hidden"
              animate="visible"
            >
              <button
                className="btn-gold-lounge"
                onClick={() => onNavigate('/contact', 'Appointment Request')}
              >
                Book an Appointment <ArrowRight size={16} />
              </button>
              <button
                className="btn-outline"
                onClick={() => onNavigate('/services')}
              >
                Explore Services Menu
              </button>
            </motion.div>

            <motion.div
              className="hero-pillars"
              variants={heroVariants}
              custom={0.32}
              initial="hidden"
              animate="visible"
            >
              <span>
                <Scissors size={14} /> Men’s Grooming
              </span>
              <span>
                <Sparkles size={14} /> Women’s Hair Studio
              </span>
              <span>
                <Gem size={14} /> Scalp &amp; Beauty Care
              </span>
            </motion.div>
          </div>

          {/* Right Column: Crest Showcase Card */}
          <motion.div
            className="lounge-crest-card"
            initial={{ opacity: 0, y: 26, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="crest-frame">
              <img
                src="/images/lounge-logo.png"
                alt="MiztahRanking Hair & Beauty Lounge — Where Style Meets Confidence"
              />
            </div>
            <div className="crest-meta">
              <div>
                <small>SIGNATURE EXPERIENCE</small>
                <b>Unisex Grooming, Styling &amp; Beauty</b>
              </div>
              <button
                className="crest-btn"
                onClick={() => onNavigate('/experiences')}
              >
                Preview <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Luxury Marquee */}
      <div className="ticker-band" aria-hidden="true">
        <div className="ticker-track">
          {[...LOUNGE_TICKER, ...LOUNGE_TICKER].map((item, idx) => (
            <span key={idx} className="ticker-item">
              <i /> {item}
            </span>
          ))}
        </div>
      </div>

      {/* Interactive Signature Zones Switcher */}
      <section className="section-surface">
        <div className="container">
          <Reveal className="section-heading">
            <div>
              <div className="section-kicker">CURATED EXPERIENCES</div>
              <h2>
                Three signature <em>studios under one roof.</em>
              </h2>
            </div>
            <button
              className="text-link"
              onClick={() => onNavigate('/experiences')}
            >
              Explore lounge experience <ArrowRight size={15} />
            </button>
          </Reveal>

          <div className="zone-tabs">
            {SIGNATURE_ZONES.map((zone) => (
              <button
                key={zone.id}
                className={
                  activeZone === zone.id ? 'zone-tab active' : 'zone-tab'
                }
                onClick={() => setActiveZone(zone.id)}
              >
                {zone.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentZone.id}
              className="zone-panel"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <div className="section-kicker">{currentZone.kicker}</div>
                <h3>{currentZone.title}</h3>
                <p>{currentZone.desc}</p>
                <ul className="zone-list">
                  {currentZone.highlights.map((h) => (
                    <li key={h}>
                      <Crown size={15} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <button
                  className="btn-gold-lounge zone-cta-btn"
                  onClick={() =>
                    onNavigate('/contact', `Studio Booking: ${currentZone.label}`)
                  }
                >
                  Book Studio Session <ArrowRight size={15} />
                </button>
              </div>
              <div className="zone-visual-frame">
                <img
                  src={currentZone.image}
                  alt={currentZone.imageAlt}
                />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Services Menu Preview (Live from PostgreSQL) */}
      <section className="section-alt">
        <div className="container">
          <Reveal className="section-heading">
            <div>
              <div className="section-kicker">SIGNATURE SERVICES MENU</div>
              <h2>
                Crafted for <em>every crown.</em>
              </h2>
            </div>
            <button
              className="text-link"
              onClick={() => onNavigate('/services')}
            >
              View full menu <ArrowRight size={15} />
            </button>
          </Reveal>

          <StaggerGrid className="cards-grid">
            {services.map((service, i) => (
              <VelvetCard
                key={service.id}
                className="velvet-card-visual"
                onClick={() =>
                  onNavigate('/contact', `Service Enquiry: ${service.title}`)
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
                    <span>Concierge Appointment</span>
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

      {/* Lounge Standards */}
      <section className="section-surface">
        <div className="container">
          <Reveal className="section-heading">
            <div>
              <div className="section-kicker">THE MIZTAHRANKING PROMISE</div>
              <h2>
                Built on <em>care and excellence.</em>
              </h2>
            </div>
          </Reveal>

          <StaggerGrid className="cards-grid">
            {LOUNGE_STANDARDS.map((st) => {
              const Icon = st.icon;
              return (
                <VelvetCard key={st.num} className="standard-card">
                  <div className="card-top">
                    <span className="card-icon">
                      <Icon size={20} />
                    </span>
                    <span className="card-index">{st.num}</span>
                  </div>
                  <h3>{st.title}</h3>
                  <p>{st.desc}</p>
                </VelvetCard>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* Parent Company Banner */}
      <section className="parent-banner">
        <Reveal className="container parent-banner-inner">
          <div>
            <div className="section-kicker gold-kicker">
              A MIZTAHRANKING ENTERPRISES DIVISION
            </div>
            <h2>
              Prestige backed by <em>structured enterprise.</em>
            </h2>
            <p>
              MiztahRanking Hair &amp; Beauty Lounge is being developed with the
              operational discipline, hygiene standards and service culture of{' '}
              <strong>MiztahRanking Enterprises Limited</strong>.
            </p>
          </div>
          <div className="banner-actions">
            <button
              className="btn-gold-lounge"
              onClick={() => onNavigate('/opportunities')}
            >
              <HeartHandshake size={16} /> Stylist &amp; Barber Careers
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
