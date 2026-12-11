import 'dotenv/config';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from './lib/prisma.js';

async function seedAdmin() {
  const existingCount = await prisma.adminUser.count();
  if (existingCount > 0) {
    console.log('AdminUser already exists — skipping initial admin creation.');
    return;
  }

  const email = (process.env.ADMIN_EMAIL || 'admin@miztahranking.com').trim().toLowerCase();
  const name = (process.env.ADMIN_NAME || 'MiztahRanking Administrator').trim();
  const providedPassword = process.env.ADMIN_PASSWORD?.trim();
  const password = providedPassword || `MR-${crypto.randomBytes(6).toString('base64url')}!`;
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.adminUser.create({
    data: { email, name, passwordHash },
  });

  console.log('Created initial administrator account:');
  console.log(`  Email: ${email}`);
  if (!providedPassword) {
    console.log(`  Temporary Password: ${password}`);
    console.log('  (Save this password and update it inside the Admin Dashboard under Account Security.)');
  } else {
    console.log('  Password: (from ADMIN_PASSWORD environment variable)');
  }
}

async function seedSiteContent() {
  const entries = [
    {
      key: 'hero_eyebrow',
      title: 'Hero Eyebrow',
      body: 'A VISION FOR SUSTAINABLE GROWTH',
    },
    {
      key: 'hero_lead',
      title: 'Hero Lead Statement',
      body: 'A forward-looking Nigerian enterprise developing opportunities across digital technology, personal care services, agribusiness and emerging industries.',
    },
    {
      key: 'about_intro',
      title: 'Company Overview',
      body: 'MiztahRanking Enterprises Limited is a Nigerian-owned company conceived to establish, develop and manage sustainable businesses across carefully selected sectors. Our approach is rooted in innovation, professionalism, responsible management and measurable value creation.',
    },
    {
      key: 'about_story',
      title: 'Enterprise Direction',
      body: 'Beginning with MiztahRanking Digital Tech Hub as our foundational operating division, we are building an institutional platform designed to launch, govern and scale complementary ventures that create meaningful employment and economic opportunity in Nigeria.',
    },
    {
      key: 'mission',
      title: 'Our Mission',
      body: 'To build sustainable businesses that deliver valuable products and services, create opportunities and contribute positively to the communities we serve.',
    },
    {
      key: 'vision',
      title: 'Our Vision',
      body: 'To become a respected Nigerian enterprise with a growing portfolio of successful businesses across multiple industries.',
    },
    {
      key: 'contact_email',
      title: 'Official Contact Email',
      body: 'gbandedesmondkator@gmail.com',
    },
    {
      key: 'contact_phone',
      title: 'Official Contact Phone',
      body: '+2348165291943',
    },
    {
      key: 'contact_address',
      title: 'Head Office Location',
      body: 'Benue State, Nigeria',
    },
    {
      key: 'founder_name',
      title: 'Founder & CEO Name',
      body: 'Gbande Desmond Kator',
    },
    {
      key: 'founder_role',
      title: 'Founder & CEO Title',
      body: 'Founder & Chief Executive Officer · Full-Stack Software Engineer',
    },
    {
      key: 'founder_bio',
      title: 'Founder & CEO Biography',
      body: 'Gbande Desmond Kator is a Nigerian Full-Stack Software Engineer and Entrepreneur based in Benue State, Nigeria, with 5+ years of hands-on experience designing and engineering modern web applications, scalable Node.js and TypeScript systems, and practical digital products.',
    },
    {
      key: 'founder_story',
      title: 'Founder Leadership & Vision',
      body: 'As the Founder and CEO of MiztahRanking Enterprises Limited, he leads MiztahRanking Digital Tech Hub while guiding the enterprise’s phased growth across technology, personal care services and agribusiness — bringing together technical excellence, structured product thinking and sustainable business creation.',
    },
  ];

  for (const item of entries) {
    await prisma.siteContent.upsert({
      where: { key: item.key },
      update: {},
      create: item,
    });
  }
  console.log(`Ensured ${entries.length} SiteContent entries.`);
}

async function seedBusinessesAndServices() {
  const existing = await prisma.businessDivision.findMany({ orderBy: { sortOrder: 'asc' } });
  let techHub = existing.find((b) => b.name.includes('Digital Tech Hub'));
  let salon = existing.find((b) => b.name.includes('Hair Dressing Salon'));
  let agro = existing.find((b) => b.name.includes('Agro Farm'));

  if (existing.length === 0) {
    techHub = await prisma.businessDivision.create({
      data: {
        name: 'MiztahRanking Digital Tech Hub',
        sector: 'Technology & Digital Solutions',
        tagline: 'Web Engineering, Software, Digital Printing & IT Services',
        description:
          'Our foundational operating division delivering modern web applications, custom software solutions, corporate printing, digital identity design and technology-driven business services.',
        status: 'ACTIVE',
        iconKey: 'code',
        sortOrder: 1,
      },
    });

    salon = await prisma.businessDivision.create({
      data: {
        name: 'MiztahRanking Hair Dressing Salon',
        sector: 'Beauty & Personal Care',
        tagline: 'Modern Hair Care, Grooming & Client Experience',
        description:
          'A planned personal-care venture focused on professional hair styling, scalp and hair treatments, modern grooming standards and attentive customer hospitality.',
        status: 'PLANNED',
        iconKey: 'scissors',
        sortOrder: 2,
      },
    });

    agro = await prisma.businessDivision.create({
      data: {
        name: 'MiztahRanking Agro Farm',
        sector: 'Agriculture & Agribusiness',
        tagline: 'Sustainable Farming & Agricultural Value Chains',
        description:
          'A planned agricultural enterprise dedicated to productive cultivation, responsible farm management and scalable agribusiness supply opportunities.',
        status: 'PLANNED',
        iconKey: 'sprout',
        sortOrder: 3,
      },
    });

    console.log('Seeded 3 initial BusinessDivisions.');
  }

  const serviceCount = await prisma.service.count();
  if (serviceCount === 0) {
    await prisma.service.createMany({
      data: [
        {
          title: 'Custom Web & Portal Development',
          category: 'Digital Engineering',
          description:
            'Responsive corporate websites, institutional portals, custom dashboards and full-stack web applications engineered with modern security and performance standards.',
          status: 'AVAILABLE',
          sortOrder: 1,
          divisionId: techHub?.id ?? null,
        },
        {
          title: 'Business Software & Automation',
          category: 'Software Solutions',
          description:
            'Tailored internal tools, workflow automation, inventory/client portals and database-backed software designed around Nigerian business operations.',
          status: 'AVAILABLE',
          sortOrder: 2,
          divisionId: techHub?.id ?? null,
        },
        {
          title: 'Corporate Printing & Brand Production',
          category: 'Printing & Design',
          description:
            'High-grade corporate stationery, banners, promotional print materials, brand collateral and visual identity assets for organizations and events.',
          status: 'AVAILABLE',
          sortOrder: 3,
          divisionId: techHub?.id ?? null,
        },
        {
          title: 'Professional Hair Styling & Care',
          category: 'Beauty & Grooming',
          description:
            'Planned full-service hair styling, protective styling, hair health treatments and appointment-first salon hospitality.',
          status: 'PLANNED',
          sortOrder: 4,
          divisionId: salon?.id ?? null,
        },
        {
          title: 'Crop Production & Agribusiness Supply',
          category: 'Agriculture',
          description:
            'Planned commercial crop production, structured farm operations and reliable agricultural produce supply partnerships.',
          status: 'PLANNED',
          sortOrder: 5,
          divisionId: agro?.id ?? null,
        },
      ],
    });
    console.log('Seeded 5 initial Services.');
  }
}

async function seedProjects() {
  const count = await prisma.project.count();
  if (count > 0) return;

  await prisma.project.createMany({
    data: [
      {
        title: 'MiztahRanking Digital Platform & CMS',
        sector: 'Digital Technology',
        location: 'Nigeria',
        year: '2026',
        description:
          'Design and engineering of MiztahRanking Enterprises Limited’s unified corporate web platform, complete with a custom database-backed content management dashboard.',
        status: 'ONGOING',
        featured: true,
      },
      {
        title: 'SME Digital Identity & Print Suite',
        sector: 'Digital Tech Hub',
        location: 'Nigeria',
        year: '2025',
        description:
          'End-to-end web presence, brand collateral design and print production rollout supporting emerging local businesses and community initiatives.',
        status: 'COMPLETED',
        featured: true,
      },
      {
        title: 'Agro Farm Feasibility & Site Readiness',
        sector: 'Agribusiness',
        location: 'Nigeria',
        year: '2026',
        description:
          'Structured operational planning, land assessment and value-chain mapping ahead of launching MiztahRanking Agro Farm.',
        status: 'PLANNED',
        featured: true,
      },
    ],
  });
  console.log('Seeded 3 initial Projects.');
}

async function seedNews() {
  const posts = [
    {
      title: 'MiztahRanking Enterprises Limited Unveils Unified Corporate Digital Platform',
      slug: 'miztahranking-unveils-corporate-platform',
      category: 'Corporate',
      excerpt:
        'Our new corporate web presence brings together our enterprise vision, Digital Tech Hub services, planned divisions and partnership channels under one roof.',
      body: 'MiztahRanking Enterprises Limited has launched its unified corporate website as part of our commitment to institutional clarity, transparency and growth.\n\nStarting with MiztahRanking Digital Tech Hub as our first active operating division, the platform communicates our long-term multi-sector roadmap across technology, personal care and agribusiness while giving partners and clients a direct channel to reach our team.',
      published: true,
    },
    {
      title: 'Digital Tech Hub Expands Web Engineering & Corporate Print Services',
      slug: 'digital-tech-hub-expands-services',
      category: 'Digital Tech Hub',
      excerpt:
        'Businesses and institutions can now engage MiztahRanking Digital Tech Hub for full-stack web portals, custom software and corporate printing solutions.',
      body: 'As the foundational venture of MiztahRanking Enterprises Limited, MiztahRanking Digital Tech Hub continues to build practical technology solutions for organizations looking to strengthen their digital presence.\n\nOur core capabilities span responsive web platforms, custom business software, brand identity systems and high-quality print production.',
      published: true,
    },
    {
      title: 'Strategic Roadmap: Preparing Future Ventures in Personal Care & Agribusiness',
      slug: 'strategic-roadmap-future-ventures',
      category: 'Strategy',
      excerpt:
        'Feasibility planning is underway for MiztahRanking Hair Dressing Salon and MiztahRanking Agro Farm as part of our phased enterprise expansion.',
      body: 'Guided by disciplined growth, MiztahRanking Enterprises Limited builds each venture on strong operational foundations before launch.\n\nBoth MiztahRanking Hair Dressing Salon and MiztahRanking Agro Farm remain in structured planning phases as we finalize partnerships, site readiness and service standards.',
      published: true,
    },
  ];

  for (const post of posts) {
    await prisma.newsPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    });
  }
  console.log(`Ensured ${posts.length} NewsPosts.`);
}

async function seedOpportunities() {
  const count = await prisma.opportunity.count();
  if (count > 0) return;

  await prisma.opportunity.createMany({
    data: [
      {
        title: 'Technology & Software Delivery Partnerships',
        category: 'Strategic Partnership',
        summary:
          'Collaborate with MiztahRanking Digital Tech Hub on web platforms, institutional portals and digital transformation engagements.',
        details:
          'We welcome proposals from organizations, agencies, schools and startups seeking reliable web engineering, custom internal tools or co-delivery technology partnerships.',
        status: 'OPEN',
        sortOrder: 1,
      },
      {
        title: 'Corporate Printing & Brand Collateral Supply',
        category: 'Commercial Services',
        summary:
          'Bulk corporate printing, event materials, stationery and brand production contracts for businesses and institutions.',
        details:
          'Engage our Digital Tech Hub print desk for recurring corporate print supply, branded packaging and event collateral with dependable turnaround.',
        status: 'OPEN',
        sortOrder: 2,
      },
      {
        title: 'Agribusiness & Venture Development Collaborations',
        category: 'Venture Growth',
        summary:
          'Early-stage discussions with landowners, agricultural suppliers and investors aligned with our planned Agro Farm and Salon divisions.',
        details:
          'As we prepare our next business divisions for launch, we are open to structured dialogue with credible operational partners, suppliers and talent.',
        status: 'UPCOMING',
        sortOrder: 3,
      },
    ],
  });
  console.log('Seeded 3 initial Opportunities.');
}

async function main() {
  await seedAdmin();
  await seedSiteContent();
  await seedBusinessesAndServices();
  await seedProjects();
  await seedNews();
  await seedOpportunities();
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log('Database seed completed.');
  })
  .catch(async (err) => {
    console.error('Seed failed:', err);
    await prisma.$disconnect();
    process.exit(1);
  });
